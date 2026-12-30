'use strict';

/*
 * dashboard/public/app.js — Bryn's dashboard page. Plain browser JavaScript, no framework, no build step.
 *
 * What it does:
 *   - Reads every line from /brand/copy.json (the copy head's file) and fills [data-copy] elements.
 *   - Polls /api/stage every 2 seconds (not while the tab is hidden) and shows the matching scene from
 *     /art/<stage>.svg, crossfading. The scenes are plain SVG with no styles or scripts of their own; their
 *     motion lives in app.css by class name, and stops for people who ask for reduced motion.
 *   - While nothing is on the table, the idle scene is one of three vignettes (vignettes.js says which and when):
 *     a random one on load, a slow crossfade to another every few minutes. Pause stops the motion and the change;
 *     reduced motion shows the tea, still, and never changes it.
 *   - Three views, one at a time, by the address: #ask, #decisions, #rules (the switch at the top).
 *   - Asking (/api/ask), sending her (/api/take) and calling her back, the decisions (/api/decisions), the rules
 *     (/api/policies) and "Decided before?" (/api/consult).
 *   - One decision's pages, rendered from markdown SAFELY: every character is escaped first, then a small set of
 *     formatting is added back; links only to http(s), opening in a new tab.
 * Nothing here writes anywhere but through the server's POST routes.
 */

(function () {
  const $ = (id) => document.getElementById(id);
  const STAGE_ORDER = ['framing', 'brainstorm', 'council', 'review', 'verdict', 'waiting', 'premortem', 'filing'];
  const DEFAULT_TRAIL = ['framing', 'brainstorm', 'council', 'review', 'verdict', 'premortem', 'filing'];
  const STATUS_ORDER = ['in-progress', 'waiting', 'decided', 'parked', 'abandoned'];
  const SEAT_ORDER = ['contrarian', 'first-principles', 'expansionist', 'outsider', 'executor'];

  let COPY = {};
  const state = {
    stage: null, stageKey: '', examples: false, decisions: [], counts: {}, total: 0,
    filter: '', query: '', trailFor: null, trail: DEFAULT_TRAIL, journal: null, page: 1, svgCache: new Map(),
    vignette: null, rotation: null, paused: false, all: [], take: null, asking: false,
  };
  const V = window.BrynVignettes;
  const reducedMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  /* ------------------------------------------------------------------ copy */

  function pick(path) {
    return String(path).split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), COPY);
  }
  /** A line from copy.json with {tokens} filled, else the fallback. */
  function t(path, fallback, vars) {
    const v = pick(path);
    let s = typeof v === 'string' && v ? v : (fallback || '');
    if (vars) s = s.replace(/\{(\w+)\}/g, (all, k) => (vars[k] != null ? String(vars[k]) : all));
    return s;
  }
  function fillCopy() {
    document.querySelectorAll('[data-copy]').forEach((el) => {
      const v = pick(el.getAttribute('data-copy'));
      if (typeof v === 'string' && v) el.textContent = v;
    });
    $('ask-q').placeholder = t('ui.ask_question_placeholder', '');
    $('ask-c').placeholder = t('ui.ask_context_placeholder', '');
    $('search-q').placeholder = t('ui.search_placeholder', '');
    $('scene-pause').setAttribute('aria-label', t('ui.pause_motion', 'Pause the scene'));
    document.title = `${t('name', 'Bryn')}, ${t('title', 'the Trail Guide')}`;
  }

  /* ------------------------------------------------------------------ helpers */

  async function getJSON(url, opts) {
    const r = await fetch(url, Object.assign({ cache: 'no-store', headers: { Accept: 'application/json' } }, opts || {}));
    let body = null;
    try { body = await r.json(); } catch (_) { body = null; }
    if (!r.ok) throw Object.assign(new Error((body && body.error) || `HTTP ${r.status}`), { status: r.status });
    return body;
  }
  const postJSON = (url, data) => getJSON(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /** A stone from her shelf, drawn as in her room; its dash of paint takes the colour of where the decision stands. */
  function pebble() {
    const NS = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', 'pebble');
    s.setAttribute('viewBox', '-26 -19 52 36');
    s.setAttribute('aria-hidden', 'true');
    for (const [cls, d] of [
      ['pebble-body', 'M-23 1C-23 -12.600 -11 -16.800 2.800 -16.200C17.500 -15 24 -6 23 3.600C20.200 13.200 7.400 15 -4.600 14.400C-16.600 13.200 -23 9 -23 1Z'],
      ['pebble-shade', 'M13.800 -12.800C21.200 -9 23 -3 22 3.200C19.300 12.200 6.400 13.800 -4.600 13.200C9.200 10.200 19.300 1.200 13.800 -12.800Z'],
      ['pebble-paint', 'M-11 -1L6 -4'],
    ]) {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('class', cls);
      p.setAttribute('d', d);
      s.appendChild(p);
    }
    return s;
  }

  function clock(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const sameDay = d.toDateString() === new Date().toDateString();
    const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });
    return sameDay ? time : `${d.toLocaleDateString([], { day: 'numeric', month: 'short' })}, ${time}`;
  }
  function day(s) {
    const d = new Date(String(s).length === 10 ? `${s}T12:00:00` : s);
    return Number.isNaN(d.getTime()) ? String(s || '') : d.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // The caption is a live region: write it only when the words change, so nothing is announced twice.
  function setCaption(text) {
    const c = $('caption');
    if (c.textContent !== text) c.textContent = text;
  }
  // A change nobody asked for (the idle vignette changing, reduced motion switched on) changes the words on screen
  // without announcing them: a screen reader is not interrupted every few minutes. Stage changes still announce.
  let quietTimer = null;
  function setCaptionQuietly(text) {
    const c = $('caption');
    clearTimeout(quietTimer);
    c.setAttribute('aria-live', 'off');
    setCaption(text);
    quietTimer = setTimeout(() => c.setAttribute('aria-live', 'polite'), 1000);
  }

  /** The one word at the top of the page: is she free, at work, or waiting for a call. */
  function setNow(tone, text) {
    $('now').setAttribute('data-tone', tone);
    if ($('now-text').textContent !== text) $('now-text').textContent = text;
  }

  function showError(on) {
    const c = $('caption');
    if (on) {
      setCaption(t('ui.error_load', "Can't reach Bryn's server."));
      setNow('lost', t('ui.now_lost', 'Not answering'));
      state.stageKey = ''; // so the stage is drawn again once the server answers
    }
  }

  /* ------------------------------------------------------------------ the scene */

  // The scenes are this server's own files. Defence in depth all the same: drop anything scriptable.
  function cleanSvg(text) {
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    const svg = doc.documentElement;
    if (!svg || svg.nodeName.toLowerCase() !== 'svg' || doc.getElementsByTagName('parsererror').length) return null;
    svg.querySelectorAll('script, foreignObject, style, image, use').forEach((n) => n.remove());
    const walk = (n) => {
      for (const a of Array.from(n.attributes || [])) {
        if (/^on/i.test(a.name) || a.name === 'style' || /href$/i.test(a.name)) n.removeAttribute(a.name);
      }
      for (const c of Array.from(n.children || [])) walk(c);
    };
    walk(svg);
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    return document.importNode(svg, true);
  }

  async function sceneFor(stage) {
    if (state.svgCache.has(stage)) return state.svgCache.get(stage).cloneNode(true);
    const r = await fetch(`/art/${encodeURIComponent(stage)}.svg`, { cache: 'force-cache' });
    if (!r.ok) throw new Error('no scene');
    const svg = cleanSvg(await r.text());
    if (!svg) throw new Error('bad scene');
    state.svgCache.set(stage, svg);
    return svg.cloneNode(true);
  }

  // name: the art file (a stage, or an idle vignette). slow: the long crossfade between vignettes.
  async function showScene(name, stage, slow) {
    const box = $('scene');
    let svg;
    try { svg = await sceneFor(name); } catch (_) {
      try { svg = await sceneFor('idle'); } catch (__) { return; }
    }
    const layer = el('div', slow ? 'scene-layer is-slow' : 'scene-layer');
    layer.setAttribute('data-stage', stage);
    layer.setAttribute('data-scene', name);
    layer.appendChild(svg);
    box.appendChild(layer);
    // Two frames so the browser paints the new layer at opacity 0 before it fades in.
    requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('is-in')));
    const old = Array.from(box.children).filter((c) => c !== layer);
    setTimeout(() => old.forEach((c) => c.remove()), slow ? 1800 : 700);
    box.setAttribute('data-stage', stage);
    box.setAttribute('data-scene', name);
  }

  /* ------------------------------------------------------------------ the idle vignettes */

  function idleArt() {
    if (!state.vignette || (reducedMotion.matches && state.vignette !== V.STILL)) {
      state.vignette = V.first({ reduced: reducedMotion.matches, wanted: new URLSearchParams(location.search).get('idle'), rand: Math.random });
    }
    return state.vignette;
  }

  // What the picture is called for a screen reader (the figure's name), and Bryn's line under it.
  function sceneName(st) {
    if (st.stage !== 'idle') return stageLabel(st.stage);
    const what = t(`idle_vignettes.${V.key(state.vignette || V.STILL)}.scene`, '');
    return what ? `${stageLabel('idle')}. ${what}` : stageLabel('idle');
  }
  function captionFor(st) {
    let caption = t(`stages.${st.stage}.caption`, '');
    if (st.stalled) caption = t('stalled', caption, { stage: stageLabel(st.stalled.stage), time: clock(st.stalled.since) });
    else if (st.parked) caption = t('parked', caption, { time: clock(st.parked.since) });
    else if (st.stage === 'idle' && state.examples) caption = t('examples_idle', caption);
    else if (st.stage === 'idle') caption = t(`idle_vignettes.${V.key(state.vignette || V.STILL)}.caption`, caption);
    return caption;
  }

  function scheduleRotation() {
    clearTimeout(state.rotation);
    state.rotation = null;
    const now = { stage: state.stage && state.stage.stage, reduced: reducedMotion.matches, paused: state.paused, hidden: document.hidden };
    if (V.rotates(now)) state.rotation = setTimeout(rotate, V.ROTATE_MS);
  }

  function rotate() {
    state.rotation = null;
    if (!state.stage || !V.rotates({ stage: state.stage.stage, reduced: reducedMotion.matches, paused: state.paused, hidden: document.hidden })) return;
    state.vignette = V.next(state.vignette, Math.random);
    showScene(state.vignette, 'idle', true);
    $('scene-title').textContent = sceneName(state.stage);
    setCaptionQuietly(captionFor(state.stage));
    scheduleRotation();
  }

  /* ------------------------------------------------------------------ her room and what is on the table */

  function stageLabel(stage) { return t(`stages.${stage}.label`, stage); }

  async function trailFor(decisionId) {
    if (!decisionId) return DEFAULT_TRAIL;
    if (state.trailFor === decisionId) return state.trail;
    try {
      const d = await getJSON(`/api/decision/${encodeURIComponent(decisionId)}`);
      const planned = (d.planned || []).filter((s) => STAGE_ORDER.includes(s));
      state.trailFor = decisionId;
      state.trail = planned.length ? planned : DEFAULT_TRAIL;
    } catch (_) { state.trailFor = decisionId; state.trail = DEFAULT_TRAIL; }
    return state.trail;
  }

  function drawTrail(planned, current) {
    const ol = $('trail');
    ol.textContent = '';
    // A stage the plan did not list (waiting, say) still gets its stop, in its place on the trail.
    const trail = current && !planned.includes(current) && STAGE_ORDER.includes(current)
      ? STAGE_ORDER.filter((s) => planned.includes(s) || s === current) : planned;
    const at = trail.indexOf(current);
    trail.forEach((s, i) => {
      const li = el('li', 'stop');
      li.appendChild(el('span', 'stop-dot'));
      li.appendChild(el('span', 'stop-name', stageLabel(s)));
      if (at >= 0 && i < at) {
        li.classList.add('is-done');
        li.appendChild(el('span', 'sr-only', ` (${t('ui.stop_done', 'done')})`));
      }
      if (i === at) {
        li.classList.add('is-here');
        li.setAttribute('aria-current', 'step');
        li.appendChild(el('span', 'sr-only', ` (${t('ui.stop_here', 'we are here')})`));
      }
      ol.appendChild(li);
    });
  }

  async function renderStage(st) {
    const key = JSON.stringify(st) + (state.examples ? 'x' : '');
    if (key === state.stageKey) return;
    const sceneChanged = !state.stage || state.stage.stage !== st.stage;
    state.stageKey = key;
    state.stage = st;
    if (sceneChanged) {
      showScene(st.stage === 'idle' ? idleArt() : st.stage, st.stage, false);
      scheduleRotation();
    }

    $('scene-title').textContent = sceneName(st);
    showError(false);
    setCaption(captionFor(st));
    drawTable();
    const shown = st.stage === 'consulting' || st.stage === 'idle' || st.stage === 'waiting' ? null : st.stage;
    $('trail').hidden = !shown;
    if (shown) drawTrail(await trailFor(st.decision), shown);
  }

  /** The card beside her room: the question she is on, or the box to bring her one. */
  function drawTable() {
    const st = state.stage;
    if (!st) return;
    const busy = Boolean(st.question) && st.stage !== 'idle' && st.stage !== 'consulting';
    const waits = st.stage === 'waiting';
    const running = Boolean(state.take && state.take.running);
    setNow(waits ? 'call' : (busy || running ? 'work' : 'free'), busy || running ? stageLabel(busy ? st.stage : 'framing') : t('ui.now_free', 'Free'));
    const d = state.all.find((x) => x.id === st.decision);
    $('table').hidden = !busy;
    $('ask-form').hidden = busy && !state.asking;
    $('ask-another').hidden = state.asking;
    $('table').classList.toggle('is-small', state.asking);
    if (busy) {
      // The trail names the stage; the line above the question says it only where no trail is drawn.
      $('stage-label').textContent = stageLabel(st.stage);
      $('stage-label').hidden = !waits && !state.asking;
      $('table-q').textContent = st.question;
      $('table-advice').hidden = !(waits && d && d.verdict);
      $('table-advice').textContent = waits && d && d.verdict ? d.verdict : '';
      const open = $('table-open');
      open.hidden = !st.decision;
      open.textContent = waits || (d && d.verdict) ? t('ui.call_open', 'Read her advice') : t('ui.open_decision', 'Open it');
      open.onclick = () => openJournal(st.decision);
    }
    // She can be called back from the first second: while her card is not there or is small, the button stands below the box.
    const stop = $('take-stop');
    const home = busy && !state.asking ? $('table-acts') : $('ask-status').parentElement;
    if (stop.parentElement !== home) home.appendChild(stop);
    stop.hidden = !running;
    drawCalls();
  }

  /** Decisions that wait for him, and the last few that are made. The one on the table is not said twice.
   *  Drawn again only when what they show has changed: this is called every 2 s, and a button must outlive a click. */
  function drawCalls() {
    const here = state.stage && !$('table').hidden ? state.stage.decision : null;
    const real = state.examples ? [] : state.all;
    const waiting = real.filter((d) => d.status === 'waiting' && d.id !== here);
    const made = real.filter((d) => d.status === 'decided').slice(0, 3);
    const sig = JSON.stringify([waiting, made]);
    if (sig === state.callsSig) return;
    state.callsSig = sig;
    const active = document.activeElement;
    const held = active && active.closest('.call, #lately-list .stone');
    const list = $('call-list');
    list.textContent = '';
    for (const d of waiting) {
      const li = el('li', 'call');
      li.id = `call-${d.id}`;
      li.appendChild(el('p', 'call-q', d.question));
      if (d.verdict) li.appendChild(el('p', 'call-v', d.verdict));
      const b = el('button', 'btn btn-primary', t('ui.call_open', 'Read her advice'));
      b.type = 'button';
      b.setAttribute('aria-label', `${t('ui.call_open', 'Read her advice')}: ${d.question}`);
      b.addEventListener('click', () => openJournal(d.id));
      li.appendChild(b);
      list.appendChild(li);
    }
    $('calls').hidden = waiting.length === 0;
    const ul = $('lately-list');
    ul.textContent = '';
    made.forEach((d) => ul.appendChild(stone(d, 'lately')));
    $('lately').hidden = made.length === 0;
    $('how').hidden = made.length > 0 || waiting.length > 0;
    const back = held && document.getElementById(held.id);
    if (back) back.querySelector('button').focus();
  }

  async function pollStage() {
    if (document.hidden) return;
    try { await renderStage(await getJSON('/api/stage')); } catch (_) { showError(true); }
    pollTake();
  }

  /* ------------------------------------------------------------------ the headless run (engine/take.js) */

  // What the run last showed, so "she's done" is said once, when a run she was on ends.
  let takeWas = null;
  function say(text, kind) {
    const status = $('ask-status');
    status.className = `ask-status${kind ? ` is-${kind}` : ''}`;
    if (status.textContent !== text) status.textContent = text;
  }
  function renderTake(s) {
    state.take = s;
    $('ask-now').hidden = !s.claude || s.running;
    $('ask-later').classList.toggle('btn-primary', !s.claude || s.running);
    $('ask-later').classList.toggle('btn-quiet', s.claude && !s.running);
    $('ask-note').textContent = s.claude ? t('ui.ask_note', '') : t('ui.ask_note_no_claude', '');
    $('ask-note').hidden = s.claude && s.running;
    const go = $('take-btn');
    go.hidden = s.running || !s.claude || !s.waiting;
    go.textContent = s.waiting > 1 ? t('ui.take_many', 'Start the oldest of {n} questions', { n: s.waiting }) : t('ui.take_one', 'Start the question that waits');
    if (takeWas && !s.running) {
      if (s.last) say(s.last.stopped ? t('ui.take_stopped', 'Called back.') : (s.last.ok ? t('ui.take_done', "She's done.") : t('ui.take_failed', 'She came back early.')), s.last.ok || s.last.stopped ? 'ok' : 'error');
      loadPath();
    }
    takeWas = s.running;
    drawTable();
  }
  async function pollTake() {
    try { renderTake(await getJSON('/api/take')); } catch (_) { /* the stage poll already says when she is unreachable */ }
  }

  /* ------------------------------------------------------------------ the decisions */

  function chip(status, label, count) {
    const b = el('button', 'chip', `${label} ${count}`);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(state.filter === status));
    b.setAttribute('data-status', status || 'all');
    b.addEventListener('click', () => { state.filter = status; loadPath(); });
    return b;
  }

  // Only the kinds there are: a filter that shows nothing is not offered.
  function drawChips() {
    const row = $('chips');
    row.textContent = '';
    const kinds = STATUS_ORDER.filter((s) => state.counts[s] || state.filter === s);
    row.hidden = kinds.length < 2;
    row.appendChild(chip('', t('ui.filter_all', 'All'), state.total));
    for (const s of kinds) row.appendChild(chip(s, t(`status.${s}`, s), state.counts[s] || 0));
  }

  function tag(cls, text) { return el('span', `tag ${cls}`, text); }

  function stone(d, where) {
    const at = `${where || 'stone'}-${d.id}`;
    const li = el('li', 'stone');
    li.setAttribute('data-status', d.status);
    li.id = at;
    const b = el('button', 'stone-btn');
    b.type = 'button';
    b.addEventListener('click', () => openJournal(d.id));
    b.appendChild(pebble());
    // The button is named by its question alone; where it stands, the day and the tags describe it.
    const top = el('span', 'stone-top');
    top.id = `${at}-top`;
    top.appendChild(el('span', 'status-word', t(`status.${d.status}`, d.status)));
    top.appendChild(el('span', 'stone-date', day(d.created)));
    b.appendChild(top);
    const q = el('span', 'stone-q', d.question);
    q.id = `${at}-q`;
    b.appendChild(q);
    b.setAttribute('aria-labelledby', q.id);
    if (d.verdict && d.status !== 'in-progress') b.appendChild(el('span', 'stone-v', d.outcome || d.verdict));
    const tags = el('span', 'stone-tags');
    tags.id = `${at}-tags`;
    b.setAttribute('aria-describedby', `${top.id} ${tags.id}`);
    if (d.door === 'one-way') tags.appendChild(tag('door-one-way', t('ui.door_one_way', "Can't be undone")));
    if (d.filed_as) tags.appendChild(tag('tag-marker', t('ui.kept_as_rule', 'Kept as a rule')));
    b.appendChild(tags);
    li.appendChild(b);
    return li;
  }

  async function loadPath() {
    const qs = new URLSearchParams();
    if (state.filter) qs.set('status', state.filter);
    if (state.query) qs.set('q', state.query);
    let r;
    try { r = await getJSON(`/api/decisions?${qs}`); } catch (_) { showError(true); return; }
    // Redraw only when something changed, so a keyboard user's place is never thrown away by the 20 s refresh.
    const sig = JSON.stringify([r, state.filter]);
    if (sig === state.pathSig) return;
    state.pathSig = sig;
    const active = document.activeElement;
    const keep = active && active.closest
      ? (active.closest('.chip') ? `chip:${active.getAttribute('data-status')}` : (active.closest('.stone') ? `stone:${active.closest('.stone').id}` : null))
      : null;
    const wasExamples = state.examples;
    state.examples = !!r.examples;
    state.counts = r.counts || {};
    state.total = r.total || 0;
    state.decisions = r.decisions || [];
    if (!state.filter && !state.query) state.all = state.decisions;
    $('examples-banner').hidden = !state.examples;
    $('rules-examples').hidden = !state.examples;
    drawChips();
    const ul = $('stones');
    ul.textContent = '';
    state.decisions.forEach((d) => ul.appendChild(stone(d)));
    drawTable();
    $('path-empty').hidden = state.decisions.length > 0;
    $('path-count').textContent = t('ui.path_count', 'Decisions shown: {n}', { n: state.decisions.length });
    if (keep && keep.startsWith('chip:')) { const c = $('chips').querySelector(`[data-status="${keep.slice(5)}"]`); if (c) c.focus(); }
    if (keep && keep.startsWith('stone:')) { const s = document.getElementById(keep.slice(6)); if (s) s.querySelector('button').focus(); }
    if (wasExamples !== state.examples && state.stage) { state.stageKey = ''; renderStage(state.stage); }
  }

  async function consult(q) {
    const out = $('consult-result');
    out.textContent = '';
    out.className = 'consult-result';
    out.hidden = false;
    let r;
    try { r = await postJSON('/api/consult', { q }); } catch (e) { out.textContent = e.message; out.classList.add('is-error'); return; }
    pollStage();
    if (r.policy) {
      out.textContent = t('ui.consult_policy', 'You have a rule for this: {title}.', { title: r.policy.title });
      out.classList.add('is-policy');
      const go = el('button', 'link-btn', t('ui.open_decision', 'Open it'));
      go.type = 'button';
      go.addEventListener('click', () => {
        location.hash = '#rules';
        const m = document.getElementById(`marker-${r.policy.id}`);
        if (m) { m.scrollIntoView({ block: 'center' }); m.classList.add('is-lit'); setTimeout(() => m.classList.remove('is-lit'), 4000); }
      });
      out.appendChild(go);
    } else if (r.decision) {
      const d = state.all.find((x) => x.id === r.decision);
      const q2 = { question: d ? d.question : r.decision };
      out.textContent = d && d.status !== 'decided' ? t('ui.consult_open', "You've asked this before: {question}", q2)
        : t('ui.consult_decision', "You've decided something like this before: {question}", q2);
      out.classList.add('is-decision');
    } else out.textContent = t('ui.consult_nothing', 'Nothing like it on the shelf. This is new ground.');
    if (r.decision && !r.policy) {
      const b = el('button', 'link-btn', t('ui.open_decision', 'Open it'));
      b.type = 'button';
      b.addEventListener('click', () => openJournal(r.decision));
      out.appendChild(document.createTextNode(' '));
      out.appendChild(b);
    }
  }

  /* ------------------------------------------------------------------ the rules */

  async function loadMarkers() {
    let r;
    try { r = await getJSON('/api/policies'); } catch (_) { return; }
    const ul = $('marker-list');
    ul.textContent = '';
    const active = (r.policies || []).filter((p) => p.status === 'active');
    for (const p of active) {
      const li = el('li', 'marker');
      li.id = `marker-${p.id}`;
      const blaze = el('span', 'blaze');
      blaze.setAttribute('aria-hidden', 'true');
      li.appendChild(blaze);
      li.appendChild(el('h2', 'marker-title', p.title));
      const dl = el('dl', 'marker-rules');
      const row = (k, v) => { if (!v) return; dl.appendChild(el('dt', null, k)); for (const x of v.split(' · ')) dl.appendChild(el('dd', null, x)); };
      row(t('ui.marker_when', 'When it applies'), p.trigger);
      row(t('ui.marker_do', 'What to do'), p.rule);
      row(t('ui.marker_escalate', 'When to stop and think again'), p.escalate_if);
      li.appendChild(dl);
      ul.appendChild(li);
    }
    $('markers-empty').hidden = active.length > 0;
    const recs = r.records || [];
    $('records-wrap').hidden = recs.length === 0;
    const rl = $('record-list');
    rl.textContent = '';
    for (const x of recs) {
      const li = el('li', 'record');
      li.appendChild(el('span', 'record-title', x.title));
      if (x.status) li.appendChild(el('span', 'tag', x.status));
      rl.appendChild(li);
    }
  }

  /* ------------------------------------------------------------------ safe markdown */

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /** Inline formatting on text that is ALREADY escaped. */
  function inline(s) {
    return s
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)&]+(?:&amp;[^\s)&]+)*)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  }

  function markdown(src) {
    const lines = String(src).replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let para = [];
    let list = null;
    let table = null;
    const flushPara = () => { if (para.length) { out.push(`<p>${inline(esc(para.join(' ')))}</p>`); para = []; } };
    const flushList = () => { if (list) { out.push(`<${list.tag}>${list.items.map((i) => `<li>${inline(esc(i))}</li>`).join('')}</${list.tag}>`); list = null; } };
    const flushTable = () => {
      if (!table) return;
      const rows = table.filter((r) => !/^\s*\|?\s*:?-{2,}/.test(r));
      const cells = (r) => r.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map((c) => inline(esc(c.trim())));
      const [head, ...body] = rows;
      if (head) {
        out.push(`<div class="md-table" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${cells(head).map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${
          body.map((r) => `<tr>${cells(r).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      }
      table = null;
    };
    const flushAll = () => { flushPara(); flushList(); flushTable(); };
    for (const raw of lines) {
      const line = raw.replace(/\s+$/, '');
      let m;
      if (!line.trim()) { flushAll(); continue; }
      if (/^\s*\|.*\|\s*$/.test(line)) { flushPara(); flushList(); (table = table || []).push(line); continue; }
      flushTable();
      if ((m = /^(#{1,4})\s+(.*)$/.exec(line))) { flushAll(); const n = Math.min(6, m[1].length + 2); out.push(`<h${n}>${inline(esc(m[2]))}</h${n}>`); continue; }
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) { flushAll(); out.push('<hr>'); continue; }
      if ((m = /^>\s?(.*)$/.exec(line))) { flushAll(); out.push(`<blockquote><p>${inline(esc(m[1]))}</p></blockquote>`); continue; }
      if ((m = /^\s*[-*]\s+(.*)$/.exec(line))) { flushPara(); if (!list || list.tag !== 'ul') { flushList(); list = { tag: 'ul', items: [] }; } list.items.push(m[1]); continue; }
      if ((m = /^\s*\d+[.)]\s+(.*)$/.exec(line))) { flushPara(); if (!list || list.tag !== 'ol') { flushList(); list = { tag: 'ol', items: [] }; } list.items.push(m[1]); continue; }
      if (list && /^\s{2,}\S/.test(raw)) { list.items[list.items.length - 1] += ` ${line.trim()}`; continue; }
      flushList();
      para.push(line.trim());
    }
    flushAll();
    return out.join('\n');
  }

  /* ------------------------------------------------------------------ one decision, open */

  /** How he gives his call: Bryn records it in a chat, so the page hands him the words to start with. */
  function yourCall(d) {
    const s = el('section', 'glance-block your-call');
    s.appendChild(el('h3', null, t('ui.call_heading', 'Your call')));
    const form = el('form', 'call-form');
    form.noValidate = true;
    const label = el('label', null, t('ui.call_line', 'What did you decide?'));
    label.setAttribute('for', 'call-words');
    const words = el('textarea');
    words.id = 'call-words';
    words.rows = 2;
    words.maxLength = 300;
    words.placeholder = t('ui.call_placeholder', 'In your own words.');
    words.setAttribute('aria-describedby', 'call-said');
    const row = el('div', 'row');
    const save = el('button', 'btn btn-primary', t('ui.call_save', 'Save my decision'));
    save.type = 'submit';
    row.appendChild(save);
    const said = el('p');
    said.id = 'call-said';
    said.setAttribute('role', 'status');
    const give = async (body) => {
      try { await postJSON(`/api/decision/${encodeURIComponent(d.id)}/call`, body); } catch (e) { said.textContent = e.message; return; }
      await Promise.all([loadPath(), pollStage()]);
      await openJournal(d.id);
      $('j-close').focus();
    };
    if (d.status === 'waiting') {
      const aside = el('button', 'btn btn-quiet', t('ui.call_aside', 'Set it aside'));
      aside.type = 'button';
      aside.addEventListener('click', () => give({ aside: true }));
      row.appendChild(aside);
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const w = words.value.trim();
      if (w.length < 3) { said.textContent = t('ui.call_short', 'Write what you decided first.'); words.focus(); return; }
      give({ words: w });
    });
    for (const x of [label, words, row, said]) form.appendChild(x);
    s.appendChild(form);
    return s;
  }

  function glance(d) {
    const box = $('j-glance');
    box.textContent = '';
    const block = (label, text, cls) => {
      if (!text) return;
      const s = el('section', `glance-block ${cls || ''}`);
      s.appendChild(el('h3', null, label));
      s.appendChild(el('p', null, text));
      box.appendChild(s);
    };
    block(t('ui.verdict_label', "Bryn's advice"), d.verdict, 'is-call');
    block(t('ui.first_step_label', 'First step'), d.first_step);
    if (['waiting', 'parked'].includes(d.status) && !state.examples) box.appendChild(yourCall(d));
    else block(t('ui.outcome_label', 'What you decided'), d.outcome || t('ui.outcome_none', 'Not decided yet.'), d.outcome ? 'is-outcome' : 'is-open');
    if (d.revisit) block(t('ui.revisit_label', 'Look again'), day(d.revisit));

    if (d.seats && d.seats.length) {
      const s = el('section', 'glance-block seats');
      s.appendChild(el('h3', null, t('ui.seats_heading', 'Where the five rangers stood')));
      const ul = el('ul', 'seat-list');
      const bySeat = new Map(d.seats.map((x) => [x.seat, x]));
      for (const k of SEAT_ORDER) {
        const x = bySeat.get(k);
        if (!x) continue;
        const li = el('li', `seat seat-${k}`);
        li.setAttribute('data-lean', x.lean);
        const top = el('span', 'seat-top');
        top.appendChild(el('span', 'seat-swatch'));
        top.appendChild(el('span', 'seat-name', t(`seats.${k}.name`, k)));
        top.appendChild(el('span', `lean lean-${x.lean}`, t(`leans.${x.lean}`, x.lean)));
        li.appendChild(top);
        if (x.line) li.appendChild(el('span', 'seat-line', x.line));
        ul.appendChild(li);
      }
      s.appendChild(ul);
      box.appendChild(s);
    }
    if (d.premortem) {
      block(t('ui.premortem_likely', 'Most likely way it fails'), d.premortem.likely, 'is-pm');
      block(t('ui.premortem_dangerous', 'Most damaging way it fails'), d.premortem.dangerous, 'is-pm');
      block(t('ui.premortem_assumption', 'The assumption to check'), d.premortem.assumption, 'is-pm');
    }
    if (d.seats && d.seats.length || d.premortem) box.appendChild(el('p', 'advice-note', t('ui.advice_note', 'Advice from five viewpoints of one AI model. The decision is yours.')));
  }

  async function showPage(n) {
    const d = state.journal;
    if (!d || !d.pages.length) {
      $('j-page').textContent = '';
      $('j-of').textContent = '';
      $('j-prev').setAttribute('aria-disabled', 'true');
      $('j-next').setAttribute('aria-disabled', 'true');
      return;
    }
    state.page = Math.max(1, Math.min(n, d.pages.length));
    $('j-pages').querySelectorAll('button').forEach((b) => {
      const on = Number(b.getAttribute('data-n')) === state.page;
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    $('j-of').textContent = t('ui.page_of', 'Page {n} of {of}', { n: state.page, of: d.pages.length });
    $('j-prev').setAttribute('aria-disabled', String(state.page <= 1));
    $('j-next').setAttribute('aria-disabled', String(state.page >= d.pages.length));
    const box = $('j-page');
    box.textContent = t('ui.loading', 'Loading');
    try {
      const p = await getJSON(`/api/decision/${encodeURIComponent(d.id)}/page/${state.page}`);
      if (state.journal !== d) return;
      // The question stands at the top of the journal already: the page does not open by saying it again.
      box.innerHTML = markdown(p.markdown.replace(/^\s*#\s+(.+)\n+/, (all, h) => (h.trim() === d.question ? '' : all)));
      box.scrollTop = 0;
    } catch (e) { box.textContent = e.message; }
  }

  async function openJournal(id) {
    let d;
    try { d = await getJSON(`/api/decision/${encodeURIComponent(id)}`); } catch (e) { say(e.message, 'error'); return; }
    if (!$('journal').open) state.opener = document.activeElement;
    state.journal = d;
    $('j-question').textContent = d.question;
    const tags = $('j-tags');
    tags.textContent = '';
    tags.appendChild(el('span', 'status-word', t(`status.${d.status}`, d.status)));
    if (d.door) tags.appendChild(tag(`door-${d.door}`, d.door === 'one-way' ? t('ui.door_one_way', "Can't be undone") : t('ui.door_two_way', 'Can be undone')));
    if (d.stakes) tags.appendChild(tag(`stakes-${d.stakes}`, d.stakes === 'high' ? t('ui.stakes_high', 'High stakes') : t('ui.stakes_low', 'Low stakes')));
    tags.appendChild(el('span', 'stone-date', day(d.created)));
    glance(d);
    const nav = $('j-pages');
    nav.textContent = '';
    for (const p of d.pages) {
      const b = el('button', 'page-tab', p.name);
      b.type = 'button';
      b.setAttribute('data-n', String(p.n));
      b.addEventListener('click', () => showPage(p.n));
      nav.appendChild(b);
    }
    const rep = $('j-reports');
    rep.textContent = '';
    for (const r of d.reports || []) {
      const a = el('a', 'report-link', r.kind === 'council'
        ? t('ui.report_council', "Open the council's full report (new tab)")
        : t('ui.report_premortem', "Open the premortem's full report (new tab)"));
      a.href = `/api/decision/${encodeURIComponent(d.id)}/report/${encodeURIComponent(r.file)}`;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      rep.appendChild(a);
    }
    const dlg = $('journal');
    if (!dlg.open) { if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', ''); }
    showPage(1);
    $('j-close').focus();
  }

  function closeJournal() {
    const dlg = $('journal');
    if (dlg.open) { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); }
  }

  /* ------------------------------------------------------------------ forms and wiring */

  function wire() {
    // One box, two ways: send her with it now, or leave it with her.
    async function leave() {
      const q = $('ask-q').value.trim();
      if (q.length < 3) {
        say(t('ui.ask_too_short', 'Write your question in a few words first.'), 'error');
        $('ask-q').setAttribute('aria-invalid', 'true');
        $('ask-q').focus();
        return 0;
      }
      const r = await postJSON('/api/ask', { question: q, context: $('ask-c').value.trim() });
      $('ask-form').reset();
      state.asking = false;
      return r.queued;
    }
    async function send() {
      await postJSON('/api/take', {});
      takeWas = true;
      await pollTake();
    }
    $('ask-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if ($('ask-now').hidden) { $('ask-later').click(); return; }
      try {
        const n = await leave();
        if (!n) return;
        await send();
        say(n > 1 ? t('ui.ask_oldest', 'She takes the oldest of your {n} questions first.', { n }) : t('ui.take_going', "She's on it. Watch the room."), 'ok');
      } catch (err) { say(err.message, 'error'); pollTake(); }
    });
    $('ask-later').addEventListener('click', async () => {
      try {
        const n = await leave();
        if (!n) return;
        say(`${t('ui.ask_done', 'Left with Bryn.')}${n > 1 ? ` ${t('ui.ask_waiting', 'Questions waiting: {n}.', { n })}` : ''}`, 'ok');
        pollTake();
      } catch (err) { say(err.message, 'error'); }
    });
    $('take-btn').addEventListener('click', async () => {
      try { await send(); say(t('ui.take_going', "She's on it. Watch the room."), 'ok'); } catch (err) { say(err.message, 'error'); }
    });
    $('take-stop').addEventListener('click', async () => {
      try { await postJSON('/api/take/stop', {}); } catch (err) { say(err.message, 'error'); return; }
      pollTake();
    });
    $('ask-another').addEventListener('click', () => { state.asking = true; drawTable(); $('ask-q').focus(); });

    let timer = null;
    $('search-q').addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => { state.query = $('search-q').value.trim(); loadPath(); }, 250);
    });
    $('search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $('search-q').value.trim();
      if (q.length < 3) { $('consult-result').hidden = false; $('consult-result').textContent = t('ui.ask_too_short', 'Write your question in a few words first.'); return; }
      consult(q);
    });

    $('scene-pause').addEventListener('click', () => {
      // A plain action button whose label says what it will do next (no aria-pressed, which would say it twice).
      const b = $('scene-pause');
      const card = b.closest('.scene-card');
      const paused = !card.classList.contains('is-paused');
      card.classList.toggle('is-paused', paused);
      b.setAttribute('aria-label', paused ? t('ui.play_motion', 'Play the scene') : t('ui.pause_motion', 'Pause the scene'));
      state.paused = paused; // a paused scene also keeps its picture: no vignette change until Play
      scheduleRotation();
    });

    $('j-close').addEventListener('click', closeJournal);
    const flip = (by) => {
      const d = state.journal;
      const to = state.page + by;
      if (d && to >= 1 && to <= d.pages.length) showPage(to);
    };
    $('j-prev').addEventListener('click', () => flip(-1));
    $('j-next').addEventListener('click', () => flip(1));
    $('journal').addEventListener('click', (e) => { if (e.target === $('journal')) closeJournal(); });
    $('journal').addEventListener('keydown', (e) => {
      // Arrows flip pages, except with a modifier (Alt+Left is the browser's Back) or inside the page itself,
      // where they scroll a wide table.
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target && (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || (e.target.closest && e.target.closest('#j-page')))) return;
      if (e.key === 'ArrowRight') flip(1);
      if (e.key === 'ArrowLeft') flip(-1);
    });
    // When the journal closes, focus goes back to whatever opened it (or its stone, or the stone path).
    $('journal').addEventListener('close', () => {
      const back = state.opener && state.opener.isConnected ? state.opener
        : (state.journal && document.getElementById(`stone-${state.journal.id}`) && document.getElementById(`stone-${state.journal.id}`).querySelector('button')) || $('main');
      if (back && back.focus) back.focus();
    });
    $('ask-q').addEventListener('input', () => $('ask-q').removeAttribute('aria-invalid'));
    window.addEventListener('hashchange', () => { if (!openNamed()) showView(true); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) pollStage(); scheduleRotation(); });
    // Someone turns on reduced motion mid-visit: back to the still, and no more changes.
    if (reducedMotion.addEventListener) {
      reducedMotion.addEventListener('change', () => {
        const before = state.vignette;
        if (state.stage && state.stage.stage === 'idle' && idleArt() !== before) {
          showScene(state.vignette, 'idle', false);
          $('scene-title').textContent = sceneName(state.stage);
          setCaptionQuietly(captionFor(state.stage));
        }
        scheduleRotation();
      });
    }
  }

  /* ------------------------------------------------------------------ the talk with her (chat.js), the first thing beside her room */

  let kept = [];   // every decision, whatever the list is filtered by: a card in the talk names any of them
  async function readKept() {
    try { kept = (await getJSON('/api/decisions')).decisions || []; } catch (e) { console.debug('talk', 'the decisions were not read', e); }
  }
  function talk() {
    window.Chat.mount($('talk'), {
      name: t('name', 'Bryn'), face: '/mark.svg', html: markdown, words: pick('chat') || {},
      fresh: async () => { await readKept(); loadPath(); },
      card: (kind, id) => { const d = kept.find((x) => x.id === id); return d ? { title: d.question, about: [t(`status.${d.status}`, d.status), day(d.created)].filter(Boolean).join(', '), href: `#made/${id}` } : null; },
    });
    readKept();
  }
  /** #made/<id>, the address of a card in the talk, opens that decision. */
  function openNamed() {
    const m = /^#made\/([A-Za-z0-9-]{4,120})$/.exec(location.hash);
    if (!m) return false;
    history.replaceState(null, '', '#ask');   // so the same card opens it a second time
    openJournal(m[1]);
    return true;
  }

  /** One view at a time. The old addresses (#trailhead, #stone-path, #markers) still lead to their views. */
  const VIEWS = { ask: 'ask', trailhead: 'ask', decisions: 'decisions', 'stone-path': 'decisions', rules: 'rules', markers: 'rules' };
  function showView(moved) {
    const name = VIEWS[location.hash.slice(1)] || 'ask';
    for (const v of ['ask', 'decisions', 'rules']) $(`view-${v}`).hidden = v !== name;
    document.querySelectorAll('.switch a').forEach((a) => { if (a.getAttribute('data-view') === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (moved) window.scrollTo(0, 0);
  }

  async function boot() {
    try { COPY = await getJSON('/brand/copy.json'); } catch (_) { COPY = {}; }
    fillCopy();
    $('footer').textContent = t('ui.footer', 'Everything you tell Bryn stays on this computer.');
    openNamed();
    showView(false);
    wire();
    talk();
    await loadPath();
    await pollStage();
    loadMarkers();
    setInterval(pollStage, 2000);
    setInterval(() => { if (!document.hidden) loadPath(); }, 20000);
    // The examples: ?open=<id> opens a stone on load (used for screenshots and links from a session).
    const open = new URLSearchParams(location.search).get('open');
    if (open && /^[a-z0-9-]{12,82}$/.test(open)) openJournal(open);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
}());

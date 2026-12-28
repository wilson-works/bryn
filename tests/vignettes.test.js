'use strict';

/**
 * tests/vignettes.test.js — her lookout (v5): which idle picture shows and when it changes
 * (dashboard/public/vignettes.js), the twelve scenes in the one room, and the motion rules every scene keeps:
 * each anim-* hook has a rule and keyframes in app.css, no animated element carries a transform attribute, Pause and
 * reduced motion stop all of it, and no loop runs fast enough to flash.
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const V = require('../dashboard/public/vignettes');
const { start } = require('../dashboard/server');
const decisions = require('../engine/decisions');
const { REPO, tempCfg, request } = require('./helpers');

const read = (rel) => fs.readFileSync(path.join(REPO, rel), 'utf8');
const copy = JSON.parse(read('brand/copy.json'));
const css = read('dashboard/public/app.css');
const tokens = read('brand/tokens.css');
const ART = fs.readdirSync(path.join(REPO, 'art')).filter((n) => n.endsWith('.svg'));
const seq = (...xs) => { let i = 0; return () => xs[i++ % xs.length]; };

/* ------------------------------------------------------------------ which vignette, and when */

test('three vignettes, the tea among them, changing every few minutes', () => {
  assert.deepEqual(V.VIGNETTES, ['idle', 'idle-map', 'idle-bird']);
  assert.equal(V.STILL, 'idle');
  assert.ok(V.ROTATE_MS >= 60000 && V.ROTATE_MS <= 600000, `ROTATE_MS ${V.ROTATE_MS}`);
});

test('the first vignette is random, can be asked for by name, and is always the tea for reduced motion', () => {
  assert.equal(V.first({ rand: () => 0 }), 'idle');
  assert.equal(V.first({ rand: () => 0.5 }), 'idle-map');
  assert.equal(V.first({ rand: () => 0.999 }), 'idle-bird');
  assert.equal(V.first({ rand: () => 1 }), 'idle-bird', 'a rand() of exactly 1 stays in range');
  assert.equal(V.first({ wanted: 'bird', rand: () => 0 }), 'idle-bird');
  assert.equal(V.first({ wanted: 'nonsense', rand: () => 0.5 }), 'idle-map');
  for (const r of [0, 0.4, 0.99]) assert.equal(V.first({ reduced: true, wanted: 'map', rand: () => r }), 'idle');
});

test('the next vignette is never the one showing, and both others come up', () => {
  for (const cur of V.VIGNETTES) {
    const seen = new Set();
    const rand = seq(0, 0.3, 0.6, 0.99);
    for (let i = 0; i < 8; i++) {
      const n = V.next(cur, rand);
      assert.notEqual(n, cur);
      assert.ok(V.VIGNETTES.includes(n));
      seen.add(n);
    }
    assert.equal(seen.size, 2, `from ${cur}`);
  }
});

test('the picture changes on its own only at idle, visible, playing, and without reduced motion', () => {
  assert.equal(V.rotates({ stage: 'idle' }), true);
  assert.equal(V.rotates({ stage: 'council' }), false);
  assert.equal(V.rotates({ stage: 'idle', paused: true }), false);
  assert.equal(V.rotates({ stage: 'idle', hidden: true }), false);
  assert.equal(V.rotates({ stage: 'idle', reduced: true }), false);
  assert.equal(V.rotates(), false);
});

test('each vignette has its copy key, a name for the picture and Bryn\'s line in her voice', () => {
  assert.deepEqual(V.VIGNETTES.map(V.key), ['tea', 'map', 'bird']);
  for (const v of V.VIGNETTES) {
    const c = copy.idle_vignettes[V.key(v)];
    assert.ok(c && c.scene && c.caption, v);
    for (const line of [c.scene, c.caption]) {
      assert.ok(!/—|!|\b(verdict|judge|ruling|predict|foresee)\b/i.test(line), `${v}: "${line}" breaks brand/VOICE.md`);
    }
  }
});

test('the page loads vignettes.js before app.js, and app.js wires rotation to Pause, visibility and reduced motion', () => {
  const html = read('dashboard/public/index.html');
  const a = html.indexOf('src="/vignettes.js"');
  const b = html.indexOf('src="/app.js"');
  assert.ok(a > 0 && b > a, 'vignettes.js first');
  const js = read('dashboard/public/app.js');
  assert.match(js, /window\.BrynVignettes/);
  assert.match(js, /prefers-reduced-motion: reduce/);
  assert.match(js, /state\.paused = paused;[\s\S]{0,120}scheduleRotation\(\)/, 'Pause stops the rotation');
  assert.match(js, /visibilitychange[^\n]*scheduleRotation\(\)/, 'a hidden tab stops the rotation');
  assert.match(js, /setTimeout\(rotate, V\.ROTATE_MS\)/);
  // a change nobody asked for is not announced: the rotation writes the caption with the live region off
  const rot = /function rotate\(\) \{([\s\S]*?)\n  \}/.exec(js);
  assert.ok(rot, 'rotate()');
  assert.match(rot[1], /setCaptionQuietly\(/);
  assert.ok(!/\bsetCaption\(/.test(rot[1]), 'rotate() never writes the caption out loud');
  assert.match(js, /function setCaptionQuietly[\s\S]{0,200}setAttribute\('aria-live', 'off'\)/);
});

/* ------------------------------------------------------------------ the scenes */

const SCENE_RULES = (svg, name) => {
  assert.match(svg, /^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/, name);
  assert.match(svg, /viewBox="0 0 640 360"/, name);
  assert.match(svg, /<title>[^<]{20,}<\/title>/, `${name} has a title a screen reader can read`);
  assert.ok(!/<style|style=|<script|<image|<use|href=|<foreignObject|<text|\son[a-z]+=/i.test(svg), `${name} carries something the page's policy blocks`);
  assert.ok(!/#000\b|#000000|"black"/i.test(svg), `${name} has no black`);
};

test('the three vignette scenes keep the scene contract and move', () => {
  const hooks = {
    idle: ['anim-calm-a', 'anim-calm-b', 'anim-calm-c', 'anim-steam-a', 'anim-flame-a'],
    'idle-map': ['anim-calm-a', 'anim-write-a', 'anim-write-b', 'anim-write-c', 'anim-steam-a', 'anim-flame-a'],
    'idle-bird': ['anim-calm-a', 'anim-peck-a', 'anim-peck-b', 'anim-steam-a', 'anim-flame-a'],
  };
  for (const v of V.VIGNETTES) {
    const svg = read(`art/${v}.svg`);
    SCENE_RULES(svg, v);
    for (const h of hooks[v]) assert.match(svg, new RegExp(`class="[^"]*\\b${h}\\b`), `${v} has ${h}`);
  }
});

test('the verdict is an evening in the lookout: the lamp lit, the five beside her, her finger on the red road', () => {
  const svg = read('art/verdict.svg');
  SCENE_RULES(svg, 'verdict');
  assert.match(svg, /<title>[^<]*lamp lit[^<]*<\/title>/i);
  for (const h of ['anim-glow-a', 'anim-glow-b', 'anim-call-a', 'anim-call-b']) assert.match(svg, new RegExp(`class="[^"]*\\b${h}\\b`), h);
  for (let i = 1; i <= 5; i++) assert.match(svg, new RegExp(`class="anim-calm-a phase-${i}"`), `ranger ${i} is there, in their own time`);
  assert.match(svg, /#C8432F/i, 'the road she would take is red');
});

test('every scene is the one room: the stove, the window and the wall are the same drawing', () => {
  for (const n of ART) {
    const svg = read(`art/${n}`);
    for (const part of ['id="bl-pane"', 'id="bl-wall"', 'anim-flame-a', 'anim-steam-a']) assert.ok(svg.includes(part), `${n} has ${part}`);
  }
});

/* ------------------------------------------------------------------ the house style (the owner, 2026-12-23: "She is pretty
   weird looking from every angle and her scenes feel like opus 4.8 made them. The entire Bryn dashboard is up for redesign overhaul") */

const PEOPLE = require('../tools/figure/people.mjs');
const RIG = require('../tools/figure/rig.mjs');
const HEAD_D = PEOPLE.HEAD;

test('every picture is drawn on the shared figure rig, front on, with no patterns, filters or blurs', () => {
  assert.equal(HEAD_D, RIG.HEAD, 'the head is the rig head Sadie and Aaron share');
  for (const n of ART) {
    const svg = read(`art/${n}`);
    assert.ok(svg.includes(`d="${HEAD_D}"`), `${n} has a figure on the house head model`);
    assert.ok(!/<pattern|<filter|feGaussianBlur|<mask/.test(svg), `${n}: no patterns, filters or blurs`);
  }
});

test('the rangers are told apart at a glance: their own colour and their own face; the review hides the colours', () => {
  const keys = ['contrarian', 'first-principles', 'expansionist', 'outsider', 'executor'];
  assert.deepEqual(Object.keys(PEOPLE.RANGERS), keys);
  const looks = new Set();
  const council = read('art/council.svg');
  const review = read('art/review.svg');
  for (const k of keys) {
    const who = PEOPLE.RANGERS[k];
    const g = PEOPLE.body(who, { face: {} });
    assert.match(g, new RegExp(who.C.mouth), `${k}: a mouth`);
    assert.match(g, new RegExp(who.vest.base), `${k}: wears their own colour`);
    assert.ok(!g.includes('#C8432F'), `${k}: no red: red is Bryn's`);
    looks.add([who.C.skin, who.C.hair, who.cut, who.beard, who.moustache, who.glasses].join('|'));
    assert.ok(council.includes(who.vest.base), `${k} sits at the table in their own colour`);
    assert.ok(council.split(who.vest.base).length > review.split(who.vest.base).length, `${k}: the review hides the colour`);
  }
  assert.equal(looks.size, 5, 'five different people, not one face five times');
  for (const n of ['council', 'review', 'verdict']) {
    const title = read(`art/${n}.svg`).match(/<title>[^<]*/)[0];
    assert.match(title, /senior trail rangers/, `${n}: the council are senior trail rangers`);
  }
});

/* The owner, 2026-11-30: "Woah what just happened to Bryns character. She has the weird ears again". */

// the skin-coloured shapes at the sides of a head, by side: the face itself (x 48 to 152) is the rig's HEAD and HEAD_SHADE
const earSides = (w) => {
  const sides = { left: 0, right: 0 };
  for (const [tag] of PEOPLE.head(w).matchAll(/<(?:ellipse|circle|path)\b[^>]*>/g)) {
    if (tag.includes(`d="${RIG.HEAD}"`) || tag.includes(`d="${RIG.HEAD_SHADE}"`)) continue;
    if (!tag.includes(`fill="${w.C.skin}"`) && !tag.includes(`fill="${w.C.skinShade}"`)) continue;
    const x = Number((/\bcx="([\d.-]+)"/.exec(tag) || /\bd="M([\d.-]+)/.exec(tag) || [])[1]);
    if (x > 35 && x < 60) sides.left++;
    if (x > 140 && x < 165) sides.right++;
  }
  return sides;
};

test('Bryn never has an ear on both sides of her face; every ranger has two', () => {
  for (const [k, w] of Object.entries(PEOPLE.RANGERS)) assert.deepEqual(earSides(w), { left: 1, right: 1 }, `${k}: two ears`);
  const { left, right } = earSides(PEOPLE.BRYN);
  assert.ok(left + right <= 1, `Bryn shows ${left} on our left and ${right} on our right: at most one ear (art/README.md, "Bryn")`);
});

test('every picture is what the drawing code makes today: no old Bryn put back by hand', () => {
  const { SCENES } = require('../tools/figure/scenes.mjs');
  const DOOR = require('../tools/figure/door.mjs');
  assert.deepEqual(ART.map((n) => n.replace(/\.svg$/, '')).sort(), Object.keys(SCENES).sort(), 'one picture for each scene in the code');
  const made = { 'art.svg': DOOR.door(), 'mark.svg': DOOR.mark() };
  for (const [name, draw] of Object.entries(SCENES)) made[`art/${name}.svg`] = draw();
  for (const [file, svg] of Object.entries(made)) {
    assert.ok(read(file).replace(/\r/g, '') === svg, `${file} is not what the code draws: run node tools/figure/build.mjs`);
  }
});

test('hands are the rig hands: three fingers and a thumb', () => {
  const open = RIG.handOpen({ skin: '#E4A57A', skinShade: '#B7774C' });
  assert.equal((open.match(/M-4\.4 -1L-5\.4 -10M0 -2L0 -12M4\.4 -1L5\.4 -10/g) || []).length, 2, 'three fingers, drawn with their shade');
  const door = read('art.svg');
  assert.match(door, /M-4\.4 -1L-5\.4 -10M0 -2L0 -12M4\.4 -1L5\.4 -10/, 'her waving hand is the three-finger rig hand');
});

test('the door figure is a 200 x 220 standing greeting on a transparent ground, one guarded style, the wave as its still', () => {
  const svg = read('art.svg');
  assert.match(svg, /viewBox="0 0 200 220"/, 'the same door box as Kody and Louise');
  assert.match(svg, /<title id="bryn-door-title">Bryn the Trail Guide[^<]*<\/title>/);
  assert.equal((svg.match(/<style>/g) || []).length, 1);
  assert.match(svg, /<style>@media \(prefers-reduced-motion: no-preference\)\{/);
  assert.ok(!/<rectb[^>]*width="200"/.test(svg), 'no background rectangle: the ground is transparent');
  assert.match(svg, /<g class="bryn-door-wave">/, 'the waving forearm');
  assert.ok(!/opacity="0"/.test(svg), 'the still is the whole figure, mid-wave');
  assert.ok(svg.includes(`d="${HEAD_D}"`), 'the head is the house model');
  const mark = read('mark.svg');
  assert.match(mark, /viewBox="0 0 48 48"/, 'the same mark box as Louise');
  assert.match(mark, /<title id="bryn-mark-title">Bryn<\/title>/);
});

/* ------------------------------------------------------------------ motion: whole drawings, swapped in steps */

const CSSGEN = require('../tools/figure/css');
const tokenSeconds = (name) => { const m = new RegExp(`--${name}:\\s*([\\d.]+)(m?s)`).exec(tokens); assert.ok(m, name); return Number(m[1]) / (m[2] === 'ms' ? 1000 : 1); };
const BEAT = 0.4;

test('a pose is a whole drawing: every frame set in the table covers its loop once and holds each drawing a beat or longer', () => {
  assert.ok(CSSGEN.SETS.length >= 8);
  for (const s of CSSGEN.SETS) {
    const loop = tokenSeconds(s.loop.slice(2));
    const spans = Object.values(s.slots).flat().sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < spans.length; i++) assert.ok(spans[i][0] >= spans[i - 1][1], `${s.name}: two drawings at once`);
    for (const [a, b] of spans) assert.ok(((b - a) / 100) * loop >= BEAT - 1e-9, `${s.name}: a drawing held for ${(((b - a) / 100) * loop).toFixed(2)} s`);
    if (!s.hidden) {
      const covered = spans.reduce((n, [a, b]) => n + (b - a), 0);
      assert.ok(Math.abs(covered - 100) < 0.01, `${s.name}: a gap where no drawing shows (${covered}%)`);
    }
  }
});

test('the frames in each scene match the table: the first is the still, the rest start hidden, and hidden sets start all hidden', () => {
  const sets = Object.fromEntries(CSSGEN.SETS.map((s) => [s.name, s]));
  for (const n of ART) {
    const svg = read(`art/${n}`);
    for (const m of svg.matchAll(/<g class="([^"]*\banim-([a-z]+)-([a-h])\b[^"]*)"([^>]*)>/g)) {
      const [, , set, frame, rest] = m;
      assert.ok(sets[set], `${n}: ${set} is not in the table`);
      assert.ok(sets[set].slots[frame], `${n}: ${set}-${frame} is not in the table`);
      const first = frame === 'a';
      const hidden = /opacity="0"/.test(rest);
      assert.equal(hidden, sets[set].hidden ? true : !first, `${n}: ${set}-${frame} ${hidden ? 'hidden' : 'visible'} at rest`);
    }
  }
});

test('the generated block in app.css is the table: nothing hand-edited', () => {
  const a = css.indexOf('/* BEGIN scene frames');
  const b = css.indexOf('/* END scene frames */') + '/* END scene frames */'.length;
  assert.equal(css.slice(a, b).replace(/\r/g, ''), CSSGEN.block());
});

test('nothing slides or spins: no scene rule turns, scales or fades a figure, only swaps frames', () => {
  const motion = css.slice(css.indexOf('scene motion (anim-*'), css.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.ok(!/rotate\(|scale\(|skew|translateY|ease-in-out|linear infinite/.test(motion), 'a figure is swapped, not tweened');
  for (const m of motion.matchAll(/^\.scene \.anim-[a-z-]+ \{ animation: [^;]+;/gm)) assert.match(m[0], /step-end|steps\(\d+\)/, m[0]);
});

// every anim-* hook in every scene has a rule and keyframes in app.css
test('every anim-* hook in every scene has a rule and keyframes in app.css', () => {
  const used = new Set();
  for (const n of ART) for (const m of read(`art/${n}`).matchAll(/class="([^"]+)"/g)) for (const c of m[1].split(/\s+/)) if (c.startsWith('anim-')) used.add(c);
  assert.ok(used.size > 15, `only ${used.size} hooks`);
  const frames = new Set([...css.matchAll(/@keyframes\s+([a-z0-9-]+)/g)].map((m) => m[1]));
  for (const c of used) {
    const rule = new RegExp(`\\.scene \\.${c}\\s*\\{([^}]*)\\}`).exec(css);
    assert.ok(rule, `app.css has a rule for .${c}`);
    const anim = /animation:\s*([a-z0-9-]+)/.exec(rule[1]);
    assert.ok(anim && frames.has(anim[1]), `.${c} names keyframes that exist`);
  }
});

test('no animated element carries a transform attribute (the animation would throw it away)', () => {
  for (const n of ART) {
    const svg = read(`art/${n}`);
    for (const m of svg.matchAll(/<[a-z]+\b[^>]*>/g)) {
      const tag = m[0];
      if (/class="[^"]*\banim-/.test(tag)) assert.ok(!/\stransform="/.test(tag), `${n}: ${tag.slice(0, 120)}`);
    }
  }
});

test('Pause and reduced motion stop every scene motion, and the still is a complete drawing', () => {
  assert.match(css, /\.scene-card\.is-paused \[class\*="anim-"\]\s*\{\s*animation-play-state: paused !important;/);
  const reduced = /@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?)\n\}/.exec(css);
  assert.ok(reduced, 'a reduced-motion block');
  assert.match(reduced[1], /\.scene \[class\*="anim-"\]\s*\{\s*animation: none !important;/);
  assert.match(reduced[1], /\.scene-pause\s*\{\s*display: none;/);
  assert.match(reduced[1], /\.scene-layer, \.scene-layer\.is-slow\s*\{\s*transition-duration: 160ms;/, 'the slow vignette crossfade is short too');
  assert.match(css, /\.scene-layer\.is-slow\s*\{\s*transition-duration: var\(--dur-vignette\);/);
  // with the animation gone, only first frames show (the rest carry opacity="0" in the art itself)
  for (const n of ART) assert.ok(/\banim-[a-z]+-a\b/.test(read(`art/${n}`)), `${n} has a first drawing`);
});

test('no scene loop is fast enough to flash (SC 2.3.1): every loop token is at least 0.4 s', () => {
  const loops = [...tokens.matchAll(/--(loop)-[a-z-]+:\s*([\d.]+)(m?s)/g)];
  assert.ok(loops.length >= 8);
  for (const m of loops) {
    const s = Number(m[2]) / (m[3] === 'ms' ? 1000 : 1);
    assert.ok(s >= 0.4, `${m[0]} is faster than the flash limit allows for comfort`);
  }
});

test('the server serves the vignette script and scenes', async (t) => {
  const h = tempCfg();
  decisions.clearCache();
  const server = start({ cfg: h.cfg, port: 0, pidFile: false, quiet: true });
  await new Promise((r) => server.once('listening', r));
  t.after(() => new Promise((r) => server.close(() => { h.cleanup(); r(); })));
  const port = server.address().port;
  for (const p of ['/vignettes.js', '/art/idle.svg', '/art/idle-map.svg', '/art/idle-bird.svg', '/art/verdict.svg']) {
    const r = await request(port, { path: p });
    assert.equal(r.status, 200, p);
  }
});

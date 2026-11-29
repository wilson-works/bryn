/**
 * tools/figure/scenes.mjs: Bryn's twelve scenes, drawn from the cast (cast.mjs, on the shared rig).
 *
 * The figures are sized to her door: Bryn alone is drawn at the size she stands in her office door (scale 1 of the
 * 200 by 220 door box in a 640 by 360 scene). Scenes with the council step the rangers back into the valley, smaller
 * with distance, never a crowd of tiny people. The valley is flat colour, one shadow shape per thing, no gradients and
 * no glows, as the figures are.
 *
 * Scene contract (tests/vignettes.test.js): viewBox 0 0 640 360, a <title>, no style, script, use, image, href or text.
 * Motion is by class only (dashboard/public/app.css, generated from css.js): a pose is a whole drawing in a group
 * anim-<set>-<frame>; the first frame is the still and every later frame starts at opacity 0; a group that carries an
 * anim class never carries a transform. The top right corner (x 500 to 640, y 0 to 64) stays clear for the Pause button.
 */
import {
  BRYN, BRYN_C, RANGERS, ROLE, ANON, SHADOW, SL, SR, anonymous, faceOf, figure, g, hammer, ik, mapBack, notebookBack, pole,
  sheetBack, side, stand, stone, tinCup,
} from './cast.mjs';
import { at, f, gripBack, handFist } from './rig.mjs';

const RED = '#C8432F';
const HIDDEN = new Set(['perch', 'leap', 'spark']);

/** One frame of a set: the first is shown at rest, the rest start hidden (and every frame of a hidden set). */
const fr = (set, k, inner, extra = '') =>
  `<g class="anim-${set}-${k}${extra ? ' ' + extra : ''}"${k !== 'a' || HIDDEN.has(set) ? ' opacity="0"' : ''}>${inner}</g>`;
const frames = (set, list, extra = '') => list.map((inner, i) => fr(set, 'abcdefgh'[i], inner, extra)).join('');

function scene(name, title, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" id="${name}" role="img">\n<title>${title}</title>\n${body}\n</svg>\n`;
}

/* ------------------------------------------------------------------ the valley */

const DAY = {
  sky: '#D4E7EE', sun: '#FFF1CF', cloud: '#F8FBFB', cloudShade: '#E0EBEE',
  far: '#BCCFC4', farShade: '#AFC3B8', mid: '#A9C49E', midShade: '#98B58D', meadow: '#BDD394', meadowShade: '#B0C886',
  pine: '#4F7B57', pineShade: '#3F654A', trunk: '#6B5236', trail: '#DCC594', trailShade: '#C9AF7C',
  water: '#8EB9CF', waterDark: '#76A3BC', ripple: '#B9D7E4', grass: '#7FA265', grassLight: '#97B87A',
};
const DUSK = {
  sky: '#3E4C6C', cloud: '#5E6484', cloudShade: '#525876', far: '#4E5B78', farShade: '#46526D', mid: '#4F6270', midShade: '#465864',
  meadow: '#5E6E58', meadowShade: '#56654F', pine: '#33463E', pineShade: '#2A3B34', trunk: '#3E3226', trail: '#8A7A5C', trailShade: '#7A6A4E',
  water: '#4E6A82', waterDark: '#425C72', ripple: '#6A86A0', grass: '#4A5E44', grassLight: '#56704E',
};

function cloud(x, y, s, P) {
  const puffs = (c) => `<g fill="${c}"><ellipse cx="0" cy="0" rx="22" ry="11"/><circle cx="-8" cy="-7" r="11"/><circle cx="8" cy="-10" r="13"/><circle cx="20" cy="-3" r="9"/><ellipse cx="-20" cy="-1" rx="9" ry="7"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><g transform="translate(1 3)">${puffs(P.cloudShade)}</g>${puffs(P.cloud)}</g>`;
}

export function pine(x, y, s, P = DAY) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2.5" y="-6" width="5" height="10" fill="${P.trunk}"/>` +
    `<path d="M0 -46L-13 -22H-8L-17 -4H17L8 -22H13Z" fill="${P.pine}"/><path d="M0 -46L4 -22H13L8 -22L17 -4H6Z" fill="${P.pineShade}"/></g>`;
}

function valley(P = DAY, o = {}) {
  let s = `<rect width="640" height="360" fill="${P.sky}"/>`;
  if (o.dusk) {
    s += `<rect y="150" width="640" height="40" fill="#5E5E7E"/><rect y="180" width="640" height="30" fill="#8A6A7A"/><rect y="200" width="640" height="30" fill="#C98A6C"/>`;
  } else if (o.sun !== false) s += `<circle cx="${o.sunX || 92}" cy="${o.sunY || 66}" r="22" fill="${P.sun}"/>`;
  for (const [x, y, sc] of o.clouds || [[210, 70, 1], [400, 46, 0.8], [56, 140, 0.7]]) s += cloud(x, y, sc, P);
  const hy = o.horizon || 210;
  s += `<path d="M0 ${hy}C60 ${hy - 34} 120 ${hy - 40} 190 ${hy - 18}C250 ${hy - 2} 300 ${hy - 44} 380 ${hy - 40}C450 ${hy - 36} 500 ${hy - 10} 560 ${hy - 26}C600 ${hy - 36} 630 ${hy - 30} 640 ${hy - 24}V360H0Z" fill="${P.far}"/>`;
  s += `<path d="M300 ${hy - 44}C340 ${hy - 42} 360 ${hy - 40} 380 ${hy - 40}C450 ${hy - 36} 500 ${hy - 10} 560 ${hy - 26}C520 ${hy - 4} 460 ${hy - 20} 400 ${hy - 26}C360 ${hy - 30} 330 ${hy - 36} 300 ${hy - 44}Z" fill="${P.farShade}"/>`;
  s += `<path d="M0 ${hy + 12}C80 ${hy - 8} 160 ${hy - 6} 240 ${hy + 8}C320 ${hy + 20} 400 ${hy - 4} 480 ${hy - 2}C550 ${hy} 600 ${hy + 10} 640 ${hy + 4}V360H0Z" fill="${P.mid}"/>`;
  for (const [x, y, sc] of o.pines || [[60, hy + 4, 0.8], [84, hy + 8, 0.62], [470, hy - 2, 0.7], [494, hy + 2, 0.55], [600, hy + 6, 0.78]]) s += pine(x, y, sc, P);
  const my = o.meadow || hy + 30;
  s += `<path d="M0 ${my}C120 ${my - 12} 260 ${my - 10} 380 ${my + 2}C480 ${my + 10} 570 ${my - 4} 640 ${my - 2}V360H0Z" fill="${P.meadow}"/>`;
  s += `<path d="M0 ${my + 40}C140 ${my + 30} 300 ${my + 36} 420 ${my + 44}C520 ${my + 50} 600 ${my + 40} 640 ${my + 38}V360H0Z" fill="${P.meadowShade}"/>`;
  return s;
}

function tuft(x, y, s, P = DAY, lean = 0) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0Q${-8 + lean} -10 ${-9 + lean} -16Q-4 -8 -2 0ZM-2 0Q${lean} -14 ${1 + lean} -20Q2 -10 3 0ZM2 0Q${6 + lean} -10 ${9 + lean} -14Q5 -6 6 0Z" fill="${P.grass}"/>` +
    `<path d="M-2 0Q${lean} -14 ${1 + lean} -20Q1 -10 0 0Z" fill="${P.grassLight}"/></g>`;
}
const swayTufts = (list, P = DAY) => frames('sway', [list.map(([x, y, s]) => tuft(x, y, s, P, 0)).join(''), list.map(([x, y, s]) => tuft(x, y, s, P, 3)).join('')]);

function signpost(x, y, o = {}) {
  const h = o.h || 150;
  let s = `<ellipse cx="${x + 2}" cy="${y + 2}" rx="18" ry="4" fill="${SHADOW}" opacity=".2"/>` +
    `<rect x="${x - 6}" y="${y - h}" width="12" height="${h}" rx="2" fill="#6B5236"/><rect x="${x + 1}" y="${y - h}" width="5" height="${h}" fill="#4E3B26"/>` +
    `<rect x="${x - 8}" y="${y - h - 4}" width="16" height="7" rx="2" fill="#4E3B26"/>`;
  const board = (by, dir, fill, shade, w = 64) => {
    const x0 = dir > 0 ? x - 10 : x + 10, x1 = x0 + dir * w, tip = x1 + dir * 12;
    return `<path d="M${x0} ${by}H${x1}L${tip} ${by + 9}L${x1} ${by + 18}H${x0}Z" fill="${shade}" transform="translate(1.5 2)"/>` +
      `<path d="M${x0} ${by}H${x1}L${tip} ${by + 9}L${x1} ${by + 18}H${x0}Z" fill="${fill}"/>` +
      `<g fill="${shade}"><circle cx="${x0 + dir * 6}" cy="${by + 9}" r="1.6"/></g>`;
  };
  for (const b of o.boards || [[y - h + 14, -1, '#E9DEC4', '#CDBF9E'], [y - h + 40, 1, RED, '#9E3221']]) s += board(...b);
  if (o.card) s += `<rect x="${x - 15}" y="${y - h + 68}" width="30" height="22" rx="2" fill="#CFC8B6" transform="translate(1 1.4)"/><rect x="${x - 15}" y="${y - h + 68}" width="30" height="22" rx="2" fill="#FBF8EF"/><circle cx="${x}" cy="${y - h + 71}" r="2" fill="${RED}"/>` +
    (o.card === 'written' ? `<path d="M${x - 10} ${y - h + 78}H${x + 9}M${x - 10} ${y - h + 84}H${x + 4}" stroke="#8A7A5C" stroke-width="1.6" stroke-linecap="round"/>` : '');
  return s;
}

function trailBand(y0, y1, P = DAY, x0 = 0, x1 = 640) {
  return `<path d="M${x0} ${y0}H${x1}V${y1}H${x0}Z" fill="${P.trail}"/><path d="M${x0} ${y1 - 8}H${x1}V${y1}H${x0}Z" fill="${P.trailShade}"/>`;
}

function blazes(d, color = RED, w = 3) {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-dasharray="10 9" stroke-linecap="round"/>`;
}

function farBird(x, y, phase) {
  const up = `<path d="M-7 0Q-3 -5 0 0Q3 -5 7 0" fill="none" stroke="#5A6A72" stroke-width="1.6" stroke-linecap="round"/>`;
  const dn = `<path d="M-7 -2Q-3 2 0 0Q3 2 7 -2" fill="none" stroke="#5A6A72" stroke-width="1.6" stroke-linecap="round"/>`;
  return `<g class="anim-fly ${phase}"><g transform="translate(${x} ${y})">${frames('flap', [up, dn])}</g></g>`;
}

/** A painted trail marker on a rock: a white square with a red bar. */
function marker(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">${stone(22, 14, '#BDB8AA', '#A29D8E')}<rect x="-8" y="-9" width="16" height="10" rx="1.4" fill="#FBF8EF"/><rect x="-8" y="-6" width="16" height="4" fill="${RED}"/></g>`;
}

/** The stone path: waypoint stones in a line along the trail. */
function stonePath(list) {
  return list.map(([x, y, s, painted]) => `<g transform="translate(${x} ${y}) scale(${s})">${stone(14, 8)}${painted ? `<rect x="-5" y="-4" width="10" height="3" rx="1" fill="${RED}"/>` : ''}</g>`).join('');
}

/** A ranger's radio, held upright in a fist: local (0, 0) is the middle of the body. */
function walkie() {
  return `<rect x="1.4" y="-21" width="2.6" height="10" rx="1.2" fill="#2E363E"/><rect x="-6.6" y="-13.4" width="13.4" height="25" rx="3.4" fill="#2E363E"/>` +
    `<rect x="-6" y="-14" width="12.6" height="24" rx="3.2" fill="#3E4A52"/><rect x="-4" y="-11" width="8.4" height="6" rx="1.2" fill="#8FB0A0"/>`;
}

/* ------------------------------------------------------------------ face sets */

/** A standing figure's life, as small face drawings swapped over a still body: rest, a smile, rest, a blink. */
const calmFaces = (who, o = {}) => frames('calm', [faceOf(who, o), faceOf(who, { ...o, mouth: o.mouth === 'flat' ? 'smile' : 'grin' }), faceOf(who, { ...o, shut: true })]);

/* ------------------------------------------------------------------ the scenes */

/** idle: Bryn on her rock with a tin cup, by the signpost, a songbird landing now and then. */
export function idle() {
  const P = DAY;
  let b = valley(P, { pines: [[60, 214, 0.8], [84, 218, 0.62], [560, 208, 0.66], [590, 212, 0.8]] });
  b += trailBand(326, 360, P) + blazes('M0 344H640');
  b += signpost(498, 336, { h: 250, card: 'written' });
  b += farBird(150, 104, 'phase-2');
  // the songbird: lands on the post top, stays, leaves
  const bird = (wing) => `<g transform="translate(498 76)"><ellipse cx="0" cy="0" rx="9" ry="6.4" fill="#8A6A45"/><circle cx="7" cy="-5" r="5" fill="#8A6A45"/><path d="M11 -5l5 1.4l-5 1.4Z" fill="#E0A643"/><circle cx="8.4" cy="-6" r="1.2" fill="#2A1D14"/>` +
    `<ellipse cx="2" cy="2" rx="6" ry="3.4" fill="#E9C9A0"/>${wing}<path d="M-8 0l-7 -3l1 5Z" fill="#6B5236"/></g>`;
  b += frames('perch', [bird(`<path d="M-4 -2Q0 -6 4 -1" fill="#6B5236"/>`), bird(`<path d="M-4 -2Q-2 -12 4 -6Z" fill="#6B5236"/>`), bird(`<path d="M-4 -2Q-8 -12 2 -8Z" fill="#6B5236"/>`)], 'phase-4');
  // the rock
  b += `<ellipse cx="262" cy="346" rx="104" ry="9" fill="${SHADOW}" opacity=".2"/>` +
    `<path d="M162 346C156 318 178 298 214 294C246 288 296 288 322 296C350 304 364 324 360 346Z" fill="#B8B3A5"/>` +
    `<path d="M300 290C330 294 356 308 360 346H318C326 326 320 304 300 290Z" fill="#A29D8E"/><path d="M180 304C200 296 236 292 268 292C240 296 206 302 186 312Z" fill="#CAC5B8"/>`;
  const cupAt = (x, y, r = 0) => at(x, y, r, 1, tinCup());
  const steam = frames('steam', [
    `<path d="M116 146Q112 140 116 134Q120 128 116 122M124 146Q120 140 124 134" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>`,
    `<path d="M116 146Q120 140 116 134Q112 128 116 122M124 146Q128 140 124 134" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>`]);
  const knee = { pts: [SL, [70, 156], [84, 178]], hand: 'fist', at: [86, 181, 96, 0.92] };
  const rest = (face, tilt = 2) => figure(BRYN, {
    legs: 'sit', shadow: false, tilt, face,
    arms: [knee, { pts: [SR, [140, 156], [128, 166]], held: cupAt(120, 160), hand: 'fist', at: [128, 164, 0, 0.92] }],
    front: steam,
  });
  const sip = figure(BRYN, {
    legs: 'sit', shadow: false, tilt: -2, face: { shut: true, mouth: 'sip' },
    arms: [knee, { pts: [SR, [140, 150], [122, 120]], held: cupAt(108, 108, -22), hand: 'fist', at: [118, 114, -22, 0.92] }],
  });
  b += stand(262, 322, 1, frames('rock', [rest({ mouth: 'smile' }), rest({ shut: true, mouth: 'smile' }, 4), sip]));
  b += swayTufts([[120, 338, 1.1], [410, 340, 1], [440, 334, 0.8], [600, 342, 1.2], [30, 350, 1]]);
  return scene('idle', 'Bryn sitting on her flat rock at the trailhead with a dented tin cup of tea, the signpost beside her, a songbird landing on it now and then', b);
}

/** idle-trail: Bryn walking her trail in profile with her daypack; the ground passes under her in steps. */
export function idleTrail() {
  const P = DAY;
  let b = valley(P, { horizon: 196, meadow: 236, pines: [[40, 200, 0.7], [560, 196, 0.6]] });
  b += farBird(120, 92, 'phase-1');
  // the middle ground: bushes, pines and a grazing deer, a third of the walking speed, drawn twice so the loop has no seam
  const deer = (down) => `<g transform="translate(0 0)"><ellipse cx="0" cy="0" rx="20" ry="9" fill="#A0683C"/><ellipse cx="4" cy="3" rx="14" ry="5" fill="#E9D2B0"/>` +
    `<g fill="#8A5630"><rect x="-15" y="4" width="3.4" height="18" rx="1.6"/><rect x="-8" y="5" width="3.4" height="17" rx="1.6"/><rect x="8" y="5" width="3.4" height="17" rx="1.6"/><rect x="14" y="4" width="3.4" height="18" rx="1.6"/></g>` +
    (down ? `<path d="M16 -4Q24 4 26 14" stroke="#A0683C" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="27" cy="17" rx="5.4" ry="4" fill="#A0683C"/><path d="M22 10l-2 -6M26 10l3 -6" stroke="#8A5630" stroke-width="1.6"/>`
      : `<path d="M16 -4Q22 -14 24 -20" stroke="#A0683C" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="28" cy="-22" rx="6.4" ry="4.4" fill="#A0683C"/><circle cx="29" cy="-23.5" r="1.2" fill="#2A1D14"/><path d="M22 -26l-3 -6M25 -27l2 -6" stroke="#8A5630" stroke-width="1.6"/>`) +
    `<path d="M-20 -3l-4 -2" stroke="#E9D2B0" stroke-width="3" stroke-linecap="round"/></g>`;
  let mid = '';
  for (const k of [0, 675, 1350]) {
    mid += `<ellipse cx="${k + 120}" cy="262" rx="40" ry="16" fill="#8FB07A"/><ellipse cx="${k + 112}" cy="258" rx="30" ry="12" fill="#9FBE88"/>` +
      `<ellipse cx="${k + 420}" cy="258" rx="34" ry="13" fill="#8FB07A"/>` + pine(k + 300, 262, 0.9) + pine(k + 326, 266, 0.7) + pine(k + 610, 264, 0.85) +
      `<g transform="translate(${k + 500} 248)">${frames('graze', [deer(false), deer(true)])}</g>`;
  }
  b += `<g class="anim-drift-mid"><g>${mid}</g></g>`;
  // the near ground: her trail, stones, flowers and tufts, 90 steps of 7.5 px a loop
  let near = trailBand(300, 360, P, 0, 2000) + blazes('M0 334H2000');
  for (const k of [0, 675, 1350]) {
    near += stonePath([[k + 60, 322, 0.8], [k + 260, 350, 0.9], [k + 470, 318, 0.7]]) +
      tuft(k + 140, 302, 1) + tuft(k + 380, 304, 0.9) + tuft(k + 560, 302, 1.1) +
      [[k + 210, 298], [k + 520, 296], [k + 640, 300]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 0V-12" stroke="${P.grass}" stroke-width="2"/><circle cx="0" cy="-14" r="4" fill="#F2E2A0"/><circle cx="0" cy="-14" r="1.6" fill="#E0A643"/></g>`).join('');
  }
  b += `<g class="anim-drift-near"><g>${near}</g></g>`;
  // the walk, side on, eight whole drawings (the owner, 2026-10-07: walks are drawn, never slid). The ground moves 7.5 px
  // a drawing; a planted foot moves back exactly 7.5 a drawing with it (115, 107.5, 100, 92.5), so it never slides,
  // then swings forward through the air to land at 115 again. The near leg and arm are the lit ones.
  const SH = [100, 128], H = [100, 176];
  const legTo = (foot) => [H, ik(H, foot, 16, 16, -1), foot];
  const armTo = (w) => [SH, ik(SH, w, 18, 17, 1), w];
  const STANCE = [[115, 203, -10], [107.5, 204, 0], [100, 204, 0], [92.5, 203, 8]];
  const SWING = [[85, 201, 16], [94, 195, 6], [104, 193, -4], [112, 198, -12]];
  const foot = (k) => (k < 4 ? STANCE[k] : SWING[k - 4]);
  const BOB = [1, 0, -2, 0, 1, 0, -2, 0];
  const pose = (k) => {
    const a = (Math.PI * k) / 4;
    const nearW = [100 - 13 * Math.cos(a), 161 - Math.abs(Math.sin(a)) * 2];
    const farW = [100 + 13 * Math.cos(a), 161 - Math.abs(Math.sin(a)) * 2];
    return side({
      bob: BOB[k], face: { mouth: 'smile' },
      legs: [legTo(foot(k)), legTo(foot((k + 4) % 8))],
      arms: { near: { pts: armTo(nearW), hand: [nearW[0] + 1, nearW[1] + 4, 96] }, far: { pts: armTo(farW), hand: [farW[0] + 1, farW[1] + 4, 96] } },
    });
  };
  b += stand(300, 322, 1, frames('walk', [0, 1, 2, 3, 4, 5, 6, 7].map(pose)));
  return scene('idle-trail', 'Bryn walking her red-blazed trail in profile with her daypack, past stones and wildflowers, a deer grazing behind the bushes', b);
}

/** idle-kayak: Bryn paddling her wooden kayak down the stream, a heron fishing on the far bank, a fish that jumps once. */
export function idleKayak() {
  const P = DAY;
  let b = valley(P, { horizon: 188, meadow: 226, pines: [[60, 196, 0.8], [90, 200, 0.6], [560, 190, 0.7]] });
  b += farBird(140, 96, 'phase-3');
  // the far bank with reeds
  b += `<path d="M0 262C120 254 260 256 400 262C500 266 580 260 640 258V280H0Z" fill="${P.meadowShade}"/>`;
  for (const x of [40, 52, 180, 196, 330, 344, 470, 484]) b += `<path d="M${x} 266V238" stroke="#6E8A58" stroke-width="2.4"/><rect x="${x - 2.6}" y="232" width="5.2" height="12" rx="2.6" fill="#7A5A3A"/>`;
  // the heron, fishing
  const heron = (down) => `<g transform="translate(548 262)"><path d="M-2 0V-22M4 0V-22" stroke="#7E8890" stroke-width="2"/><ellipse cx="0" cy="-30" rx="14" ry="10" fill="#C2CAD0"/><path d="M-12 -30l-10 4l10 2Z" fill="#9AA4AC"/>` +
    (down ? `<path d="M8 -34Q20 -30 22 -14" stroke="#C2CAD0" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="23" cy="-10" rx="4.6" ry="3.6" fill="#C2CAD0"/><path d="M24 -7l2 10l2 -10Z" fill="#E0A643"/>`
      : `<path d="M8 -34Q14 -48 10 -58" stroke="#C2CAD0" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="12" cy="-61" rx="5.4" ry="4" fill="#C2CAD0"/><path d="M16 -62l14 2l-14 2Z" fill="#E0A643"/><circle cx="13" cy="-62" r="1.1" fill="#2A1D14"/><path d="M8 -63l-8 -2" stroke="#4A5560" stroke-width="1.6"/>`) + `</g>`;
  b += frames('heron', [heron(false), heron(true)]);
  // the water, its ripples stepping past
  b += `<rect y="272" width="640" height="88" fill="${P.water}"/><rect y="272" width="640" height="6" fill="${P.waterDark}"/>`;
  let rip = '';
  for (let x = 0; x < 960; x += 160) rip += `<path d="M${x + 20} 296h26M${x + 96} 322h34M${x + 40} 346h22M${x + 120} 290h16" stroke="${P.ripple}" stroke-width="2.4" stroke-linecap="round"/>`;
  b += `<g class="anim-drift-water"><g>${rip}</g></g>`;
  // the fish that leaps once a loop
  const fish = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse cx="0" cy="0" rx="9" ry="4" fill="#8A9AA4"/><path d="M-8 0l-6 -5v10Z" fill="#8A9AA4"/><circle cx="5" cy="-1" r="1" fill="#2A1D14"/></g>`;
  b += frames('leap', [fish(470, 288, -40) + `<path d="M460 296q4 -5 8 0" stroke="#FFFFFF" stroke-width="2" fill="none"/>`, fish(486, 276, 0), fish(502, 290, 40) + `<path d="M504 298q4 -5 8 0" stroke="#FFFFFF" stroke-width="2" fill="none"/>`]);
  // Bryn and her paddle: six whole drawings. On her near side the near hand is low on the shaft and the blade goes in
  // ahead of her (catch), pulls back along the hull (pull) and lifts out at her hip (exit); on her far side the near hand
  // is the high one, the shaft steep across her chest with its top blade up above her hat, and the low blade works
  // behind the hull where we can't see it.
  const S = [100, 128];
  const paddle = (c, deg) => {
    const r = (deg * Math.PI) / 180, ux = Math.cos(r), uy = Math.sin(r);
    const p = (t) => [c[0] + ux * t, c[1] + uy * t];
    const [a1, a2] = [p(-96), p(96)];
    const blade = ([x, y]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="14" ry="5.4" transform="rotate(${f(deg)} ${f(x)} ${f(y)})" fill="#B07A45"/>` +
      `<ellipse cx="${f(x + 1)}" cy="${f(y + 1.6)}" rx="10" ry="2.4" transform="rotate(${f(deg)} ${f(x)} ${f(y)})" fill="#8A5A30" opacity=".6"/>`;
    return { shaft: `<path d="M${f(a1[0])} ${f(a1[1])}L${f(a2[0])} ${f(a2[1])}" stroke="#8A6A45" stroke-width="4.4" stroke-linecap="round"/>` + blade(a1), low: blade(a2), tip: a2, hi: p(-14), lo: p(14) };
  };
  // [shaft middle, angle] for catch, pull, exit: the low blade travels back from ahead of her to her hip
  const NEAR = [[[118, 146], 38], [[100, 150], 52], [[80, 136], 40]];
  const FAR = [[[112, 124], 62], [[100, 128], 66], [[88, 122], 56]];
  const toScene = ([x, y]) => [300 + (x - 100), 336 + (y - 207)];
  const arm = (w) => [S, ik(S, w, 18, 18, 1), w];
  const fistAt = ([x, y], deg, dark) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(deg + 90)}) scale(.92)">${handFist(dark ? { skin: BRYN_C.skinShade, skinShade: '#9A6240' } : { skin: BRYN_C.skin, skinShade: BRYN_C.skinShade })}</g>`;
  const strokes = [];
  for (const [sideOf, list] of [['near', NEAR], ['far', FAR]]) {
    list.forEach(([c, deg], i) => {
      const pd = paddle(c, deg);
      const face = { mouth: i === 1 ? 'puff' : 'smile', eyes: { dx: 3, dy: 1 } };
      // near stroke: the near hand holds low and carries the shaft; far stroke: the far hand holds low (behind her), the
      // near hand holds high and carries the shaft
      const arms = sideOf === 'near'
        ? { far: { pts: arm(pd.hi) }, near: { pts: arm(pd.lo), held: pd.shaft + fistAt(pd.hi, deg, false), hand: [pd.lo[0], pd.lo[1], deg + 90] } }
        : { far: { pts: arm(pd.lo), held: fistAt(pd.lo, deg, true) }, near: { pts: arm(pd.hi), held: pd.shaft, hand: [pd.hi[0], pd.hi[1], deg + 90] } };
      strokes.push({ sideOf, body: side({ shadow: false, pack: false, face, arms }), low: pd.low, tip: toScene(pd.tip), i });
    });
  }
  // the far-side blade goes behind the hull, so it is drawn with her, before the hull
  b += stand(300, 336, 1, frames('row', strokes.map((st) => st.body + (st.sideOf === 'far' ? st.low : ''))));
  // the hull, its shadow on the water
  b += `<ellipse cx="310" cy="330" rx="150" ry="6" fill="${SHADOW}" opacity=".2"/>` + `<path d="M150 312C200 304 400 302 470 308C440 330 220 334 168 326Z" fill="#8A5A30"/><path d="M150 312C200 306 400 304 470 308C430 318 230 320 156 316Z" fill="#B07A45"/>` +
    `<ellipse cx="300" cy="312" rx="40" ry="5" fill="#5E3E22"/><path d="M180 316H440" stroke="#C99A62" stroke-width="2"/>`;
  // her near-side blade in front of the hull; then the water, solid, over the hull's lower edge and every blade under the
  // waterline, so nothing seems to pass through the boat
  const splash = ([x, y]) => `<g fill="#FFFFFF"><circle cx="${f(x)}" cy="${f(y)}" r="3"/><circle cx="${f(x + 8)}" cy="${f(y - 6)}" r="2.2"/><circle cx="${f(x - 7)}" cy="${f(y - 5)}" r="2"/></g>`;
  b += frames('row', strokes.map((st) => (st.sideOf === 'near' ? `<g transform="translate(300 336) translate(-100 -207)">${st.low}</g>` : '')));
  b += `<path d="M120 322C200 318 300 317 420 318C440 318 470 320 500 322V360H120Z" fill="${P.water}"/>` +
    `<path d="M148 322C220 318 380 317 476 322M190 340h30M330 350h40M420 336h24" stroke="${P.ripple}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  b += frames('row', strokes.map((st) => (st.i === 0 ? splash([st.tip[0] - 4, st.sideOf === 'near' ? 322 : 306]) : '')));
  return scene('idle-kayak', 'Bryn paddling her wooden kayak down the stream in profile, a heron fishing on the far bank and a fish that jumps once', b);
}

/** framing: at the signpost, writing the question in her notebook. */
export function framing() {
  const P = DAY;
  let b = valley(P);
  b += trailBand(326, 360, P) + blazes('M0 344H640');
  b += signpost(430, 338, { h: 270, card: 'blank', boards: [[338 - 270 + 14, -1, '#E9DEC4', '#CDBF9E'], [338 - 270 + 40, 1, '#E9DEC4', '#CDBF9E']] });
  const pencil = `<path d="M0 -14L0 14" stroke="${RED}" stroke-width="3.4" stroke-linecap="round"/><path d="M0 -14L0 -8" stroke="#E0A643" stroke-width="3.4" stroke-linecap="round"/>`;
  const write = (px, py) => figure(BRYN, {
    tilt: -3, face: { eyes: { dx: 1, dy: 4.5, lid: 0.3 }, brows: 'focus', mouth: 'focus' },
    arms: [
      { pts: [SL, [64, 152], [78, 152]], hand: 'gripBack', at: [81, 150, 6, 1] },
      { pts: [SR, [136, 150], [px + 3, py + 5]], held: at(px, py, 28, 1, pencil), hand: 'fist', at: [px, py, 28, 1] },
    ],
    overTorso: at(100, 150, 6, 1.65, notebookBack()),
  });
  b += stand(250, 340, 1, frames('write', [write(110, 122), write(116, 127), write(104, 128)]));
  b += swayTufts([[90, 340, 1.1], [520, 342, 1], [610, 336, 0.9]]);
  return scene('framing', 'Bryn at the blank signpost at the fork, writing your question in her notebook', b);
}

/** brainstorm: kneeling at a flat rock, chalking routes on a map. */
export function brainstorm() {
  const P = DAY;
  let b = valley(P);
  const base = 306;
  // Bryn behind the rock: her body first, the rock and the map over her lap, then her arms reaching onto the map
  const look = { eyes: { dy: 5, lid: 0.32 }, brows: 'focus', mouth: 'focus' };
  b += stand(300, base, 1, figure(BRYN, { legs: 'none', shadow: false, part: 'body', face: look, tilt: 2 }));
  b += `<ellipse cx="300" cy="350" rx="190" ry="10" fill="${SHADOW}" opacity=".2"/>` +
    `<path d="M110 350C104 318 120 290 160 282H440C480 290 496 318 490 350Z" fill="#B8B3A5"/><path d="M420 282C460 290 494 314 490 350H440C450 326 440 298 420 282Z" fill="#A29D8E"/>` +
    `<path d="M150 284C180 272 420 270 450 284C420 292 180 294 150 284Z" fill="#CAC5B8"/>`;
  b += `<path d="M196 266L408 262L428 296L178 300Z" fill="#B9AE90" transform="translate(1.5 2)"/><path d="M196 266L408 262L428 296L178 300Z" fill="#F1E8CF"/>` +
    `<path d="M300 264L302 298M188 283L418 279" stroke="#D6CAA8" stroke-width="1.6"/>` +
    `<path d="M214 286C250 276 280 290 320 278C350 270 380 276 398 270" fill="none" stroke="${RED}" stroke-width="2.6" stroke-dasharray="6 4" stroke-linecap="round"/>` +
    `<path d="M214 286C240 292 290 296 330 290C360 286 390 290 412 286" fill="none" stroke="${ROLE.expansionist.base}" stroke-width="2.4" stroke-dasharray="6 4" stroke-linecap="round"/>` +
    `<path d="M214 286C230 272 250 268 280 270" fill="none" stroke="${ROLE['first-principles'].shade}" stroke-width="2.4" stroke-dasharray="6 4" stroke-linecap="round"/>` +
    `<circle cx="214" cy="286" r="4" fill="${RED}"/><path d="M394 266l8 8M402 266l-8 8" stroke="${RED}" stroke-width="2.4" stroke-linecap="round"/>`;
  const chalk = `<rect x="-2.4" y="-14" width="4.8" height="12" rx="2" fill="#FBF8EF"/>`;
  const sketch = (hx, hy) => figure(BRYN, {
    legs: 'none', part: 'arms',
    arms: [
      { pts: [SL, [62, 160], [74, 186]], hand: 'open', at: [76, 192, 168, 1] },
      { pts: [SR, [140, 162], [hx + 2, hy - 6]], held: at(hx, hy, 160, 1, chalk), hand: 'fist', at: [hx, hy, -20, 0.95] },
    ],
  });
  b += stand(300, base, 1, frames('sketch', [sketch(112, 180), sketch(124, 182), sketch(134, 178)]));
  b += swayTufts([[60, 344, 1], [560, 340, 1.1], [610, 350, 0.9]]);
  return scene('brainstorm', 'Bryn kneeling at a flat rock, chalking three routes across a map spread on it', b);
}

/* ---------------------------------------------------------------- the council scenes */

const ROADS = [
  { to: [-20, 262], who: 'contrarian' },
  { to: [150, 236], who: 'first-principles' },
  { to: [322, 226], who: null },
  { to: [430, 228], who: 'expansionist' },
  { to: [660, 250], who: 'executor' },
];

function road(from, to, w0, w1, P, color) {
  const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
  const pts = [[from[0] + nx * w0, from[1] + ny * w0], [to[0] + nx * w1, to[1] + ny * w1], [to[0] - nx * w1, to[1] - ny * w1], [from[0] - nx * w0, from[1] - ny * w0]];
  return `<path d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}Z" fill="${P.trail}"/>` +
    (color ? `<path d="M${f(from[0])} ${f(from[1])}L${f(to[0])} ${f(to[1])}" stroke="${color}" stroke-width="2.6" stroke-dasharray="9 8" stroke-linecap="round"/>` : '');
}

/** A ranger in their council pose. */
function rangerPose(key, faceSet = true) {
  const who = RANGERS[key];
  const radio = { pts: [SL, [64, 150], [76, 146]], held: at(78, 136, 0, 1, walkie()), hand: 'fist', at: [78, 143, 0, 1] };
  const steady = { pts: [SL, [68, 152], [86, 154]], hand: 'fist', at: [89.5, 152, 0, 0.9] };
  const faces = (o) => (faceSet ? calmFaces(who, o) : faceOf(who, o));
  if (key === 'contrarian') return figure(who, { tilt: -3, faceFrames: faces({ eyes: { dx: 3 }, brows: 'doubt', mouth: 'flat' }), arms: [radio, { pts: [SR, [146, 141], [164, 130]], hand: 'point', at: [170, 126, 62, 1] }] });
  if (key === 'first-principles') {
    return figure(who, {
      legs: 'kneel', tilt: 4, faceFrames: faces({ eyes: { dx: 2, dy: 5 }, brows: 'focus', mouth: 'focus' }),
      arms: [{ pts: [SL, [70, 152], [82, 166]], hand: 'open', at: [84, 172, 160, 1] }, { pts: [SR, [140, 146], [128, 160]], held: at(126, 158, -60, 1, hammer()), hand: 'fist', at: [126, 158, -60, 1] }],
    });
  }
  if (key === 'expansionist') {
    const G = (x, y, mir) => `<g transform="translate(${x} ${y})${mir ? ' scale(-1 1)' : ''}">${gripBack(who.C)}</g>`;
    return figure(who, { faceFrames: faces({ mouth: 'grin', brows: 'up' }), arms: [{ pts: [SL, [58, 140], [42, 146]] }, { pts: [SR, [142, 140], [158, 146]] }], front: at(32, 148, 0, 1, mapBack(136, 46)) + G(36, 146, false) + G(164, 146, true) });
  }
  if (key === 'outsider') return figure(who, { tilt: 3, faceFrames: faces({ mouth: 'grin', brows: 'up' }), arms: [steady, { pts: [SR, [151, 137], [164, 117]], hand: 'open', at: [168.5, 107.5, 18, 1.12] }] });
  return figure(who, { legs: 'stride', tilt: -2, faceFrames: faces({ eyes: { dx: 3 }, mouth: 'smile' }), arms: [{ pts: [SL, [69, 152], [83, 147]], hand: 'fist', at: [86, 144, 0, 1] }, { pts: [SR, [131, 152], [117, 147]], hand: 'fist', at: [114, 144, 0, 1] }] });
}

const brynWithPole = (o = {}) => figure(BRYN, {
  tilt: o.tilt || 2, faceFrames: o.faceFrames, face: o.face,
  arms: [
    { pts: [SL, [64, 146], [58, 160]], held: pole(57, 98, 205, 163), hand: 'fist', at: [57.5, 163, 0, 1] },
    o.arm || { pts: [SR, [146, 140], [156, 120]], hand: 'open', at: [159, 111, 14, 1.05] },
  ],
});

/** council: the five rangers out on five roads from the fork, each road blazed in its ranger's colour. */
export function council() {
  const P = DAY;
  let b = valley(P, { pines: [[40, 214, 0.7], [250, 222, 0.6], [600, 214, 0.8]] });
  const fork = [322, 340];
  for (const r of ROADS) b += road(fork, r.to, 30, 6, P, r.who ? ROLE[r.who].base : RED);
  // the Outsider stands off the trail, on the grass, waving back
  b += `<g class="phase-4">${stand(600, 248, 0.42, rangerPose('outsider'))}</g>`;
  b += `<g class="phase-3">${stand(418, 258, 0.46, rangerPose('expansionist'))}</g>`;
  // bedrock for the First Principles Thinker
  b += `<path d="M150 268C150 252 176 244 200 246C224 248 238 258 236 270Z" fill="#A29D8E"/><path d="M160 262C170 252 196 250 214 252" stroke="#8A8577" stroke-width="2" fill="none"/>`;
  b += `<g class="phase-2">${stand(196, 270, 0.48, rangerPose('first-principles'))}</g>`;
  b += `<g class="phase-1">${stand(96, 312, 0.62, rangerPose('contrarian'))}</g>`;
  b += `<g class="phase-5">${stand(522, 322, 0.62, rangerPose('executor'))}</g>`;
  b += stand(304, 352, 0.86, brynWithPole({ faceFrames: calmFaces(BRYN, { mouth: 'smile' }) }));
  return scene('council', 'Five senior trail rangers set out on five roads from the fork, each road blazed in its own colour, while Bryn stands at the fork with her pole and watches them go', b);
}

/** review: the five back at the fork in the same grey-blue, each holding up a sheet that hides whose it is. */
export function review() {
  const P = DAY;
  let b = valley(P);
  b += trailBand(300, 360, P) + blazes('M0 334H640', ANON.shade);
  b += signpost(628, 296, { h: 210, boards: [[296 - 210 + 14, -1, '#E9DEC4', '#CDBF9E']] });
  const keys = ['contrarian', 'first-principles', 'expansionist', 'outsider', 'executor'];
  keys.forEach((k, i) => {
    const who = anonymous(RANGERS[k]);
    const G = (x, y, mir) => `<g transform="translate(${x} ${y})${mir ? ' scale(-1 1)' : ''}">${gripBack(who.C)}</g>`;
    const fig = figure(who, {
      faceFrames: calmFaces(who, { eyes: { dy: 3 } }),
      arms: [{ pts: [SL, [64, 148], [76, 124]] }, { pts: [SR, [136, 148], [124, 124]] }],
      front: at(100, 118, 0, 1, sheetBack(50, 44)) + G(77, 120, false) + G(123, 120, true),
    });
    b += `<g class="phase-${i + 1}">${stand(96 + i * 104, 336, 0.72, fig)}</g>`;
  });
  return scene('review', 'The five senior trail rangers back at the fork, all in the same grey-blue, each holding up a sheet of notes so you cannot tell whose is whose', b);
}

/** verdict: round the fire at dusk, the five rangers on a log, Bryn giving the call toward the signpost's red board. */
export function verdict() {
  const P = DUSK;
  let b = valley(P, { dusk: true, clouds: [[160, 70, 0.9], [380, 56, 0.7]], pines: [[40, 214, 0.8], [70, 218, 0.6], [440, 212, 0.7]] });
  b += signpost(606, 330, { h: 240, boards: [[330 - 240 + 14, -1, '#B8AE96', '#8E846E'], [330 - 240 + 40, 1, RED, '#9E3221']] });
  // the glow of the fire on the ground: two flat rings, swapped
  b += frames('glow', [`<ellipse cx="276" cy="334" rx="170" ry="26" fill="#D99A6A" opacity=".28"/>`, `<ellipse cx="276" cy="334" rx="160" ry="24" fill="#D99A6A" opacity=".22"/>`]);
  b += `<rect x="40" y="290" width="410" height="20" rx="10" fill="#5A4030"/><rect x="40" y="290" width="410" height="8" rx="4" fill="#6E5038"/>`;
  const keys = ['contrarian', 'first-principles', 'expansionist', 'outsider', 'executor'];
  const toward = [6, 5, 0, -5, -6];
  keys.forEach((k, i) => {
    const who = RANGERS[k];
    const x = 76 + i * 84;
    const rest = { pts: [SL, [72, 160], [84, 182]], hand: 'fist', at: [86, 185, 96, 0.92] };
    const rest2 = { pts: [SR, [128, 160], [116, 182]], hand: 'fist', at: [114, 185, 84, 0.92] };
    const pose = (tilt, face) => figure(who, { legs: 'sit', shadow: false, tilt, face, arms: [rest, rest2] });
    b += `<g class="phase-${i + 1}">${stand(x, 310, 0.56, frames('lean', [pose(0, { mouth: 'smile', eyes: { dy: 4 } }), pose(toward[i], { mouth: 'grin', eyes: { dx: -toward[i] / 2, dy: 4 } }), pose(0, { mouth: 'smile', shut: true })]))}</g>`;
  });
  // the fire
  b += `<ellipse cx="276" cy="340" rx="40" ry="7" fill="${SHADOW}" opacity=".3"/>` +
    `<g fill="#8A8577">${[[-34, 0], [-20, 6], [0, 8], [20, 6], [34, 0]].map(([dx, dy]) => `<ellipse cx="${276 + dx}" cy="${336 + dy}" rx="9" ry="6"/>`).join('')}</g>` +
    `<path d="M246 336L306 322M246 322L306 336" stroke="#5A4030" stroke-width="8" stroke-linecap="round"/>`;
  const flame = (h, lean) => `<path d="M256 330C252 ${330 - h * 0.5} ${270 + lean} ${330 - h * 0.7} ${276 + lean} ${330 - h}C${280 + lean} ${330 - h * 0.6} 300 ${330 - h * 0.5} 296 330Z" fill="#E0A643"/>` +
    `<path d="M264 330C262 ${330 - h * 0.35} ${274 + lean} ${330 - h * 0.45} ${276 + lean / 2} ${330 - h * 0.65}C${280} ${330 - h * 0.4} 290 ${330 - h * 0.3} 288 330Z" fill="#F2D27A"/>` +
    `<path d="M250 330C252 ${330 - h * 0.3} 258 ${330 - h * 0.45} 262 ${330 - h * 0.5}C264 ${330 - h * 0.3} 266 330 266 330Z" fill="#D9783E"/>`;
  b += frames('flame', [flame(44, 0), flame(50, -4), flame(40, 4)]);
  b += frames('spark', [`<circle cx="270" cy="270" r="2" fill="#F2D27A"/>`, `<circle cx="284" cy="254" r="1.8" fill="#F2D27A"/>`, `<circle cx="276" cy="238" r="1.6" fill="#F2D27A"/>`]);
  b += frames('smoke', [`<path d="M276 270Q268 252 278 236Q288 220 278 204" fill="none" stroke="#7A7E92" stroke-width="5" stroke-linecap="round" opacity=".5"/>`,
    `<path d="M276 270Q286 252 276 236Q266 220 276 204" fill="none" stroke="#7A7E92" stroke-width="5" stroke-linecap="round" opacity=".5"/>`]);
  // Bryn gives the call
  const talk = brynWithPole({ face: { mouth: 'talk', eyes: { dx: -3, dy: 2 } }, tilt: -2, arm: { pts: [SR, [140, 152], [124, 146]], hand: 'open', at: [119, 142, -70, 1] } });
  const call = brynWithPole({ face: { mouth: 'smile', eyes: { dx: 3, dy: -2 } }, tilt: 3, arm: { pts: [SR, [148, 130], [160, 106]], hand: 'point', at: [163, 98, 30, 1] } });
  b += stand(520, 344, 0.8, frames('call', [talk, call]));
  return scene('verdict', 'Round the campfire at dusk, five senior trail rangers lean in on a log while Bryn gives the call and points to the red board on the signpost', b);
}

/** waiting: leaning on her pole beside the finished signpost, its red board up the trail. */
export function waiting() {
  const P = DAY;
  let b = valley(P);
  b += `<path d="M640 230C560 236 500 250 470 270C440 290 420 320 400 360H470C480 330 500 300 530 282C560 266 600 254 640 250Z" fill="${P.trail}"/>` + blazes('M640 240C560 246 500 264 470 290C450 310 440 330 436 360');
  b += signpost(420, 340, { h: 270, card: 'written' });
  const lean = figure(BRYN, {
    tilt: -4, faceFrames: calmFaces(BRYN, { mouth: 'smile' }),
    arms: [
      { pts: [SL, [62, 140], [60, 146]], held: pole(60, 98, 205, 149), hand: 'fist', at: [60, 149, 0, 1] },
      { pts: [SR, [140, 156], [128, 148]], held: at(120, 142, 0, 1, tinCup()), hand: 'fist', at: [128, 146, 0, 0.92] },
    ],
  });
  b += stand(250, 340, 1, lean);
  b += swayTufts([[90, 346, 1.1], [330, 350, 0.9], [600, 344, 1]]);
  return scene('waiting', 'Bryn leaning on her walking pole beside the finished signpost, its red board pointing up the trail she would take', b);
}

/** premortem: on the hilltop, a hand shading her eyes, looking down the trail at a washed-out bridge. */
export function premortem() {
  const P = DAY;
  let b = valley(P, { horizon: 200, meadow: 236, pines: [[560, 204, 0.6], [600, 206, 0.7]] });
  // the river and the washed-out bridge, far down to the right
  b += `<path d="M380 360C400 320 440 290 470 270C500 252 560 244 640 242V266C580 266 520 274 494 290C466 308 440 330 430 360Z" fill="${P.water}"/>`;
  b += `<rect x="440" y="282" width="34" height="5" rx="2" fill="#8A6A45" transform="rotate(-8 457 284)"/><rect x="500" y="270" width="30" height="5" rx="2" fill="#8A6A45" transform="rotate(-6 515 272)"/>` +
    `<path d="M474 284L482 300M500 272L496 290" stroke="#6B5236" stroke-width="3" stroke-linecap="round"/><path d="M440 290V302M530 276V288" stroke="#6B5236" stroke-width="3"/>`;
  const sign = (fill) => `<g transform="translate(560 300)"><rect x="-1.6" y="0" width="3.2" height="22" fill="#6B5236"/><path d="M0 -16L14 6H-14Z" fill="${fill}"/><rect x="-1.4" y="-8" width="2.8" height="8" rx="1" fill="#3E2E1E"/><circle cx="0" cy="2.4" r="1.6" fill="#3E2E1E"/></g>`;
  b += frames('warn', [sign('#E0A643'), sign('#F2D27A')]);
  // the hill she stands on
  b += `<path d="M0 270C60 246 160 236 230 244C300 252 360 300 390 360H0Z" fill="${P.meadow}"/><path d="M230 244C300 252 360 300 390 360H330C320 320 290 280 230 244Z" fill="${P.meadowShade}"/>`;
  b += blazes('M210 250C260 262 310 296 340 330C350 344 356 352 360 360');
  const scan = (eyes, tilt) => figure(BRYN, {
    tilt, face: { eyes, brows: 'focus', mouth: 'flat' },
    arms: [
      { pts: [SL, [64, 146], [58, 160]], held: pole(57, 98, 205, 163), hand: 'fist', at: [57.5, 163, 0, 1] },
      { pts: [SR, [150, 120], [132, 72]], hand: 'open', at: [122, 64, -96, 1.05] },
    ],
  });
  b += stand(170, 262, 0.92, frames('scan', [scan({ dx: 4, dy: 1, lid: 0.3 }, 3), scan({ dx: 4, dy: 3.5, lid: 0.34 }, 6)]));
  b += swayTufts([[40, 290, 1], [300, 300, 0.9]]);
  return scene('premortem', 'Bryn on the hilltop with a hand shading her eyes, looking far down the trail at a washed-out bridge and a warning sign by the river', b);
}

/** filing: kneeling on the trail, laying a new stone in the line, a painted trail marker beside it. */
export function filing() {
  const P = DAY;
  let b = valley(P);
  b += trailBand(300, 360, P) + blazes('M0 336H640');
  b += stonePath([[60, 330, 0.9], [130, 334, 0.95], [200, 330, 0.9, true], [420, 334, 0.95], [490, 330, 0.9]]);
  b += marker(578, 326, 1.1);
  const stoneIn = (x, y) => at(x, y, 0, 1, stone(19, 11));
  const body = (face) => figure(BRYN, { legs: 'kneel', tilt: 3, face, part: 'body' });
  const arms = (list) => figure(BRYN, { legs: 'kneel', part: 'arms', arms: list });
  // a frame: her body, then the stone, then her arms, so the fingers close over the stone
  const lay = [
    body({ eyes: { dy: 5 }, mouth: 'smile' }) + at(0, 16, 0, 1, stoneIn(100, 160)) +
      arms([{ pts: [SL, [66, 152], [84, 160]], hand: 'fist', at: [86, 160, -90, 0.9] }, { pts: [SR, [134, 152], [116, 160]], hand: 'fist', at: [114, 160, 90, 0.9] }]),
    body({ eyes: { dy: 6, lid: 0.3 }, mouth: 'focus' }) + at(0, 16, 0, 1, stoneIn(100, 184)) +
      arms([{ pts: [SL, [68, 160], [85, 184]], hand: 'fist', at: [86, 184, -90, 0.9] }, { pts: [SR, [132, 160], [115, 184]], hand: 'fist', at: [114, 184, 90, 0.9] }]),
    body({ eyes: { dy: 5 }, mouth: 'grin' }) + stoneIn(100, 214) +
      arms([{ pts: [SL, [70, 156], [80, 176]], hand: 'fist', at: [81, 179, 96, 0.92] }, { pts: [SR, [130, 156], [120, 176]], hand: 'fist', at: [119, 179, 84, 0.92] }]),
  ];
  b += stand(320, 344, 1, frames('lay', lay));
  return scene('filing', 'Bryn kneeling on the trail, laying a new stone in the line of stones, a painted trail marker on a rock beside it', b);
}

/** consulting: standing at a cairn of old stones, one hand on it, the top stone held up by her face to read its mark. */
export function consulting() {
  const P = DAY;
  let b = valley(P);
  b += trailBand(300, 360, P) + blazes('M0 336H640');
  b += stonePath([[70, 330, 0.9, true], [150, 334, 0.95], [520, 330, 0.9], [590, 334, 0.95, true]]);
  // the cairn at her side, its top stone gone (it is in her hand)
  b += `<ellipse cx="364" cy="340" rx="44" ry="6" fill="${SHADOW}" opacity=".2"/>` +
    at(364, 326, 0, 1, stone(38, 14, '#BDB8AA', '#A29D8E')) + at(360, 306, 0, 1, stone(28, 11)) + at(365, 289, 0, 1, stone(19, 9, '#BDB8AA', '#A29D8E'));
  const old = stone(13, 8) + `<rect x="-5" y="-4" width="10" height="6" rx="1.2" fill="#FBF8EF"/><rect x="-5" y="-2.4" width="10" height="2.4" fill="${RED}"/>`;
  const read = (r, eyes, brows, tilt) => figure(BRYN, {
    tilt, face: { eyes, brows, mouth: 'focus' },
    arms: [
      { pts: [SL, [60, 142], [64, 116]], held: at(64, 104, r, 1, old), hand: 'fist', at: [65, 113, r, 0.92] },
      { pts: [SR, [140, 144], [148, 150]], hand: 'open', at: [151, 152, 100, 1] },
    ],
  });
  b += stand(300, 344, 1, frames('check', [read(0, { dx: -5, dy: -1, lid: 0.2 }, 'focus', -4), read(-18, { dx: -6, dy: 0, lid: 0.16 }, 'up', -7)]));
  return scene('consulting', 'Bryn standing at a cairn of old stones on the trail, one hand on it, holding its top stone up by her face to read the painted mark on it before you decide again', b);
}

export const SCENES = {
  idle, 'idle-trail': idleTrail, 'idle-kayak': idleKayak, framing, brainstorm, council, review, verdict, waiting, premortem, filing, consulting,
};

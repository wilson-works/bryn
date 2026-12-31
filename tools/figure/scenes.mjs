/**
 * tools/figure/scenes.mjs: Bryn's twelve scenes. One room (lookout.mjs), one table, and the people (people.mjs) behind
 * it. What changes from stage to stage is what lies on the table, who stands at it, and the hour in the window: day for
 * the plain work, a storm for "say it failed", dusk and the lamp when the call is given.
 *
 * Scene contract (tests/vignettes.test.js): viewBox 0 0 640 360, a <title>, no style, script, use, image, href or text.
 * Motion is by class only (dashboard/public/app.css, generated from css.js): a pose is a whole drawing in a group
 * anim-<set>-<frame>; the first frame is the still and every later frame starts at opacity 0; a group that carries an
 * anim class never carries a transform.
 */
import { BRYN, RANGERS, SL, SR, body, face, reach } from './people.mjs';
import { O, RED, RED_D, compass, cup, held as riverStone, hour, jar, lantern, map, mug, pebble, room, steam, table } from './lookout.mjs';
import { at, f } from './rig.mjs';

const ln = (d, c, w = 1, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${extra}/>`;
const op = (d, fill, w = 1.6) => `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>`;
const mv = (x, y, inner, s = 1) => `<g transform="translate(${x} ${y})${s !== 1 ? ` scale(${s})` : ''}">${inner}</g>`;

const fr = (set, k, inner, extra = '') => `<g class="anim-${set}-${k}${extra ? ' ' + extra : ''}"${k !== 'a' ? ' opacity="0"' : ''}>${inner}</g>`;
const frames = (set, list, extra = '') => list.map((inner, i) => fr(set, 'abcdefgh'[i], inner, extra)).join('');

function scene(name, title, inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" id="${name}" role="img">\n<title>${title}</title>\n${inner}\n</svg>\n`;
}

/** A face at rest, warmer for a moment, a blink: small drawings swapped over a still body. */
const life = (w, o = {}, phase = '', second = {}) => frames('calm', [face(w, o), face(w, { ...o, ...second }), face(w, { ...o, shut: true })], phase);

/** Someone at the table: cx is their middle, foot the y where the table's back edge cuts them. */
function person(w, cx, s, o = {}) {
  const wrap = (inner) => `<g transform="translate(${f(cx - 100 * s)} ${f((o.foot ?? 232) - 167 * s)}) scale(${s})">${inner}</g>`;
  return { back: wrap(body(w, o)), front: o.hands ? wrap(o.hands) : '' };
}
const S0 = 1.04, CX = 306, B = BRYN;

/** The parts of a scene, back to front. */
const stage = (when, people, on, o = {}) =>
  room(when, o) + people.map((q) => q.back).join('') + table(on) + people.map((q) => q.front).join('') + (o.front || '') + hour(when, o.lamps);

/* ------------------------------------------------------------------ hands with something in them (in the body's box) */

const leftOnMap = (w = B) => reach(w, [SL, [54, 160], [72, 180]], { at: [80, 181, 96] });
const rightOnTable = () => reach(B, [SR, [150, 158], [134, 180]], { at: [126, 182, -96], mirror: true });
const withMug = () => reach(B, [SR, [150, 158], [136, 172]], { hand: 'hold', mirror: true, at: [129, 167, 0], held: at(122, 178, 0, 1.1, mug()) });
const withMugLeft = () => reach(B, [SL, [50, 158], [66, 172]], { hand: 'hold', at: [73, 168, 0], held: at(80, 178, 0, 1.1, `<g transform="scale(-1 1)">${mug()}</g>`) });
const pencil = (c) => `<path d="M-1 -20L1 14" stroke="${O}" stroke-width="6.4" stroke-linecap="round"/><path d="M-1 -20L.8 10" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/><path d="M-.6 9H2.4L1.2 16Z" fill="#F1DDB4" stroke="${O}" stroke-width="1"/>`;
const drawing = (dx, dy, c, w = B) => reach(w, [SR, [152 + dx * 0.3, 157], [136 + dx, 173 + dy]], { hand: 'hold', mirror: true, at: [129 + dx, 172 + dy, -8], held: at(126 + dx, 176 + dy, 26, 1, pencil(c)) });

/* ------------------------------------------------------------------ things on the table */

const shadow = (d, a = 0.25) => `<path d="${d}" fill="${O}" opacity="${a}" transform="translate(2 3)"/>`;
/** A pad with her writing on it; lines: how many are written. */
const pad = (x, y, lines) => mv(x, y, shadow('M-46 -14H46L54 14H-54Z') + op('M-46 -14H46L54 14H-54Z', '#FBF6EA', 1.7) + op('M-46 -14H46L47.2 -10H-47.2Z', '#4E7E8C', 1.3) +
  ['M-36 -4H30', 'M-38 2.5H12', 'M-40 8.5H-2'].slice(0, lines).map((d) => ln(d, '#7A6A52', 2)).join(''));
const sheet = (x, y, c, k = 1) => mv(x, y, shadow('M-17 -8H17L20 8H-20Z', 0.22) + op('M-17 -8H17L20 8H-20Z', '#FBF6EA', 1.4) + ln('M-12 -3H9M-13 1.5H3', '#A3957C', 1.6) + (c ? ln('M-13 5H-4', c, 2.6) : ''), k);
const chalks = (x, y) => mv(x, y, [['#4E7E8C', 0], ['#D9992F', 7], ['#5F7F4A', 14]].map(([c, d]) => ln(`M${d} ${d * 0.5}l13 3`, O, 6) + ln(`M${d} ${d * 0.5}l13 3`, c, 3.6)).join(''));
const paint = (x, y) => mv(x, y, `<ellipse cx="1" cy="1" rx="15" ry="4" fill="${O}" opacity=".3"/>` + op('M-13 -20H13L12 -1Q12 1 10 1H-10Q-12 1 -12 -1Z', '#B9C0C4', 1.7) + `<path d="M5 -19H12.2L11.2 -1Q11 .2 9.5 .2H4Z" fill="#8E979C"/><ellipse cy="-20" rx="13" ry="3.8" fill="#D9DEE0" stroke="${O}" stroke-width="1.5"/><ellipse cy="-19.6" rx="10" ry="2.5" fill="${RED}"/><path d="M-12.4 -17c1 6 3 7 4 3c1 -3 2 6 4 2c1 -2 1 -4 1 -6Z" fill="${RED}"/>`);
/** The little signpost she stands on the table when it is his turn. */
const sign = (x, y) => mv(x, y, `<ellipse cx="1" cy="1" rx="16" ry="4.5" fill="${O}" opacity=".3"/><ellipse rx="14" ry="5" fill="#8F6239" stroke="${O}" stroke-width="1.6"/>` + op('M-2.6 -58H2.6V-1H-2.6Z', '#A9774A', 1.5) + op('M-22 -42H4V-29H-22L-29 -35.5Z', '#E9DEC4', 1.6) + op('M-4 -57H26L34 -50L26 -43H-4Z', RED, 1.7) + `<path d="M-3 -44.5H25.5L31.5 -49.5L26 -43.8H-3Z" fill="${RED_D}"/>` + ln('M3 -50H21', '#F6E3D8', 2.2));
const logbook = (x, y) => mv(x, y, shadow('M-50 -12H50L58 16H-58Z') + op('M-52 -13H52L60 15H-60Z', '#7E2626', 1.7) + op('M0 -12C-14 -17 -34 -16 -48 -13L-55 11C-38 8 -16 8 0 13Z', '#FBF6EA', 1.4) + op('M0 -12C14 -17 34 -16 48 -13L55 11C38 8 16 8 0 13Z', '#F3EAD6', 1.4) +
  ln('M-40 -8C-28 -10 -16 -10 -8 -8M-42 -2C-30 -4 -17 -4 -8 -2M-45 4C-32 2 -18 2 -8 4M8 -8C16 -10 28 -10 38 -8M8 -2C16 -4 26 -4 34 -2', '#A3957C', 1.6) + ln('M30 -14C30 0 34 8 34 20', RED, 3));

/** The bluebird that comes for crumbs: standing, then its head down. */
function bluebird(x, y, down) {
  const hd = down ? [15, -3] : [11, -16];
  return mv(x, y, ln('M-1 0V7M5 0V7', O, 1.6) + op('M-14 -6L-32 -1L-30 4L-12 3Z', '#3F78A8', 1.4) + op('M-16 -4C-16 -15 0 -20 10 -14C17 -10 15 1 4 2C-6 3 -14 2 -16 -4Z', '#5C9BCB', 1.5) + `<path d="M4 1.2C13 1 16 -7 11 -12C8 -6 2 -3 -4 -1.5C-2 1 1 1.6 4 1.2Z" fill="#E59A5E"/>` + op('M-14 -6C-10 -14 0 -14 5 -10C2 -3 -6 0 -14 -6Z', '#3F78A8', 1.2) +
    `<circle cx="${hd[0]}" cy="${hd[1]}" r="8" fill="#5C9BCB" stroke="${O}" stroke-width="1.5"/>` + (down ? op('M19 1L22 9L14.5 4Z', '#D9A441', 1.1) + `<circle cx="18" cy="-4" r="1.7" fill="#16222A"/>` : op('M18.5 -18L26.5 -15L18.5 -12.5Z', '#D9A441', 1.1) + `<circle cx="14" cy="-17.5" r="1.9" fill="#16222A"/><circle cx="13.4" cy="-18.2" r=".7" fill="#FFFFFF"/>`));
}

/* ------------------------------------------------------------------ Bryn alone, nothing on the table */

/** idle: her map and her tea. */
export function idle() {
  const who = person(B, CX, S0, { tilt: -2, faces: life(B, { mouth: 'smile' }, '', { mouth: 'warm', brows: 'up' }), hands: leftOnMap() + withMug() });
  return scene('idle', 'Bryn at the map table in her mountain lookout with a tin cup of tea, the stove lit and the peaks clear in the window',
    stage('day', [who], map() + jar(166, 256) + compass(476, 254), { front: steam(304, 216) }));
}

/** idle-map: she is drawing a road for the pleasure of it. */
export function idleMap() {
  const eyes = { dx: 1.5, dy: 4 };
  const who = person(B, CX, S0, { tilt: 3, faces: life(B, { mouth: 'smile', eyes }, '', { eyes: { dx: 3, dy: 4 } }), hands: leftOnMap() + frames('write', [drawing(0, 0, RED), drawing(7, -2, RED), drawing(12, 1, RED)]) });
  return scene('idle-map', 'Bryn drawing a new red road on her map with a pencil, her tea beside her and the stove lit',
    stage('day', [who], map({ roads: [['M218 262C236 254 250 260 268 252C288 243 300 250 322 246', RED]], pins: [[218, 261, '#4E7E8C']] }) + jar(166, 256) + cup(478, 258), { front: steam(478, 236) }));
}

/** idle-bird: the bluebird has come for crumbs. */
export function idleBird() {
  const eyes = { dx: 3.4, dy: 3 };
  const who = person(B, 286, S0, { tilt: 5, faces: life(B, { mouth: 'smile', eyes }, '', { mouth: 'warm', brows: 'up' }), hands: leftOnMap() + rightOnTable() });
  const crumbs = `<g fill="#C99A66" stroke="${O}" stroke-width=".7"><circle cx="438" cy="257" r="1.9"/><circle cx="447" cy="260" r="1.5"/><circle cx="454" cy="256" r="1.7"/><circle cx="431" cy="261" r="1.4"/></g>`;
  return scene('idle-bird', 'Bryn watching a bluebird eat crumbs on her map table, the peaks clear in the window',
    stage('day', [who], map() + jar(166, 256) + cup(492, 262) + crumbs, { front: frames('peck', [bluebird(416, 250), bluebird(416, 250, true)]) + steam(492, 240) }));
}

/* ------------------------------------------------------------------ the stages */

const ROAD = { contrarian: '#6B5B95', 'first-principles': '#D9992F', expansionist: '#4F8FB8', outsider: '#B2986A', executor: '#5F7F4A' };
const PENS = '#D9A441';

/** framing: the question is written down in one line. */
export function framing() {
  const eyes = { dx: 1, dy: 4.4 };
  const who = person(B, CX, S0, { tilt: 3, faces: life(B, { mouth: 'smile', brows: 'focus', eyes }, '', { mouth: 'flat', eyes }), hands: leftOnMap() + frames('write', [drawing(-8, 4, PENS), drawing(0, 4, PENS), drawing(6, 5, PENS)]) });
  return scene('framing', 'Bryn writing the question down on a pad at her map table, a pencil in her hand',
    stage('day', [who], pad(300, 254, 2) + jar(166, 256) + compass(476, 254) + pebble(422, 262, 26, 12)));
}

/** brainstorm: every road she can think of, odd ones included. */
export function brainstorm() {
  const eyes = { dx: 2.6, dy: 3.6 };
  const roads = [['M218 262C240 250 262 252 292 246C330 240 352 246 392 240', RED], ['M218 262C246 262 270 264 300 258C334 252 372 258 420 252', '#4E7E8C'], ['M218 262C226 250 236 246 254 243C276 239 296 241 316 239', '#D9992F'], ['M300 258C316 262 334 264 372 263', '#5F7F4A'], ['M292 246C312 250 330 252 352 248', '#6B5B95']];
  const pins = [[218, 261, '#4E7E8C'], [394, 240, RED], [420, 252, '#4E7E8C'], [373, 263, '#5F7F4A']];
  const who = person(B, CX, S0, { tilt: 3, faces: life(B, { mouth: 'warm', brows: 'up', eyes }, '', { mouth: 'smile', eyes: { dx: -2.6, dy: 3.6 } }), hands: leftOnMap() + frames('write', [drawing(6, -1, '#4E7E8C'), drawing(12, -3, '#4E7E8C'), drawing(17, 0, '#4E7E8C')]) });
  return scene('brainstorm', 'Bryn drawing five different roads across the map in five colours, a pin at the end of each',
    stage('day', [who], map({ roads, pins }) + jar(166, 256) + chalks(462, 252)));
}

const FIVE = [174, 247, 320, 393, 466], S5 = 0.7;

/** council: the five at the table, each on a road of their own, nobody comparing yet. */
export function council() {
  const list = Object.values(RANGERS);
  const look = [{ mouth: 'flat', brows: 'doubt', eyes: { dx: -2, dy: 3.5 } }, { mouth: 'flat', brows: 'focus', eyes: { dx: 0, dy: 4 } }, { mouth: 'warm', brows: 'up', eyes: { dx: 1, dy: 2 } }, { mouth: 'smile', brows: 'up', eyes: { dx: -3, dy: -3 } }, { mouth: 'smile', brows: 'focus', eyes: { dx: 1, dy: 4 } }];
  const tilt = [-4, 2, -2, 5, 2];
  const people = list.map((w, i) => person(w, FIVE[i], S5, { tilt: tilt[i], faces: life(w, look[i], `phase-${i + 1}`, { mouth: 'smile' }), hands: leftOnMap(w) + reach(w, [SR, [150, 158], [134, 180]], { hand: 'hold', mirror: true, at: [127, 180, -8], held: at(124, 184, 24, 1, pencil(ROAD[w.key])) }) }));
  return scene('council', 'The five senior trail rangers of the council along the map table, each writing alone on a sheet of their own',
    stage('day', people, FIVE.map((x, i) => sheet(x - 4 + (i - 2) * 2, 257, ROAD[list[i].key], 0.95)).join('')));
}

/** review: matching grey, no names; each reads somebody else's page. */
export function review() {
  const grey = { base: '#8A9BA8', shade: '#6E7F8C' };
  const list = Object.values(RANGERS).map((w) => ({ ...w, vest: grey, arm: { base: '#A3B1BB', shade: '#7F909C' }, plain: true, scarf: false }));
  const dx = [1.5, -1.5, 1, -1, -1.5];
  const page = at(100, 160, 0, 1, `<rect x="-28" y="-26" width="56" height="58" rx="2.5" fill="#FBF6EA" stroke="${O}" stroke-width="2"/><path d="M14 -25H27V31H20Z" fill="#E6DCC6"/>`);
  const people = list.map((w, i) => person(w, FIVE[i], S5, {
    tilt: [2, -2, 3, -3, 2][i], faces: life(w, { mouth: 'flat', brows: i % 2 ? 'up' : 'calm', eyes: { dx: dx[i], dy: 4.5 } }, `phase-${i + 1}`, { brows: 'doubt', eyes: { dx: -dx[i], dy: 4.5 } }),
    hands: page + reach(w, [SL, [50, 160], [64, 170]], { hand: 'edge', at: [73, 168, 0] }) + reach(w, [SR, [150, 160], [136, 170]], { hand: 'edge', at: [127, 168, 0], mirror: true }) }));
  return scene('review', 'The five senior trail rangers in matching grey, each reading a page with no name on it',
    stage('day', people, ''));
}

/** verdict: dusk, the lamp lit, the five round her, and the road she would take in red. */
export function verdict() {
  // two at her right hand, two at her left, one looking over their shoulders
  const xs = [172, 234, 436, 402, 468], feet = [232, 232, 172, 232, 232];
  const look = ['doubt', 'calm', 'up', 'calm', 'soft'];
  const people = Object.values(RANGERS).map((w, i) => person(w, xs[i], 0.62, { foot: feet[i], tilt: i < 2 ? 4 : -4, faces: life(w, { mouth: i ? 'smile' : 'flat', brows: look[i], eyes: { dx: i < 2 ? 4 : -4, dy: 2 } }, `phase-${i + 1}`, { mouth: 'warm' }) }));
  const point = (d) => reach(B, [SR, [154, 156], [146 + d, 176]], { at: [147 + d, 180, 200], mirror: true });
  const bryn = person(B, 316, 0.98, { faces: life(B, { mouth: 'talk', brows: 'up' }, '', { mouth: 'smile' }), hands: leftOnMap() + frames('call', [point(0), point(5)]) });
  return scene('verdict', 'Evening in the lookout, the lamp lit: Bryn shows the road she would take on the map, the five senior trail rangers beside her',
    stage('dusk', [...people, bryn], map() + lantern(160, 264) + cup(490, 262), { lamps: [[160, 234, 170]] }));
}

/** waiting: her advice is on the table; the choice is his. */
export function waiting() {
  const who = person(B, 292, S0, { tilt: -3, faces: life(B, { mouth: 'smile', brows: 'up' }, '', { mouth: 'warm', brows: 'up' }), hands: withMugLeft() + reach(B, [SR, [156, 154], [172, 170]], { hand: 'open', at: [181, 171, 82] }) });
  return scene('waiting', 'Bryn with her tea, her hand open toward a small signpost on the table whose red board points up the road',
    stage('day', [who], map() + jar(150, 258) + sign(466, 262)));
}

/** premortem: say it failed. A storm in the window, the lamp lit, her finger where the bridge was. */
export function premortem() {
  const eyes = { dx: 2.6, dy: 4 };
  const bridge = `<path d="M322 252l11 1.5l-3 4l-10 -1.5ZM350 252.5l11 -1l4 3.6l-12 1.6Z" fill="#8F6239" stroke="${O}" stroke-width="1.2"/>`;
  const point = (d) => reach(B, [SR, [154, 156], [142 + d, 174]], { at: [142 + d, 178, 200], mirror: true });
  const who = person(B, 292, S0, { tilt: 3, faces: life(B, { mouth: 'flat', brows: 'worry', eyes }, '', { eyes: { dx: -2.6, dy: 4 } }), hands: leftOnMap() + frames('call', [point(0), point(4)]) });
  return scene('premortem', 'Bryn at the map with rain on the window and the lamp lit, her finger by a bridge that has washed out',
    stage('storm', [who], map({ roads: [['M218 262C236 254 276 262 316 254', RED], ['M368 253C378 250 384 246 394 240', RED]], pins: [[218, 261, '#4E7E8C'], [395, 239, RED]], cross: [342, 260] }) + bridge + lantern(166, 262) + compass(486, 254), { lamps: [[166, 232, 170]] }));
}

/** filing: the call is painted on a stone, and the stone goes on the shelf. */
export function filing() {
  const eyes = { dx: 0, dy: 4.4 };
  const held = at(96, 172, -6, 1.45, riverStone(34, 22));
  const brush = (d) => reach(B, [SR, [156, 155], [146 + d, 162]], { hand: 'hold', mirror: true, at: [138 + d, 159, -20], held: at(126 + d, 162, 52, 1, ln('M0 -22L0 6', O, 5) + ln('M0 -22L0 4', '#C99A66', 2.8) + op('M-3 4H3L2 12L0 15L-2 12Z', RED, 1.2)) });
  const who = person(B, CX, S0, { tilt: -3, faces: life(B, { mouth: 'smile', eyes }, '', { mouth: 'warm', eyes }), hands: reach(B, [SL, [48, 158], [60, 178]], { hand: 'edge', at: [68, 178, 0], held }) + frames('write', [brush(0), brush(-4), brush(-8)]) });
  return scene('filing', 'Bryn painting a red mark on a smooth stone, the shelf behind her with a space left for it',
    stage('day', [who], paint(436, 262) + pebble(212, 262, 32, 14) + pebble(178, 256, 24, 11, { c: ['#A9B0B4', '#838C92', '#CFD5D8'] }) + compass(486, 252), { gap: true }));
}

/** consulting: an old stone off the shelf, and the page that goes with it. */
export function consulting() {
  const eyes = { dx: 3.4, dy: 2.5 };
  const held = at(161, 137, 8, 1.35, riverStone(32, 21, ['#CDB692', '#A8906A', '#E6D6B8']));
  const who = person(B, 292, S0, { tilt: 4, faces: life(B, { mouth: 'smile', brows: 'up', eyes }, '', { brows: 'focus', eyes: { dx: 0, dy: 4.4 } }), hands: leftOnMap() + reach(B, [SR, [160, 164], [163, 158]], { hand: 'edge', at: [161, 150, -90], held }) });
  return scene('consulting', 'Bryn holding an old marked stone from the shelf over her open log, checking what was decided before',
    stage('day', [who], logbook(292, 254) + jar(166, 256) + pebble(452, 262, 30, 13) + pebble(486, 256, 22, 10, { c: ['#8B8A86', '#676661', '#AFAEA9'], mark: '#E0A643' }), { gap: true }));
}

export const SCENES = {
  idle, 'idle-map': idleMap, 'idle-bird': idleBird, framing, brainstorm, council, review, verdict, waiting, premortem, filing, consulting,
};

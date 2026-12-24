/**
 * tools/figure/lookout.mjs: Bryn's room, a mountain lookout. One room for every scene, as Louise has one library.
 *
 * The owner, 2026-12-23: "her scenes feel like opus 4.8 made them. The entire Bryn dashboard is up for redesign
 * overhaul." The measure is Louise's office, which he has said is what he wanted: outlined furniture, wood you can read,
 * light that comes from somewhere, and things in the room that belong to the person who works there.
 *
 *   wall and floor   pine boards; the window takes the middle of the wall
 *   the window       the range, the lake and her red trail; day, dusk or storm, by the work in hand
 *   left             the stove and its kettle; her hat and her rope on their pegs
 *   right            the shelf where every settled decision is a stone; the standing rules as painted markers above it
 *   the table        a map chest: she stands behind it, and the work of each stage lies on it
 *
 * Contract (tests/vignettes.test.js): 640 by 360, no style, script, use, image, href or text; ids start with "bl-".
 */
import { f } from './rig.mjs';

export const O = '#2A1D14';
export const RED = '#C8432F';
export const RED_D = '#9E3221';
const W = { hi: '#C99A66', base: '#A9774A', mid: '#8F6239', low: '#6E4928', deep: '#4A301D', dark: '#33210F' };
const BRASS = { base: '#D9A441', shade: '#A87A22', hi: '#F0CE83' };

const p = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`;
const op = (d, fill, w = 1.6) => `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>`;
const ln = (d, c, w = 1, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${extra}/>`;
const box = (x, y, w, h, fill, sw = 1.6, rx = 1.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const r0 = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
const mv = (x, y, inner, s = 1, r = 0) => `<g transform="translate(${f(x)} ${f(y)})${r ? ` rotate(${r})` : ''}${s !== 1 ? ` scale(${s})` : ''}">${inner}</g>`;

/* ------------------------------------------------------------------ light */

const SKY = {
  day: { top: '#8FC1DA', low: '#E9F1E6', far: '#A8C0CE', farD: '#90ABBD', peak: '#7C98A8', peakD: '#5E7C90', snow: '#FBFCFA', snowD: '#C9DAE4', wood: '#5E8A72', woodD: '#3F6B58', near: '#8DAE6C', nearD: '#7A9C5C', water: '#A9D3E0', waterD: '#7FB4CA', trail: '#EBD9AE', sun: '#FFF3CE', glow: '#FFE9B8', wash: 0 },
  dusk: { top: '#35456E', low: '#F0A878', far: '#7C7C9E', farD: '#6A6A8E', peak: '#565F86', peakD: '#434B70', snow: '#F6CFC0', snowD: '#8E8FB2', wood: '#35505A', woodD: '#273E49', near: '#4F6650', nearD: '#425845', water: '#B98A92', waterD: '#7F7192', trail: '#B79C78', sun: '#FFD9A0', glow: '#FFC98A', wash: 0.2 },
  storm: { top: '#54636F', low: '#A9B5B6', far: '#8896A0', farD: '#76858F', peak: '#647480', peakD: '#4E5E6A', snow: '#DDE4E6', snowD: '#A3B1BA', wood: '#46685C', woodD: '#335045', near: '#6F8A62', nearD: '#607A55', water: '#8FA9B4', waterD: '#6F8D9B', trail: '#C2B490', sun: null, glow: '#D5DEDF', wash: 0.12 },
};

const WASH = { dusk: '#2B2140', storm: '#33424C' };

function defs(s) {
  return `<defs>` +
    `<clipPath id="bl-pane"><rect x="180" y="30" width="284" height="162"/></clipPath>` +
    `<linearGradient id="bl-sky-${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY[s].top}"/><stop offset="1" stop-color="${SKY[s].low}"/></linearGradient>` +
    `<radialGradient id="bl-wall" gradientUnits="userSpaceOnUse" cx="320" cy="130" r="400"><stop offset="0" stop-color="#C08C58"/><stop offset=".55" stop-color="#A5744A"/><stop offset="1" stop-color="#744C2B"/></radialGradient>` +
    `<linearGradient id="bl-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A5E37"/><stop offset="1" stop-color="#573820"/></linearGradient>` +
    `<radialGradient id="bl-fire" gradientUnits="userSpaceOnUse" cx="60" cy="268" r="120"><stop offset="0" stop-color="#FFB45A" stop-opacity=".5"/><stop offset="1" stop-color="#FFB45A" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="bl-lamp"><stop offset="0" stop-color="#FFE2A0" stop-opacity=".5"/><stop offset=".35" stop-color="#FFD98A" stop-opacity=".14"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="bl-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY[s].glow}" stop-opacity=".5"/><stop offset="1" stop-color="${SKY[s].glow}" stop-opacity="0"/></linearGradient>` +
    `</defs>`;
}

/* ------------------------------------------------------------------ the window */

/** One peak: a lit face to the left, a shaded face to the right, snow down to a ragged line. */
function peak(x, base, h, w, C, snow = 0.4) {
  const top = base - h, L = x - w * 0.52, R = x + w * 0.48;
  const at = (t, side) => [x + (side < 0 ? (L - x) : (R - x)) * t, top + h * t];
  const [lx, ly] = at(snow, -1), [rx, ry] = at(snow * 1.12, 1);
  const midx = x + w * 0.05, midy = top + h * snow * 0.86;
  const body = p(`M${f(L)} ${base}L${f(x - w * 0.27)} ${f(top + h * 0.5)}L${f(x - w * 0.22)} ${f(top + h * 0.46)}L${x} ${top}L${f(x + w * 0.2)} ${f(top + h * 0.44)}L${f(x + w * 0.25)} ${f(top + h * 0.47)}L${f(R)} ${base}Z`, C.peak) +
    p(`M${x} ${top}L${f(x + w * 0.2)} ${f(top + h * 0.44)}L${f(x + w * 0.25)} ${f(top + h * 0.47)}L${f(R)} ${base}H${f(x + w * 0.02)}L${f(x + w * 0.09)} ${f(top + h * 0.66)}L${f(x - w * 0.02)} ${f(top + h * 0.42)}L${f(x + w * 0.04)} ${f(top + h * 0.24)}Z`, C.peakD);
  if (!snow) return body;
  return body +
    p(`M${x} ${top}L${f(lx)} ${f(ly)}L${f(lx + w * 0.055)} ${f(ly - h * 0.05)}L${f(x - w * 0.1)} ${f(midy + h * 0.09)}L${f(x - w * 0.055)} ${f(midy - h * 0.04)}L${f(midx - w * 0.05)} ${f(midy + h * 0.05)}L${f(x + w * 0.04)} ${f(top + h * 0.24)}Z`, C.snow) +
    p(`M${x} ${top}L${f(rx)} ${f(ry)}L${f(rx - w * 0.05)} ${f(ry - h * 0.05)}L${f(x + w * 0.1)} ${f(midy + h * 0.1)}L${f(x + w * 0.06)} ${f(midy - h * 0.02)}L${f(midx - w * 0.05)} ${f(midy + h * 0.05)}L${f(x + w * 0.04)} ${f(top + h * 0.24)}Z`, C.snowD);
}

const fir = (x, y, s, C) => mv(x, y, p('M0 -30L-7 -17H-4L-10 -7H-6L-12 3H12L6 -7H10L4 -17H7Z', C.woodD) + p('M0 -30L-7 -17H-4L-10 -7H-6L-12 3H-1L-2 -10Z', C.wood), s);

function treeline(x0, x1, y, C, step = 9, k = 0) {
  let d = `M${x0} ${y + 40}V${y}`;
  for (let x = x0, i = k; x < x1; x += step, i++) { const h = 9 + ((i * 7) % 5) * 2.4; d += `L${f(x + step * 0.22)} ${f(y - h * 0.4)}L${f(x + step / 2)} ${f(y - h)}L${f(x + step * 0.78)} ${f(y - h * 0.4)}L${f(x + step)} ${y}`; }
  return d + `V${y + 40}Z`;
}

function vista(s, o = {}) {
  const C = SKY[s];
  let v = r0(180, 30, 284, 162, `url(#bl-sky-${s})`);
  if (C.sun) v += `<circle cx="${s === 'dusk' ? 236 : 222}" cy="${s === 'dusk' ? 118 : 60}" r="24" fill="${C.sun}" opacity=".35"/><circle cx="${s === 'dusk' ? 236 : 222}" cy="${s === 'dusk' ? 118 : 60}" r="14" fill="${C.sun}"/>`;
  const cl = (x, y, k, c = s === 'storm' ? '#7F8D97' : s === 'dusk' ? '#C98C92' : '#FFFFFF', a = 0.85) => mv(x, y, `<g fill="${c}" opacity="${a}"><path d="M-26 4C-30 -3 -22 -8 -16 -6C-14 -14 -2 -16 3 -9C9 -14 20 -11 20 -4C27 -5 31 1 27 4Z"/></g>`, k);
  v += cl(300, 52, 0.8) + cl(436, 62, 0.95) + (s === 'storm' ? cl(240, 50, 1.5, '#5E6C77') + cl(350, 44, 1.7, '#5E6C77') + cl(430, 48, 1.4, '#5E6C77') : cl(196, 96, 0.55));
  // the far range
  v += p('M180 150L206 116L222 128L244 102L268 126L292 112L318 134L350 108L372 126L398 104L424 128L446 112L464 124V170H180Z', C.far) +
    p('M244 102L268 126L262 146L250 124ZM350 108L372 126L368 146L354 126ZM398 104L424 128L418 148L402 126ZM206 116L222 128L220 146L210 130Z', C.farD);
  // the range
  v += peak(404, 164, 112, 150, C, 0.42) + peak(216, 164, 82, 124, C, 0.36) + peak(462, 164, 76, 110, C, 0.3);
  // the woods, the lake, the near meadow
  v += p(treeline(178, 470, 158, C, 8, 0), C.wood);
  v += p('M250 168C290 162 360 162 404 168C392 176 268 177 250 168Z', C.water) + ln('M286 168H318M332 171H366M300 172.600H312', C.waterD, 1.2);
  v += p(treeline(176, 262, 172, C, 10, 3), C.woodD) + p(treeline(398, 470, 171, C, 10, 1), C.woodD);
  v += p('M180 178C230 168 290 176 340 178C390 180 430 172 464 176V194H180Z', C.near) + p('M180 187C240 180 330 188 464 185V194H180Z', C.nearD);
  // her trail, in red dashes, up out of the meadow to the pass
  v += ln('M330 194C344 184 372 186 380 179C386 173 398 172 404 165', C.trail, 4) +
    ln('M330 194C344 184 372 186 380 179C386 173 398 172 404 165', RED, 1.6, ' stroke-dasharray="4 3.4"');
  v += fir(196, 190, 0.8, C) + fir(212, 193, 0.62, C) + fir(452, 191, 0.86, C) + fir(436, 193, 0.6, C);
  if (o.view) v += o.view;
  if (s === 'storm') {
    const rain = (dx, dy) => { let d = ''; for (let i = 0; i < 44; i++) { const x = 184 + ((i * 61) % 280) + dx, y = 32 + ((i * 37) % 146) + dy; d += `M${x} ${y}l-4 12`; } return ln(d, '#DDE6EA', 1, ' opacity=".55"'); };
    v += `<g class="anim-rain-a">${rain(0, 0)}</g><g class="anim-rain-b" opacity="0">${rain(-7, 9)}</g>`;
  }
  return `<g clip-path="url(#bl-pane)">${v}</g>`;
}

function window_(s, o) {
  let w = box(166, 16, 312, 190, W.low, 2, 2) + r0(168, 18, 308, 3, W.hi, ' opacity=".6"') + box(178, 28, 288, 166, '#DDE8E4', 1.6, 0);
  w += vista(s, o);
  // glass: two quiet slants of light, then the bars
  w += p('M196 192L238 30H256L214 192ZM382 192L424 30H432L390 192Z', '#FFFFFF', ' opacity=".12"');
  w += r0(273, 30, 6, 162, W.low) + r0(365, 30, 6, 162, W.low) + r0(273, 30, 2, 162, W.base) + r0(365, 30, 2, 162, W.base) +
    ln('M273 30V192M279 30V192M365 30V192M371 30V192', O, 1.1) + r0(180, 74, 284, 5, W.low) + r0(180, 74, 284, 1.6, W.base) + ln('M180 74H464M180 79H464', O, 1.1);
  w += `<rect x="178" y="28" width="288" height="166" fill="none" stroke="${O}" stroke-width="1.8"/>`;
  // the sill, with the things that live on it
  w += box(158, 200, 328, 10, W.base, 1.8, 2) + r0(160, 201.200, 324, 2, W.hi, ' opacity=".8"');
  return w;
}

/* ------------------------------------------------------------------ the left of the room: stove and pegs */

const SPECK = (pts, c = '#DCE8EA') => `<g fill="${c}">${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9"/>`).join('')}</g>`;

function kettle(x, y) {
  return mv(x, y,
    ln('M-13 -22C-13 -36 13 -36 13 -22', O, 4.4) + ln('M-13 -22C-13 -36 13 -36 13 -22', '#4B5663', 2) + `<rect x="-6" y="-35" width="12" height="4.600" rx="2.300" fill="${W.mid}" stroke="${O}" stroke-width="1.2"/>` +
    op('M16 -12L29 -24L32 -21L19 -3Z', '#3E7A86') +
    op('M-19 0C-22 -14 -14 -22 0 -22C14 -22 22 -14 19 0Z', '#3E7A86', 1.8) + p('M8 -21C18 -18 21 -10 18.200 -1H10C14 -8 13 -16 8 -21Z', '#2C5C68') +
    ln('M-14 -7C-14 -13 -10 -17 -5 -18', '#8CC0C8', 1.8) + op('M-8 -21.500C-8 -26 8 -26 8 -21.500Z', '#2C5C68', 1.4) + `<circle cy="-26.500" r="2.200" fill="${BRASS.base}" stroke="${O}" stroke-width="1"/>` +
    SPECK([[-10, -4], [-3, -10], [3, -5], [-6, -14], [6, -15], [0, -2]]));
}

const steam = (x, y) => {
  const a = ln(`M${x} ${y}c-4 -6 4 -10 0 -16c-3 -5 2 -8 0 -12M${x + 7} ${y + 2}c-3 -5 3 -8 0 -13`, '#FFF8E8', 2.4, ' opacity=".7"');
  const b = ln(`M${x} ${y - 2}c4 -6 -4 -10 0 -16c3 -5 -2 -8 1 -13M${x + 6} ${y}c3 -5 -3 -8 0 -14`, '#FFF8E8', 2.4, ' opacity=".6"');
  return `<g class="anim-steam-a">${a}</g><g class="anim-steam-b" opacity="0">${b}</g>`;
};
export { steam };

function flames(x, y) {
  const fl = (d1, d2) => p(d1, '#F08A3C') + p(d2, '#FFD36B');
  return mv(x, y,
    `<g class="anim-flame-a">${fl('M-17 8C-20 -2 -10 -4 -11 -14C-3 -8 -4 -2 0 -4C2 -8 0 -12 3 -17C10 -10 8 -4 12 -6C18 0 18 4 16 8Z', 'M-9 8C-11 2 -5 0 -4 -5C0 -1 2 0 4 -6C8 -1 10 4 8 8Z')}</g>` +
    `<g class="anim-flame-b" opacity="0">${fl('M-17 8C-19 0 -13 -3 -14 -10C-6 -7 -6 -1 -3 -6C-1 -10 -4 -13 -2 -18C6 -12 6 -5 9 -9C17 -4 18 3 16 8Z', 'M-9 8C-12 3 -7 1 -6 -3C-2 -1 -1 -2 1 -8C6 -3 9 3 8 8Z')}</g>` +
    `<g class="anim-flame-c" opacity="0">${fl('M-17 8C-20 1 -12 -1 -10 -11C-4 -7 -5 -1 -1 -5C3 -9 4 -11 6 -15C11 -9 7 -3 13 -4C18 1 17 5 16 8Z', 'M-9 8C-10 3 -5 2 -3 -4C1 -2 3 -2 5 -4C9 0 9 4 8 8Z')}</g>`);
}

function stove() {
  const I = { hi: '#66717B', base: '#474F57', low: '#343B42', dark: '#22282D' };
  return `<ellipse cx="62" cy="336" rx="60" ry="6" fill="${O}" opacity=".32"/>` +
    // the pipe, with its collar at the ceiling and its damper
    box(44, -4, 20, 222, I.base, 1.8, 0) + r0(47, 0, 4, 214, I.hi, ' opacity=".7"') + r0(57, 0, 6, 214, I.low) +
    box(40, 6, 28, 7, I.low, 1.5) + box(41, 120, 26, 6, I.low, 1.4) + box(40, 208, 28, 8, I.low, 1.5) + ln('M67 160H76', O, 3.6) + `<circle cx="77" cy="160" r="3.200" fill="${BRASS.base}" stroke="${O}" stroke-width="1.200"/>` +
    // hearth stone, legs, body
    box(2, 328, 124, 10, '#A7A396', 1.8, 2) + r0(4, 329.500, 120, 2, '#CFCBC0') +
    op('M20 312L14 329H24L29 312ZM104 312L110 329H100L95 312Z', I.low) +
    box(14, 226, 96, 90, I.base, 2, 5) + p('M96 228H105Q108.600 228 108.600 232V310Q108.600 314.600 105 314.600H96Z', I.low) + ln('M20 232V306', I.hi, 2.200, ' opacity=".8"') +
    box(6, 215, 112, 12, I.low, 2, 4) + r0(10, 216.600, 104, 2.200, I.hi) +
    // the door: a window onto the fire
    box(26, 238, 68, 58, I.low, 1.8, 5) + box(33, 245, 54, 38, '#3A1B10', 1.6, 4) +
    p('M35 281.500V268C48 262 74 262 85 268V281.500Z', '#7A2E14') + flames(60, 274) +
    ln('M36 279L56 275M50 280L82 275', '#3A2010', 5) + ln('M36 279L56 275M50 280L82 275', '#6E4928', 2.600) +
    ln('M51 245V283M69 245V283', I.dark, 2) +
    box(47, 287, 26, 5, I.dark, 1.200, 2) + box(90, 262, 10, 6, BRASS.base, 1.300, 2) +
    // log basket's logs at its side
    '';
}

function pegs() {
  let s = box(88, 60, 70, 9, W.mid, 1.6, 2) + r0(90, 61.200, 66, 1.800, W.hi, ' opacity=".8"');
  for (const x of [97, 144]) s += box(x - 3, 64, 6, 8, W.hi, 1.300, 2);
  // the rope, coiled and tied
  s += `<g fill="none"><ellipse cx="142" cy="103" rx="11" ry="27" stroke="${O}" stroke-width="11"/><ellipse cx="142" cy="103" rx="11" ry="27" stroke="#C9AE78" stroke-width="8"/><ellipse cx="142" cy="103" rx="12.600" ry="28.600" stroke="#E6D3A6" stroke-width="1.600"/><ellipse cx="142" cy="103" rx="9" ry="25" stroke="#9A8050" stroke-width="1.300"/></g>` +
    ln('M131 92l6 3M130 104l6 3M131 116l6 3M147 90l6 3M148 102l6 3M147 114l6 3', '#9A8050', 1.200) + box(135, 80, 14, 9, '#C9AE78', 1.500, 3) + ln('M137 83h10M137 86h10', '#9A8050', 1.100);
  // her hat, hung by its crown: we see the top of the brim and the crease
  s += `<g transform="translate(-6 0) rotate(-7 103 92)">` + op('M70 98C68 90 82 88 103 88C124 88 138 90 136 98C134 106 120 104 103 104C86 104 72 106 70 98Z', '#7A5E40', 1.800) +
    op('M82 95C80 78 88 66 97 67C101 67.500 105 67.500 109 67C118 66 126 78 124 95C112 99.500 94 99.500 82 95Z', '#8C6D4B', 1.800) + p('M109 67.600C117 67 124.600 78 123 94.600C119 96.200 115 97 112 97.400C116 86 115 76 109 67.600Z', '#6B5236') +
    ln('M97 70C100 76 106 76 109 70', '#5A442C', 2.200) + p('M81.800 88C94 92.500 112 92.500 124.200 88L124 95C112 99.500 94 99.500 82 95Z', '#5E6B4E') + ln('M88 76C89 73 91 71 93 70', '#B08F68', 1.800) + ln('M72 96C78 92 90 91 96 91', '#9C7D59', 1.400, ' opacity=".0"') + `</g>`;
  return s;
}

/* ------------------------------------------------------------------ the right of the room: the shelf of stones, the markers */

/** A decision stone: a river stone with a blaze of paint. */
export function pebble(x, y, w = 24, h = 14, o = {}) {
  const c = o.c || ['#BDB8AA', '#96917F', '#DAD6CB'];
  return mv(x, y, op(`M${-w / 2} 0C${-w / 2 - 1.5} ${-h * 0.62} ${-w * 0.26} ${-h} ${w * 0.04} ${-h}C${w * 0.36} ${-h} ${w / 2 + 1.5} ${-h * 0.56} ${w / 2} 0Z`, c[0], 1.500) +
    p(`M${w * 0.2} ${-h + 1}C${w * 0.4} ${-h * 0.8} ${w / 2} ${-h * 0.46} ${w / 2 - 0.6} -0.900H${w * 0.06}C${w * 0.3} ${-h * 0.3} ${w * 0.32} ${-h * 0.7} ${w * 0.2} ${-h + 1}Z`, c[1]) +
    ln(`M${-w * 0.36} ${-h * 0.44}C${-w * 0.32} ${-h * 0.7} ${-w * 0.2} ${-h * 0.8} ${-w * 0.08} ${-h * 0.84}`, c[2], 1.500) +
    (o.mark === false ? '' : ln(`M${f(-w * 0.2)} ${f(-h * 0.5)}L${f(w * 0.1)} ${f(-h * 0.56)}`, o.mark || RED, 3)), o.s || 1, o.r || 0);
}
/** The same stone picked up: whole and round, with its blaze of paint. */
export function held(w, h, c = ['#C9C6BC', '#A29D8E', '#E4E1D8']) {
  return op(`M${-w / 2} 1C${-w / 2} ${-h * 0.42} ${-w * 0.24} ${-h * 0.56} ${w * 0.06} ${-h * 0.54}C${w * 0.38} ${-h * 0.5} ${w / 2 + 1} ${-h * 0.2} ${w / 2} ${h * 0.12}C${w * 0.44} ${h * 0.44} ${w * 0.16} ${h * 0.5} ${-w * 0.1} ${h * 0.48}C${-w * 0.36} ${h * 0.44} ${-w / 2} ${h * 0.3} ${-w / 2} 1Z`, c[0], 1.300) +
    p(`M${w * 0.3} ${-h * 0.42}C${w * 0.46} ${-h * 0.3} ${w / 2} ${-h * 0.1} ${w / 2 - 0.5} ${h * 0.1}C${w * 0.42} ${h * 0.42} ${w * 0.14} ${h * 0.47} ${-w * 0.1} ${h * 0.45}C${w * 0.2} ${h * 0.34} ${w * 0.42} ${h * 0.04} ${w * 0.3} ${-h * 0.42}Z`, c[1]) +
    ln(`M${-w * 0.36} ${-h * 0.12}C${-w * 0.32} ${-h * 0.32} ${-w * 0.18} ${-h * 0.4} ${-w * 0.04} ${-h * 0.41}`, c[2], 1.300) + ln(`M${-w * 0.2} ${h * 0.02}L${w * 0.14} ${-h * 0.03}`, RED, 3);
}
const GREY = ['#A9B0B4', '#838C92', '#CFD5D8'], SAND = ['#CDB692', '#A8906A', '#E6D6B8'], DARK = ['#8B8A86', '#676661', '#AFAEA9'];

function book(x, y, w, h, c, d) { return `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${c}" stroke="${O}" stroke-width="1.100"/><rect x="${f(x + w - 2.200)}" y="${y - h}" width="2.200" height="${h}" fill="${d}"/><rect x="${x + 0.6}" y="${y - h + 5}" width="${f(w - 1.200)}" height="1.400" fill="${BRASS.base}"/>`; }

/** A painted trail marker: a standing rule. A diamond of painted board on a nail. */
function markerSign(x, y, fill, shade, blaze) {
  return mv(x, y, ln('M0 -17L-6 -10M0 -17L6 -10', O, 1.200) + `<circle cy="-18" r="1.800" fill="#66717B" stroke="${O}" stroke-width=".9"/>` +
    `<rect x="-10" y="-10" width="20" height="20" rx="2.500" transform="rotate(45)" fill="${fill}" stroke="${O}" stroke-width="1.600"/>` + p('M13 0L0 13L-3.500 9.500L9.500 -3.500Z', shade, ' opacity=".8"') + blaze);
}

function shelf(o) {
  let s = '';
  // the standing rules
  s += markerSign(514, 42, '#F4EBD5', '#D8C8A2', p('M-3 -7H3V7H-3Z', RED)) +
    markerSign(548, 42, RED, RED_D, p('M0 -7L6 3H2V7H-2V3H-6Z', '#F4EBD5')) +
    markerSign(582, 42, '#4E7E8C', '#365E6A', ln('M-6 3L-1 -5L2 0L4 -3L7 3Z', '#F4EBD5', 2.200)) +
    markerSign(616, 42, '#F4EBD5', '#D8C8A2', p('M-6 -2.500H6V2.500H-6Z', '#5F7F4A'));
  // the case
  s += box(500, 72, 144, 136, W.deep, 2, 0) + r0(502, 74, 142, 20, '#2A1D14', ' opacity=".18"');
  const board = (y) => box(498, y, 148, 7, W.mid, 1.500, 1) + r0(500, y + 1, 144, 2, W.hi, ' opacity=".7"') + r0(502, y + 7, 142, 6, '#2A1D14', ' opacity=".22"');
  s += board(112) + board(156) + board(200);
  s += box(496, 70, 8, 138, W.mid, 1.600, 1) + r0(498, 72, 2, 134, W.hi, ' opacity=".6"') + box(494, 66, 152, 8, W.base, 1.800, 2) + r0(496, 67.200, 148, 2, W.hi);
  // the stones: every one a decision that was made and kept
  s += pebble(524, 112, 32, 14) + pebble(526, 98.500, 20, 9, { c: SAND, mark: '#4E7E8C' }) + pebble(562, 112, 28, 11, { c: GREY }) + pebble(594, 112, 27, 15, { c: SAND }) + pebble(625, 112, 25, 11, { c: DARK, mark: '#E9DEC4' });
  s += pebble(521, 156, 27, 11, { c: SAND }) + (o.gap ? '' : pebble(557, 156, 33, 15, { c: GREY }) + pebble(555, 141.500, 21, 9, { mark: false })) + book(590, 156, 8, 27, '#7E2626', '#5E1B1B') + book(598, 156, 10, 30, '#2F5A45', '#24473A') + book(608, 156, 7, 25, '#B9862C', '#8F6720') + book(615, 156, 9, 29, '#283C5E', '#1D2D49') + book(624, 156, 12, 26, '#6B4A2E', '#4F3621');
  // the log, a brass compass on its stand, two more stones
  s += pebble(524, 200, 32, 13) + pebble(552, 200, 18, 9, { c: DARK, mark: '#E0A643' }) +
    box(566, 193, 36, 7, '#9E3221', 1.300, 1) + box(568, 187, 32, 6, '#E9DEC4', 1.300, 1) + box(567, 181, 34, 6, '#365E6A', 1.300, 1) +
    `<circle cx="622" cy="184" r="12" fill="${BRASS.base}" stroke="${O}" stroke-width="1.600"/><circle cx="622" cy="184" r="8.600" fill="#FBF6EA" stroke="${O}" stroke-width="1.100"/>` + p('M622 177L624.400 184H619.600Z', RED) + p('M622 191L624.400 184H619.600Z', '#4B5663') + box(612, 196, 20, 4, BRASS.shade, 1.200, 1);
  // the map chest under it
  s += `<ellipse cx="580" cy="336" rx="74" ry="6" fill="${O}" opacity=".3"/>` + box(504, 224, 140, 108, W.low, 2, 1) + box(498, 214, 150, 11, W.base, 1.800, 2) + r0(500, 215.300, 146, 2, W.hi);
  for (const y of [230, 255, 280, 305]) s += box(511, y, 126, 21, W.mid, 1.500, 1) + r0(513, y + 1.300, 122, 1.800, W.hi, ' opacity=".5"') + op(`M563 ${y + 9}h20v3c0 5 -20 5 -20 0Z`, BRASS.base, 1.200);
  return s;
}

/** Rolled maps in a crate and her pole, between the shelf and the table. */
function corner() {
  return '';
}

/* ------------------------------------------------------------------ the room */

export function room(s = 'day', o = {}) {
  const C = SKY[s];
  let b = defs(s) + r0(0, 0, 640, 300, 'url(#bl-wall)');
  // pine boards, the joints offset like a real wall, a few knots
  let boards = '';
  for (let y = 0; y < 300; y += 25) boards += r0(0, y, 640, 1.800, W.hi, ' opacity=".28"') + r0(0, y + 23, 640, 2, W.dark, ' opacity=".42"');
  boards += ln('M120 0V23M560 25V48M150 125V148M488 50V73M30 150V173M150 200V223M492 175V198M8 75V98M126 250V273M20 25V48', W.dark, 1.300, ' opacity=".4"');
  boards += `<g fill="none" stroke="${W.low}" stroke-width="1.100" opacity=".55"><ellipse cx="20" cy="63" rx="6" ry="3"/><ellipse cx="20" cy="63" rx="2.500" ry="1.200"/><ellipse cx="150" cy="38" rx="6" ry="3"/><ellipse cx="150" cy="38" rx="2" ry="1"/><ellipse cx="86" cy="188" rx="7" ry="3"/><ellipse cx="16" cy="138" rx="6" ry="3"/></g>`;
  b += boards;
  // the beam under the roof, and the skirting
  b += box(-4, -6, 648, 17, W.low, 2, 0) + r0(0, 8, 640, 2, W.dark, ' opacity=".5"') + r0(0, -1, 640, 2, W.hi, ' opacity=".35"');
  b += r0(0, 292, 640, 12, W.deep) + r0(0, 292, 640, 1.800, W.mid);
  // the floor
  b += r0(0, 304, 640, 56, 'url(#bl-floor)') + r0(0, 303, 640, 2, W.dark) +
    ln('M0 316H640M0 331H640M0 347H640', W.deep, 1.100, ' opacity=".6"') + ln('M150 304V316M330 304V316M470 304V316M210 316V331M420 316V331M560 316V331M140 331V347M300 331V347M480 331V347M80 347V360M250 347V360M400 347V360M590 347V360', W.deep, 1.100, ' opacity=".6"');
  b += window_(s, o);
  b += r0(158, 210, 328, 6, '#2A1D14', ' opacity=".2"');
  b += `<circle cx="60" cy="268" r="120" fill="url(#bl-fire)"/>` + pegs() + stove() + kettle(88, 216) + steam(120, 190) + shelf(o) + corner();
  // light: the window's on the wall and the floor, the fire's on the boards
  b += p('M178 210H466L520 304H124Z', 'url(#bl-day)', ' opacity=".55"');
  // the hour falls on the room, and only lightly on the people in it
  if (C.wash) b += r0(0, 0, 640, 360, WASH[s], ` opacity="${C.wash * 1.3}"`);
  return b;
}

/** What the hour does to the whole room, laid over everything at the end: a wash, and the lamp's pool where it is lit. */
export function hour(s, lamps = []) {
  const C = SKY[s];
  let b = '';
  if (C.wash) b += r0(0, 0, 640, 360, WASH[s], ` opacity="${C.wash * 0.35}"`);
  for (const [x, y, r] of lamps) b += `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#bl-lamp)"/>`;
  return b;
}

/* ------------------------------------------------------------------ the table */

/** The map table: a heavy chest with a thick top, seen a little from above. Back edge y 232, front edge y 272. */
export function table(on = '') {
  let t = `<ellipse cx="320" cy="350" rx="226" ry="8" fill="${O}" opacity=".36"/>`;
  t += box(126, 280, 388, 66, W.low, 2, 1) + r0(128, 281, 384, 7, '#2A1D14', ' opacity=".3"');
  for (const x of [136, 262, 388]) t += box(x, 293, 116, 42, W.mid, 1.600, 1.500) + `<rect x="${x + 7}" y="299" width="102" height="30" rx="1" fill="none" stroke="${W.low}" stroke-width="1.300"/>` + r0(x + 2, 294.500, 112, 1.800, W.hi, ' opacity=".45"') + op(`M${x + 46} 311h24v3.500c0 6 -24 6 -24 0Z`, BRASS.base, 1.300) + ln(`M${x + 50} 312.500h12`, BRASS.hi, 1.200);
  t += box(126, 341, 388, 7, W.deep, 1.600, 1);
  t += op('M146 232H494L528 270H112Z', W.base, 2) + p('M146.800 233.200H493.200L495 235.400H145Z', W.hi) +
    ln('M150 240H470M136 247.500H380M420 247.500H506M130 255H500M124 262.500H300M340 262.500H516', W.mid, 1, ' opacity=".75"');
  t += box(110, 270, 420, 12, W.mid, 2, 2) + r0(113, 271.300, 414, 2.200, W.hi) + r0(113, 278.500, 414, 2.200, W.low);
  return t + on;
}

/** The map, spread on the table: hills in contour, the river, and the roads in paint. roads: [[d, colour]] */
export function map(o = {}) {
  const roads = o.roads || [['M218 262C236 254 250 260 268 252C288 243 300 250 322 246C344 242 358 246 384 240', RED]];
  let m = p('M214 239H424L446 268H190Z', O, ' opacity=".25" transform="translate(2 2)"') + op('M212 237H424L446 266H190Z', '#F3E8CB', 1.700) +
    p('M262 237.800H268L254 265.200H246.500ZM334 237.800H338L340 265.200H333Z', '#DFD0A8', ' opacity=".7"') +
    p('M372 237.800H423.500L434 251C414 254 396 248 384 250C374 252 366 246 372 237.800Z', '#CFDDB6') + p('M192 265.200L203 250.500C218 249 226 256 240 256C250 256 250 262 246 265.200Z', '#CFDDB6') +
    ln('M300 237.500C292 244 312 248 304 254C298 259 310 262 308 266', '#7FB4CA', 3) +
    `<g fill="none" stroke="#B79B68" stroke-width="1"><ellipse cx="262" cy="248" rx="24" ry="6"/><ellipse cx="260" cy="247.500" rx="15" ry="3.600"/><ellipse cx="259" cy="247" rx="6" ry="1.500"/><ellipse cx="372" cy="257" rx="30" ry="6"/><ellipse cx="374" cy="256.500" rx="19" ry="3.800"/><ellipse cx="376" cy="256" rx="8" ry="1.600"/></g>`;
  for (const [d, c] of roads) m += ln(d, c, 2.300, ' stroke-dasharray="6 4"');
  if (o.cross) m += ln(`M${o.cross[0] - 4} ${o.cross[1] - 2.500}l8 5M${o.cross[0] + 4} ${o.cross[1] - 2.500}l-8 5`, RED, 2.600);
  for (const [x, y, c] of o.pins || [[218, 261, '#4E7E8C'], [385, 239, RED]]) m += pin(x, y, c);
  return m;
}
export const pin = (x, y, c) => ln(`M${x} ${y}L${x + 2} ${y - 9}`, '#4B5663', 1.500) + `<circle cx="${x + 2.400}" cy="${y - 11}" r="3.800" fill="${c}" stroke="${O}" stroke-width="1.200"/><circle cx="${x + 1.200}" cy="${y - 12.200}" r="1" fill="#FFFFFF" opacity=".8"/>`;

/** Things that stand on the table. */
export function compass(x, y) {
  return mv(x, y, `<ellipse cx="1" cy="3" rx="16" ry="6" fill="${O}" opacity=".3"/><ellipse rx="15" ry="7" fill="${BRASS.shade}" stroke="${O}" stroke-width="1.600"/><ellipse cy="-2" rx="15" ry="7" fill="${BRASS.base}" stroke="${O}" stroke-width="1.600"/><ellipse cy="-2" rx="11" ry="4.800" fill="#FBF6EA" stroke="${O}" stroke-width="1"/>` + p('M-8 -4.500L1.500 -3.400L-1 -.6Z', '#4B5663') + p('M8 .6L-1.500 -.6L1 -3.400Z', RED));
}
export function jar(x, y) {
  return mv(x, y, `<ellipse cx="1" cy="1" rx="13" ry="3.400" fill="${O}" opacity=".3"/>` +
    [['M-5 -20L-10 -42', '#283C5E'], ['M0 -20L0 -46', RED], ['M4 -20L9 -43', '#D9A441'], ['M2 -20L5 -38', '#5F7F4A']].map(([d, c]) => ln(d, O, 4.200) + ln(d, c, 2.400)).join('') +
    op('M-10 -23H10L9 -1Q9 1 7 1H-7Q-9 1 -9 -1Z', '#E9DEC4', 1.700) + p('M4 -22H9.200L8.200 -1Q8.200 .2 7 .2H3Z', '#CDBD98') + r0(-9.600, -15, 19.200, 3.400, '#4E7E8C') + r0(-9.300, -9.600, 18.600, 1.600, '#4E7E8C'));
}
export function lantern(x, y, lit = true) {
  return mv(x, y, `<ellipse cx="1" cy="1" rx="17" ry="4" fill="${O}" opacity=".3"/>` + ln('M-11 -40C-15 -66 15 -66 11 -40', O, 3.600) + ln('M-11 -40C-15 -66 15 -66 11 -40', '#66717B', 1.600) +
    op('M-10 -38H10L13 -10H-13Z', lit ? '#FFE6A6' : '#D5E3E4', 1.600) + (lit ? `<g class="anim-glow-a">${p('M0 -31C6 -24 6 -14 0 -12C-6 -14 -6 -22 0 -31Z', '#F6A53C') + p('M0 -24C3 -20 3 -14 0 -13C-3 -14 -3 -19 0 -24Z', '#FFF3CE')}</g><g class="anim-glow-b" opacity="0">${p('M1 -33C6 -25 7 -14 0 -12C-6 -14 -5 -23 1 -33Z', '#F6A53C') + p('M0 -25C4 -20 3 -14 0 -13C-3 -14 -3 -20 0 -25Z', '#FFF3CE')}</g>` : '') +
    ln('M-5 -37L-7 -11M5 -37L7 -11', '#4B5663', 1.300) + op('M-13 -46H13L10 -38H-10Z', '#4E7E8C', 1.600) + op('M-6 -52H6L8 -46H-8Z', '#365E6A', 1.500) + op('M-15 -10H15L13 0H-13Z', '#4E7E8C', 1.600) + r0(-13.500, -8.600, 27, 1.800, '#7FB0BC'));
}
export function cup(x, y) {
  return mv(x, y, `<ellipse cx="1" cy="1" rx="11" ry="3" fill="${O}" opacity=".3"/>` + mug());
}
/** Her tin cup: enamel, blue with a dark rim and a few chips. Local: foot at (0, 0). */
export function mug() {
  return ln('M8 -14C17 -15 17 -4 7.500 -4', O, 4.200) + ln('M8 -14C17 -15 17 -4 7.500 -4', '#DCE6E6', 1.900) + op('M-9 -18H9L8 -1Q8 1 6 1H-6Q-8 1 -8 -1Z', '#F1F4F0', 1.700) + p('M4 -17H8.200L7.200 -1Q7.200 .2 6 .2H2Z', '#C9D6D6') +
    `<ellipse cy="-18" rx="9" ry="2.600" fill="#2C4A6E" stroke="${O}" stroke-width="1.300"/><ellipse cy="-17.700" rx="6.600" ry="1.500" fill="#8A4E1E"/>` + p('M-5 -10l2 -1l1 2l-2 1Z', '#2C4A6E');
}

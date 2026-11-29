/**
 * tools/figure/cast.mjs: Bryn and her council of five park rangers, front on, drawn on the shared WilsonWorks figure rig
 * (rig.mjs, the identical copy Sadie and Aaron are drawn from). The owner, 2026-11-29: "redesign brynn up to the wilso
 * works standard with her fellow park rangers (the council) and the art style matches Sadie and Aaron, And Nick, and
 * Louise".
 *
 * The rig's finish: flat fills, one shadow shape per part, the light from the upper left, no outlines, no gradients.
 * Hands are the rig's hands (three fingers and a thumb; a fist wraps what it holds; a board edge is gripped). Arms are
 * the rig's two-bone arms (shoulder, one elbow, a forearm), so an elbow bends like an elbow.
 *
 * Every figure is drawn in the door box (200 by 220): the house head x 48 to 152, y 22 to 118, the body to the boots at
 * about y 205, the contact shadow at y 207. A scene scales and places it (scenes.mjs).
 *
 * Bryn is a grown woman in her forties: a relaxed upper lid, straight full brows, lips and smile lines, a few silver
 * strands at her temple, a little sun on her skin. The rangers are older still: heavier lids, lines at the eyes, grey
 * and white hair. No baby faces (owner 2026-11-14 on Nick: "He still looks like a baby").
 */
import { arm, at, chain, eye, eyeShut, f, gripBack, handFist, handOpen, handPoint, HEAD, HEAD_SHADE, lock, strand } from './rig.mjs';

export { HEAD };

/* ------------------------------------------------------------------ colours */

export const SHADOW = '#2A1D14';
export const GOLD = { base: '#D9A441', shade: '#A87B26' };
export const UNIFORM = {
  shirt: '#CDB98A', shirtShade: '#A8936A', trousers: '#4E6646', trousersShade: '#3A4E34',
  boot: '#5A3F2A', bootShade: '#3E2B1E', sole: '#2E2018',
  hat: '#B08A55', hatShade: '#8C6A3E', hatDeep: '#6E5230',
};
export const ANON = { base: '#8296A8', shade: '#677A8C', deep: '#55677A' };

/** The five rangers' own colours. None is red: red is Bryn's alone. */
export const ROLE = {
  contrarian: { base: '#6B5B95', shade: '#53467A', name: 'plum' },
  'first-principles': { base: '#E0A643', shade: '#B8842A', name: 'ochre' },
  expansionist: { base: '#4F8FB8', shade: '#3A7096', name: 'glacier' },
  outsider: { base: '#D9C49A', shade: '#B7A178', name: 'sand' },
  executor: { base: '#5F7F4A', shade: '#4A6438', name: 'moss' },
};

export const BRYN_C = {
  skin: '#E4A57A', skinShade: '#B7774C', nose: '#CE8C62', blush: '#D9785F', freckle: '#B06E48',
  hair: '#7E4A2C', hairShade: '#5E3520', hairDark: '#45261A', hairLight: '#A3683F', silver: '#CFC8BE',
  tie: '#E0A643', tieShade: '#B8842A',
  iris: '#5E7A48', irisDark: '#3F5A30', lash: '#3A2216', brow: '#55311E', mouth: '#7A2E26', lip: '#B5604C',
  shell: '#C8432F', shellShade: '#9E3221', shellDeep: '#76241A', zip: '#E0A643',
  trousers: '#8E926A', trousersShade: '#70744F',
  boot: '#6B4A30', bootShade: '#4A3220', sole: '#2E2018',
  felt: '#6B5236', feltShade: '#4E3B26', feltDeep: '#3E2E1E', band: '#5E6B4E',
  rope: '#D9C49A', ropeShade: '#B39E72',
};

/* ------------------------------------------------------------------ small helpers */

const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`;
const S = (d, stroke, w, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"${extra}/>`;
const mirrorX = (inner, cx = 100) => `<g transform="translate(${cx * 2} 0) scale(-1 1)">${inner}</g>`;
const tf = (x, y, r = 0, sx = 1, sy = sx) => `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${sx !== 1 || sy !== 1 ? ` scale(${f(sx)}${sy !== sx ? ` ${f(sy)}` : ''})` : ''}`;
export const g = (t, inner, cls = '', extra = '') => `<g${t ? ` transform="${t}"` : ''}${cls ? ` class="${cls}"` : ''}${extra}>${inner}</g>`;

/** The rig's arm writes a style attribute for its forearm pivot; the scenes' contract allows none, so drop it. */
const clean = (s) => s.replace(/ style="[^"]*"/g, '').replace(/ class=""/g, '');
const limb = (pts, o) => clean(arm(pts, o));

export const SL = [77, 127];
export const SR = [123, 127];

/* ------------------------------------------------------------------ faces */

/**
 * A face on the house head. who.C is the palette; o picks the expression.
 *   eyes: { dx, dy, lid } for the rig eye (lid is how far the upper lid comes down: the adult tell)
 *   brows: calm | up | focus | doubt (one up) | soft
 *   mouth: smile | grin | talk | flat | focus | o | sip
 *   shut: closed eyes (a blink)
 */
function face(who, o = {}) {
  const C = who.C;
  const male = !!who.male;
  const lid = male ? 0 : (o.eyes?.lid ?? who.lid ?? 0.22);
  const ex = who.eyeX || 24;
  const ey = who.eyeY || 82;
  const sc = who.eyeScale || 0.92;
  const E = (x) => o.shut
    ? at(x, ey, 0, sc, `<ellipse rx="13" ry="13.5" fill="${C.skin}"/>${eyeShut(C, male)}`)
    : at(x, ey, 0, sc, eye(C, { dx: 0, dy: 1, ...o.eyes, lid, male, lash: !male }));
  let out = '';
  // cheeks: a light warmth, not a baby's blush
  out += `<g fill="${C.blush}" opacity="${who.blushOpacity ?? 0.16}"><ellipse cx="${100 - ex - 12}" cy="${ey + 21}" rx="8" ry="4.6"/><ellipse cx="${100 + ex + 12}" cy="${ey + 21}" rx="8" ry="4.6"/></g>`;
  if (who.freckles) out += `<g fill="${C.freckle}" opacity=".38">${[[-38, 18], [-32, 22], [-42, 23], [32, 18], [38, 22], [42, 17]].map(([dx, dy]) => `<circle cx="${100 + dx}" cy="${ey + dy}" r="1"/>`).join('')}</g>`;
  // the nose: a soft wedge with its shadow side to the lower right
  const ny = ey + 13;
  out += `<ellipse cx="100.8" cy="${ny + 0.8}" rx="${who.noseRx || 4.8}" ry="3.7" fill="${C.skinShade}" opacity=".5"/><ellipse cx="100" cy="${ny}" rx="${who.noseRx || 4.8}" ry="3.7" fill="${C.nose}"/>`;
  // lines that make a face grown: smile lines, and for the rangers a crease under each eye and at its outer corner
  const my = ey + 24;
  out += S(`M${100 - 16} ${my - 6}Q${100 - 19} ${my - 2} ${100 - 17} ${my + 2}M${100 + 16} ${my - 6}Q${100 + 19} ${my - 2} ${100 + 17} ${my + 2}`, C.skinShade, who.older ? 1.5 : 1.2, ` opacity="${who.older ? '.55' : '.38'}"`);
  if (who.older) {
    out += S(`M${100 - ex - 9} ${ey + 12}Q${100 - ex} ${ey + 15} ${100 - ex + 9} ${ey + 12}M${100 + ex - 9} ${ey + 12}Q${100 + ex} ${ey + 15} ${100 + ex + 9} ${ey + 12}`, C.skinShade, 1.3, ' opacity=".6"');
  }
  out += E(100 - ex) + E(100 + ex);
  // brows: straight and full on a grown face
  const by = ey - 20;
  const BR = {
    calm: `M${100 - ex - 12} ${by + 1}Q${100 - ex} ${by - 4} ${100 - ex + 12} ${by}M${100 + ex - 12} ${by}Q${100 + ex} ${by - 4} ${100 + ex + 12} ${by + 1}`,
    soft: `M${100 - ex - 12} ${by + 2}Q${100 - ex} ${by - 2} ${100 - ex + 12} ${by + 1}M${100 + ex - 12} ${by + 1}Q${100 + ex} ${by - 2} ${100 + ex + 12} ${by + 2}`,
    up: `M${100 - ex - 12} ${by - 3}Q${100 - ex} ${by - 9} ${100 - ex + 12} ${by - 4}M${100 + ex - 12} ${by - 4}Q${100 + ex} ${by - 9} ${100 + ex + 12} ${by - 3}`,
    focus: `M${100 - ex - 11} ${by + 3}Q${100 - ex} ${by} ${100 - ex + 12} ${by + 4}M${100 + ex - 12} ${by + 4}Q${100 + ex} ${by} ${100 + ex + 11} ${by + 3}`,
    doubt: `M${100 - ex - 12} ${by + 3}Q${100 - ex} ${by + 1} ${100 - ex + 12} ${by + 4}M${100 + ex - 12} ${by - 3}Q${100 + ex} ${by - 10} ${100 + ex + 12} ${by - 4}`,
  };
  out += S(BR[o.brows || 'calm'], C.brow, who.browW || 3.8);
  // the mouth: lips, not a child's open D
  const M = {
    smile: S(`M${100 - 11} ${my - 1}Q100 ${my + 6} ${100 + 11} ${my - 1}`, C.mouth, 2.6) +
      P(`M${100 - 6} ${my + 3.2}Q100 ${my + 8.6} ${100 + 6} ${my + 3.2}Q100 ${my + 6} ${100 - 6} ${my + 3.2}Z`, C.lip, ' opacity=".75"'),
    grin: P(`M${100 - 12} ${my - 2}Q100 ${my + 2} ${100 + 12} ${my - 2}Q${100 + 9} ${my + 9} 100 ${my + 9.5}Q${100 - 9} ${my + 9} ${100 - 12} ${my - 2}Z`, C.mouth) +
      P(`M${100 - 9.6} ${my - 0.6}Q100 ${my + 2.4} ${100 + 9.6} ${my - 0.6}L${100 + 8.6} ${my + 2.6}Q100 ${my + 4.8} ${100 - 8.6} ${my + 2.6}Z`, '#FFFDF7') +
      S(`M${100 - 5} ${my + 11.4}Q100 ${my + 13} ${100 + 5} ${my + 11.4}`, C.lip, 1.8, ' opacity=".8"'),
    talk: `<ellipse cx="100" cy="${my + 3}" rx="5.4" ry="5" fill="${C.mouth}"/>` + S(`M${100 - 4} ${my + 9.4}Q100 ${my + 11} ${100 + 4} ${my + 9.4}`, C.lip, 1.8, ' opacity=".8"'),
    flat: S(`M${100 - 8} ${my + 2}Q100 ${my + 0.5} ${100 + 8} ${my + 2.5}`, C.mouth, 2.6),
    focus: S(`M${100 - 7} ${my + 1}Q100 ${my + 4} ${100 + 7} ${my + 1}`, C.mouth, 2.5),
    o: `<ellipse cx="100" cy="${my + 3}" rx="4" ry="4.6" fill="${C.mouth}"/>`,
    sip: '',
  };
  out += M[o.mouth || 'smile'];
  return out;
}

/* ------------------------------------------------------------------ hats and hair */

/** Bryn's felt hat: a crown as wide as her head with a crease down the top and a pinch each side, a moss band, a wide
 *  brim that shades her brow. */
function feltHat(C) {
  return `<ellipse cx="100" cy="60" rx="52" ry="6" fill="${C.skinShade}" opacity=".32"/>` +
    P('M46 52C44 30 56 12 80 8Q90 7 100 13Q110 7 120 8C144 12 156 30 154 52Z', C.felt) +
    P('M120 8C144 12 156 30 154 52H132C134 34 130 18 120 8Z', C.feltShade) +
    // the crease down the crown and the pinches at the front
    P('M100 13Q96 24 98 36L100 38L102 36Q104 24 100 13Z', C.feltDeep, ' opacity=".55"') +
    S('M84 16Q80 24 82 34M116 16Q120 24 118 34', C.feltDeep, 2, ' opacity=".45"') +
    P('M45.6 41H154.4L154 52H46Z', C.band) + P('M132 41H154.4L154 52H132Z', '#4A5640') +
    `<ellipse cx="100" cy="54.5" rx="82" ry="11" fill="${C.feltShade}"/>` +
    `<ellipse cx="100" cy="52" rx="81" ry="8.6" fill="${C.felt}"/>` +
    P('M140 45C162 47 178 50 181 53C172 57 156 60 138 61C146 56 146 49 140 45Z', C.feltShade);
}

/** The rangers' campaign hat: a flat brim and the four-dent peak (a crown that rises to a point, pinched in at the front,
 *  the back and each side), a gold cord with a bead in their colour. The crown is as wide as the head at the brim. */
function campaignHat(c, cord, bead) {
  return `<ellipse cx="100" cy="59" rx="52" ry="6" fill="${c.skinShade}" opacity=".3"/>` +
    // the crown: wide shoulders at the brim, straight flanks, a point on top
    P('M46 52C46 42 52 34 62 28L96 3Q100 1 104 3L138 28C148 34 154 42 154 52Z', c.hat) +
    P('M104 3L138 28C148 34 154 42 154 52H128L106 6Z', c.hatShade) +
    // the four dents: the front pinch (a dark diamond under the point) and the two side dents
    P('M100 5L91 24L100 36L109 24Z', c.hatDeep, ' opacity=".5"') + P('M100 5L95 22L100 30Z', c.hatShade, ' opacity=".6"') +
    S('M97 6L70 34M103 6L130 34', c.hatDeep, 2, ' opacity=".45"') +
    P('M50 45H150L152 52H48Z', cord) +
    `<circle cx="78" cy="48.5" r="3.4" fill="${bead}"/>` +
    `<ellipse cx="100" cy="54.5" rx="76" ry="10" fill="${c.hatShade}"/><ellipse cx="100" cy="52" rx="75" ry="8" fill="${c.hat}"/>` +
    P('M136 45C158 47 172 49 176 52C167 56 152 59 136 60C142 55 142 49 136 45Z', c.hatShade);
}

/** The Outsider's straw sun hat: no uniform hat, a soft round crown as wide as her head, a floppy brim, a band in
 *  their colour. */
function sunHat(c, band) {
  return `<ellipse cx="100" cy="61" rx="52" ry="6" fill="${c.skinShade}" opacity=".3"/>` +
    P('M46 54C44 28 68 10 100 10C132 10 156 28 154 54Z', '#E3CB8A') + P('M122 13C142 20 156 34 154 54H134C136 38 132 24 122 13Z', '#C4A866') +
    P('M45.6 43H154.4L154 53H46Z', band) +
    P('M16 57C26 48 60 44 100 44C140 44 174 48 184 57C178 66 154 61 140 66C120 61 80 61 60 66C46 61 22 66 16 57Z', '#C4A866') +
    P('M18 55C28 48 60 45 100 45C140 45 172 48 182 55C172 60 142 57 100 57C58 57 28 60 18 55Z', '#E3CB8A');
}

/** Bryn's hair: the bob of hair that frames her face under the hat, a side-swept fringe, silver at one temple. */
function brynHairBack(C) {
  return P('M44 54C40 74 42 94 50 106H150C158 94 160 74 156 54C140 42 60 42 44 54Z', C.hairShade);
}
function brynHairFront(C) {
  const side = (s) => P('M47 48C44 66 44 88 49 106C54 110 60 106 61 98C59 86 59 70 62 54Z', s);
  return side(C.hair) + mirrorX(side(C.hair)) +
    P('M148 50C152 66 153 88 151 106C146 110 140 106 139 98C141 86 141 70 138 54Z', C.hairShade) +
    // the fringe: swept from her part on the right across to the left, under the brim
    P('M56 47C66 58 82 62 98 58C112 55 124 56 140 52L142 46H56Z', C.hair) +
    P('M118 50C126 54 134 54 141 51L142 46H116Z', C.hairShade) +
    `<g fill="none" stroke-linecap="round">` +
    S('M66 50C76 57 88 59 100 56', C.hairDark, 1.2, ' opacity=".55"') + S('M60 48C70 55 84 58 96 55', C.hairLight, 1.2, ' opacity=".8"') +
    S('M52 62C50 76 50 90 53 102', C.hairDark, 1.1, ' opacity=".55"') + S('M56 58C54 72 54 86 57 98', C.hairLight, 1.1, ' opacity=".75"') +
    // two silver strands at her right temple (a woman in her forties)
    S('M144 56C147 70 147 86 146 100', C.silver, 1.4, ' opacity=".95"') + S('M147 60C150 74 150 88 149 102', C.silver, 1.1, ' opacity=".8"') +
    `</g>`;
}

/** Her braid: over her right shoulder (our left), plaited, tied in ochre. */
function braid(C) {
  const pts = [[56, 100], [53, 112], [57, 122], [62, 132], [66, 140], [68, 144], [69, 148]];
  const w = (t) => 13 - t * 4;
  let out = `<path d="${lock(pts, w, { n: 24 })}" fill="${C.hair}"/>`;
  const c = chain(pts, 12);
  for (let i = 1; i < 10; i++) {
    const [x, y] = c[i];
    const s = 5.4 - i * 0.18;
    out += S(`M${f(x - s)} ${f(y - 3)}Q${f(x)} ${f(y + 1.6)} ${f(x + s)} ${f(y - 3)}`, i % 2 ? C.hairShade : C.hairDark, 1.3, ' opacity=".75"');
  }
  out += S('M54 108C56 118 60 128 65 138', C.hairLight, 1.1, ' opacity=".6"');
  out += `<g transform="rotate(-14 69 149)"><rect x="62" y="145" width="14" height="6.5" rx="3" fill="${C.tieShade}"/><rect x="62" y="144.4" width="13" height="5.4" rx="2.7" fill="${C.tie}"/></g>`;
  out += `<path d="${lock([[69, 150], [70, 155], [71, 159], [73, 163]], (t) => 8 - t * 7, { n: 8 })}" fill="${C.hair}"/>`;
  return out;
}

/** Short grey hair under a ranger's hat: what shows at the temples and over the ears. */
function rangerHair(look) {
  const H = look.hairC;
  if (look.hair === 'curls') {
    // one soft mass with a scalloped edge, and a few curl strokes in it
    const side = P('M58 54C50 52 42 56 43 63C38 66 38 73 42 76C37 80 38 87 43 89C40 94 43 100 49 100C53 104 59 102 60 97C58 84 57 68 60 56Z', H.base) +
      S('M47 64q4 -3 6 1M45 77q4 -3 6 1M47 90q4 -3 6 1', H.shade, 1.4, ' opacity=".8"') + S('M50 58q3 -2 5 1', H.light, 1.2, ' opacity=".7"');
    const back = P('M40 56C36 78 40 98 52 108H148C160 98 164 78 160 56Z', H.shade);
    return { back, front: side + mirrorX(side) };
  }
  if (look.hair === 'bob') {
    const back = P('M42 52C38 76 40 100 52 110H148C160 100 162 76 158 52Z', H.shade);
    const side = P('M47 48C44 66 45 88 50 104C55 106 60 102 60 96C58 84 58 68 62 52Z', H.base);
    return { back, front: side + mirrorX(side) + S('M52 60C50 74 51 88 54 98', H.light, 1.1, ' opacity=".8"') + S('M148 60C150 74 149 88 146 98', H.shade, 1.1, ' opacity=".7"') };
  }
  if (look.hair === 'swept') {
    // swept back from the temples and tucked behind the ears: a silver wave at each side, fuller at the nape
    const back = P('M44 56C42 74 44 92 50 102H150C156 92 158 74 156 56Z', H.shade);
    const side = P('M48 50C45 60 45 70 47 78C50 76 52 70 54 64C56 58 60 54 66 52Z', H.base);
    return { back, front: side + mirrorX(side) + S('M50 56Q51 64 49 72', H.light, 1.1, ' opacity=".8"') };
  }
  // short: a trim at the temples and over the ears
  const side = P('M48 48C46 58 46 70 48 80C52 82 56 78 57 72C56 64 57 56 60 50Z', H.base);
  return { back: '', front: side + mirrorX(side) + S('M50 54L50 74', H.light, 1, ' opacity=".8"') + S('M150 54L150 74', H.shade, 1, ' opacity=".7"') };
}

/** Facial hair on the house head, in the grown-man way: a moustache that sits under the nose, a beard that wraps the jaw. */
function facialHair(look, ey) {
  const H = look.hairC;
  const my = ey + 24;
  let out = '';
  if (look.beard) {
    out += P(`M50 84C51 100 60 116 80 120H120C140 116 149 100 150 84C146 96 136 104 124 104C118 ${my + 14} 82 ${my + 14} 76 104C64 104 54 96 50 84Z`, H.base);
    out += P(`M150 84C149 100 140 116 120 120H108C128 114 140 102 150 84Z`, H.shade);
    out += S('M64 104C70 110 78 114 88 116M112 116C122 114 130 110 136 104', H.light, 1.1, ' opacity=".7"');
  }
  if (look.moustache || look.beard) {
    const mw = look.moustache ? 17 : 13;
    out += P(`M${100 - mw} ${my - 1}C${100 - mw + 4} ${my - 8} ${100 - 5} ${my - 7} 100 ${my - 4}C${100 + 5} ${my - 7} ${100 + mw - 4} ${my - 8} ${100 + mw} ${my - 1}C${100 + mw - 6} ${my + 2} ${100 + 5} ${my} 100 ${my - 1}C${100 - 5} ${my} ${100 - mw + 6} ${my + 2} ${100 - mw} ${my - 1}Z`, H.base);
    out += P(`M100 ${my - 4}C${100 + 5} ${my - 7} ${100 + mw - 4} ${my - 8} ${100 + mw} ${my - 1}C${100 + mw - 6} ${my + 2} ${100 + 5} ${my} 100 ${my - 1}Z`, H.shade, ' opacity=".6"');
  }
  return out;
}

function glasses(ey, ex = 24) {
  const c = '#4A3B2A';
  return `<g fill="none" stroke="${c}" stroke-width="2.4"><circle cx="${100 - ex}" cy="${ey}" r="15.5"/><circle cx="${100 + ex}" cy="${ey}" r="15.5"/>` +
    `<path d="M${100 - ex + 15.5} ${ey - 2}Q100 ${ey - 7} ${100 + ex - 15.5} ${ey - 2}M${100 - ex - 15.5} ${ey - 3}L50 ${ey - 6}M${100 + ex + 15.5} ${ey - 3}L150 ${ey - 6}"/></g>` +
    `<g fill="#FFFFFF" opacity=".25"><path d="M${100 - ex - 9} ${ey - 9}l5 -3l1 2l-5 3Z"/><path d="M${100 + ex - 9} ${ey - 9}l5 -3l1 2l-5 3Z"/></g>`;
}

/* ------------------------------------------------------------------ bodies */

const TORSO = 'M80 113H120C127 113 130 119 130 127L131 176Q131 182 124 182H76Q69 182 69 176L70 127C70 119 73 113 80 113Z';
const TORSO_SHADE = 'M121 115Q130 117 130 128L131 176Q131 182 124 182H114Q120 150 121 115Z';

function legs(mode, c) {
  const leg = (x, y0, y1) => `<rect x="${x}" y="${y0}" width="13" height="${y1 - y0}" rx="4.5" fill="${c.trousers}"/>`;
  const boot = (cx, cy) => `<ellipse cx="${cx + 1}" cy="${cy + 1}" rx="12.5" ry="7" fill="${c.bootShade}"/><ellipse cx="${cx}" cy="${cy}" rx="12" ry="6.6" fill="${c.boot}"/>` +
    `<path d="M${cx - 12} ${cy + 2}Q${cx} ${cy + 8} ${cx + 12} ${cy + 2}" fill="none" stroke="${c.sole}" stroke-width="2.4" stroke-linecap="round"/>`;
  if (mode === 'none') return '';
  if (mode === 'stride') {
    // one foot forward and out, the other planted: a step onto the path
    return leg(83, 176, 196) + `<rect x="105" y="176" width="13" height="23" rx="4.5" fill="${c.trousersShade}"/>` + boot(110, 200.5) + boot(87, 196.5);
  }
  if (mode === 'kneel') {
    // front on, one knee up (our left) and one knee on the ground (our right), the upper body dropped by 16
    return `<g transform="rotate(-18 128 202)"><ellipse cx="129" cy="203" rx="9" ry="5" fill="${c.sole}"/><ellipse cx="128" cy="202" rx="8" ry="4.2" fill="${c.bootShade}"/></g>` +
      `<rect x="81" y="192" width="14" height="10" rx="4.5" fill="${c.trousersShade}"/>` + boot(88, 203) +
      `<ellipse cx="88" cy="193" rx="10" ry="7" fill="${c.trousers}"/><ellipse cx="86" cy="191" rx="5" ry="3" fill="#FFFFFF" opacity=".12"/>` +
      `<ellipse cx="114" cy="202" rx="12" ry="6" fill="${c.trousersShade}"/><ellipse cx="113" cy="200.5" rx="11" ry="5.4" fill="${c.trousers}"/>`;
  }
  if (mode === 'sit') {
    // sitting on something at hip height: two knees toward us, short shins, boots on the ground
    return `<ellipse cx="88" cy="190" rx="10.5" ry="7" fill="${c.trousers}"/><ellipse cx="112" cy="190" rx="10.5" ry="7" fill="${c.trousers}"/>` +
      `<ellipse cx="114" cy="191" rx="8" ry="5" fill="${c.trousersShade}" opacity=".7"/>` +
      leg(82, 192, 200) + leg(105, 192, 200) + boot(88, 202) + boot(112, 202);
  }
  return leg(83, 176, 199) + leg(104, 176, 199) + `<rect x="112" y="176" width="5" height="23" rx="2.5" fill="${c.trousersShade}"/>` + boot(88, 201) + boot(112, 201);
}

const DROP = { kneel: 16, sit: 10 };

/* ------------------------------------------------------------------ the people */

const tone3 = (base, shade, light) => ({ base, shade, light });

export const BRYN = {
  key: 'bryn', C: BRYN_C, lid: 0.14, freckles: true, eyeY: 83,
  sleeve: { upper: BRYN_C.shell, upperShade: BRYN_C.shellShade, fore: BRYN_C.shell, foreShade: BRYN_C.shellShade, w: 12 },
  legsC: BRYN_C,
};

function rangerLook(role, o) {
  const r = ROLE[role];
  const C = {
    skin: o.skin[0], skinShade: o.skin[1], nose: o.skin[2], blush: '#C8735A', iris: o.iris || '#5A4632', irisDark: '#3E2E20',
    lash: '#3A2A20', brow: o.hairC.shade, mouth: '#6E2A22', lip: '#A65A48',
    hat: UNIFORM.hat, hatShade: UNIFORM.hatShade, hatDeep: UNIFORM.hatDeep,
  };
  const jacket = o.jacket; // the Outsider wears a jacket, not the uniform shirt
  return {
    key: role, role, C, older: true, male: !!o.male, lid: o.male ? 0.2 : 0.18, eyeY: 83, blushOpacity: 0.1,
    hair: o.hair, hairC: o.hairC, studs: o.studs, beard: o.beard, moustache: o.moustache, glasses: o.glasses, browW: o.male ? 4.6 : 3.8,
    own: r, jacket,
    sleeve: jacket
      ? { upper: r.base, upperShade: r.shade, fore: r.base, foreShade: r.shade, w: 11.5 }
      : { upper: UNIFORM.shirt, upperShade: UNIFORM.shirtShade, fore: UNIFORM.shirt, foreShade: UNIFORM.shirtShade, w: 11.5 },
    legsC: { trousers: UNIFORM.trousers, trousersShade: UNIFORM.trousersShade, boot: UNIFORM.boot, bootShade: UNIFORM.bootShade, sole: UNIFORM.sole },
    hatKind: o.sunHat ? 'sun' : 'campaign',
  };
}

export const RANGERS = {
  // The Contrarian: a tall-browed man with a full silver moustache and heavy brows, fair skin; plum vest
  contrarian: rangerLook('contrarian', { male: true, skin: ['#EBBE9C', '#BE8C68', '#D9A27E'], iris: '#4E6A80', hair: 'short', hairC: tone3('#D6D1C8', '#A9A398', '#F2EFEA'), moustache: true }),
  // The First Principles Thinker: a woman with a grey bob and round glasses, warm light skin; ochre vest
  'first-principles': rangerLook('first-principles', { skin: ['#E8BC90', '#BC8A5E', '#D3A274'], iris: '#4A3A2A', hair: 'bob', hairC: tone3('#A8A6A2', '#7E7C78', '#C8C6C2'), glasses: true }),
  // The Expansionist: a broad man with a short white beard, deep brown skin; glacier-blue vest
  expansionist: rangerLook('expansionist', { male: true, skin: ['#8A5A3B', '#653E27', '#77492E'], iris: '#3E2A1C', hair: 'short', hairC: tone3('#ECE9E3', '#C4BFB6', '#FFFFFF'), beard: true }),
  // The Outsider: a woman with salt-and-pepper curls under a straw sun hat, medium brown skin; a sand jacket, not the uniform
  outsider: rangerLook('outsider', { skin: ['#B67B52', '#8E5A36', '#A26A42'], iris: '#3E2A1C', hair: 'curls', hairC: tone3('#8E8A84', '#5E5A55', '#C8C4BC'), sunHat: true, jacket: true }),
  // The Executor: a woman with silver hair swept back behind her ears, warm tan skin, gold studs; moss vest and a pack
  executor: rangerLook('executor', { skin: ['#C98F63', '#9C653F', '#B67C52'], iris: '#3E2A1C', hair: 'swept', hairC: tone3('#DCD8D0', '#A9A398', '#F6F4F0'), studs: true }),
};

/** In the anonymous review every ranger wears the same grey-blue, hat to boots, with no gold and no colour of their own. */
export function anonymous(look) {
  const C = { ...look.C, hat: ANON.base, hatShade: ANON.shade, hatDeep: ANON.deep };
  return {
    ...look, C, anon: true, hatKind: 'campaign', jacket: true, own: { base: ANON.base, shade: ANON.shade },
    sleeve: { upper: ANON.base, upperShade: ANON.shade, fore: ANON.base, foreShade: ANON.shade, w: 11.5 },
    legsC: { trousers: ANON.shade, trousersShade: ANON.deep, boot: '#4E5A66', bootShade: '#3C4650', sole: '#2E363E' },
  };
}

/* ------------------------------------------------------------------ torsos */

function brynTorso(C) {
  return P(TORSO, C.shell) + P(TORSO_SHADE, C.shellShade) +
    P('M69 171H131V176Q131 182 124 182H76Q69 182 69 176Z', C.shellDeep) +
    // stand-up collar
    P('M84 110Q100 121 116 110L118 119Q100 131 82 119Z', C.shellShade) + P('M84 110Q100 119 116 110L116 114Q100 125 84 114Z', C.shell) +
    S('M100 124V171', C.shellDeep, 1.6) + `<rect x="97.6" y="127" width="4.8" height="8" rx="1.6" fill="${C.zip}"/>` +
    // chest pocket with its flap
    `<rect x="106" y="136" width="15" height="12" rx="2.4" fill="${C.shellShade}"/><rect x="106" y="136" width="15" height="4.4" rx="1.6" fill="${C.shellDeep}"/>`;
}

function rangerTorso(look) {
  const r = look.own;
  if (look.jacket) {
    return P(TORSO, r.base) + P(TORSO_SHADE, r.shade) +
      P('M88 112L100 128L112 112L116 117L100 134L84 117Z', r.shade) + S('M100 132V178', r.shade, 1.6) +
      (look.anon ? '' : `<rect x="104" y="140" width="14" height="11" rx="2" fill="${r.shade}"/>`) +
      (look.anon ? '' : badge(112, 146));
  }
  return P(TORSO, UNIFORM.shirt) + P(TORSO_SHADE, UNIFORM.shirtShade) +
    // the vest in their own colour, open at the neck over the uniform shirt
    P('M70 127C70 119 73 113 80 113H90L100 142L110 113H120C127 113 130 119 130 127L131 176Q131 182 124 182H76Q69 182 69 176Z', r.base) +
    P('M121 115Q130 117 130 128L131 176Q131 182 124 182H114Q120 150 121 115Z', r.shade) +
    P('M88 112L100 124L112 112L114 117L100 131L86 117Z', UNIFORM.shirtShade) + P('M88 112L100 122L112 112L111 115L100 126L89 115Z', UNIFORM.shirt) +
    S('M100 142V178', r.shade, 1.4) + badge(113, 148) + `<rect x="80" y="145" width="12" height="3.6" rx="1.4" fill="${GOLD.base}"/>`;
}

function badge(x, y) {
  return `<g transform="translate(${x} ${y})"><path d="M-5.5 -6H5.5V0Q5.5 5 0 7.5Q-5.5 5 -5.5 0Z" fill="${GOLD.shade}" transform="translate(.7 .7)"/>` +
    `<path d="M-5.5 -6H5.5V0Q5.5 5 0 7.5Q-5.5 5 -5.5 0Z" fill="${GOLD.base}"/><path d="M0 -3L1.6 0.6H-1.6Z" fill="${GOLD.shade}"/></g>`;
}

/* ------------------------------------------------------------------ props held or worn */

/** Bryn's walking pole, standing in her fist at (x, y), its foot on the ground at about y 206. */
export function pole(x, yTop = 70, yFoot = 205, gripY = null) {
  const gy = gripY ?? yTop + 6;
  return `<rect x="${x - 2.6}" y="${yTop}" width="5.2" height="${yFoot - yTop}" rx="2.4" fill="#6B5236"/><rect x="${x + 0.6}" y="${yTop}" width="2" height="${yFoot - yTop}" rx="1" fill="#4E3B26"/>` +
    `<ellipse cx="${x}" cy="${yTop + 1}" rx="3.4" ry="2.4" fill="#8A6A45"/>` +
    `<rect x="${x - 3.6}" y="${gy - 8}" width="7.2" height="16" rx="3" fill="${BRYN_C.zip}"/><rect x="${x + 0.8}" y="${gy - 8}" width="2.8" height="16" rx="1.4" fill="${BRYN_C.tieShade}"/>` +
    `<rect x="${x - 2}" y="${yFoot - 5}" width="4" height="6" rx="1.5" fill="#3E2E1E"/>`;
}

/** The coil of rope slung over her left shoulder, seen behind her on our right. */
function ropeBehind(C) {
  return `<ellipse cx="134" cy="150" rx="15" ry="22" fill="none" stroke="${C.ropeShade}" stroke-width="7"/>` +
    `<ellipse cx="133" cy="149" rx="15" ry="22" fill="none" stroke="${C.rope}" stroke-width="5.6"/>` +
    S('M121 136l5 3M121 160l5 -3', C.ropeShade, 1.6);
}
function ropeSling(C) {
  return S('M118 114L80 172', C.ropeShade, 5.2) + S('M117.4 113.4L79.4 171.4', C.rope, 4) + S('M108 128l3 2M98 144l3 2M88 160l3 2', C.ropeShade, 1.2);
}

/** The Executor's pack: the bag behind the shoulders and the two straps in front. */
function packBehind(r) {
  return `<rect x="62" y="104" width="76" height="70" rx="16" fill="#4A3B2A"/><rect x="62" y="104" width="76" height="20" rx="10" fill="#5A4836"/>` +
    `<rect x="70" y="96" width="60" height="14" rx="7" fill="${r.shade}"/><rect x="70" y="96" width="60" height="7" rx="3.5" fill="${r.base}"/>`;
}
function packStraps() {
  return S('M84 114L86 170', '#3E3024', 6) + S('M116 114L114 170', '#3E3024', 6) + S('M85 150H115', '#3E3024', 3);
}

function binoculars() {
  const barrel = (x) => `<rect x="${x}" y="-10" width="11" height="20" rx="4" fill="#2E363E"/><rect x="${x}" y="-10" width="11" height="20" rx="4" fill="#3E4A52" transform="translate(-.8 -.8)"/>` +
    `<rect x="${x + 1}" y="-13" width="7.4" height="5" rx="2" fill="#55626C"/>` +
    `<ellipse cx="${x + 5.2}" cy="9" rx="4.4" ry="2.4" fill="#1E262C"/><ellipse cx="${x + 4.2}" cy="8.4" rx="1.6" ry=".8" fill="#A9C4D4"/>`;
  return S('M84 113Q90 134 92 141M116 113Q110 134 108 141', '#3E3024', 2) +
    `<g transform="translate(100 150)">${barrel(-13)}${barrel(2.4)}<rect x="-3" y="-6" width="6.4" height="8" rx="2" fill="#2E363E"/></g>`;
}

/** A sheet held up, its blank back toward us. Local centre (0, 0). */
export function sheetBack(w = 30, h = 38) {
  return `<rect x="${-w / 2 + 1.2}" y="${-h / 2 + 1.4}" width="${w}" height="${h}" rx="2" fill="#CFC8B6"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="2" fill="#F4EFE2"/>` +
    `<path d="M${w / 2 - 7} ${-h / 2}H${w / 2}V${h / 2}H${w / 2 - 4}Z" fill="#E4DCC8"/>`;
}

/** A folded map, its back toward us. Local: left edge x 0, width w, centre y 0. */
export function mapBack(w, h = 40) {
  let out = `<rect x="1.2" y="${-h / 2 + 1.4}" width="${w}" height="${h}" rx="2" fill="#B9AE90"/><rect x="0" y="${-h / 2}" width="${w}" height="${h}" rx="2" fill="#EDE3C8"/>`;
  for (let i = 1; i < 4; i++) out += `<rect x="${f((w * i) / 4 - 1)}" y="${-h / 2}" width="2" height="${h}" fill="#D6CAA8"/>`;
  out += `<rect x="0" y="-1" width="${w}" height="2" fill="#D6CAA8"/>`;
  return out;
}

export function hammer() {
  return `<rect x="-2.2" y="-26" width="4.4" height="34" rx="2" fill="#8A6A45"/><rect x="0.4" y="-26" width="1.8" height="34" rx=".9" fill="#6B5236"/>` +
    `<path d="M-10 -32H8L12 -27H-10Z" fill="#7E8890"/><path d="M-10 -28H12L8 -25H-10Z" fill="#5E6870"/>`;
}

export function notebookBack() {
  return `<rect x="-11" y="-14" width="22" height="28" rx="2.6" fill="#4E3B26"/><rect x="-11" y="-14" width="22" height="28" rx="2.6" fill="#6B5236" transform="translate(-1 -1)"/>` +
    `<rect x="-12" y="-4" width="22" height="3" fill="#4E3B26"/>`;
}

export function tinCup() {
  return `<path d="M-8 -9H8L7 7Q7 9 5 9H-5Q-7 9 -7 7Z" fill="#B9C0C4"/><path d="M3 -9H8L7 7Q7 9 5 9H2Z" fill="#8E979C"/>` +
    `<ellipse cx="0" cy="-9" rx="8" ry="2" fill="#8E979C"/><path d="M8 -5Q14 -4 13 1Q12 5 7 4" fill="none" stroke="#8E979C" stroke-width="2.4"/>` +
    `<path d="M-4 -2l2 1" stroke="#8E979C" stroke-width="1"/>`;
}

export function stone(rx = 13, ry = 8, c = '#C9C6BC', sh = '#A7A396') {
  return `<ellipse cx="1" cy="1.6" rx="${rx}" ry="${ry}" fill="${sh}"/><ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="${c}"/>` +
    `<ellipse cx="${f(rx * 0.3)}" cy="${f(ry * 0.35)}" rx="${f(rx * 0.6)}" ry="${f(ry * 0.45)}" fill="${sh}" opacity=".45"/>`;
}

/* ------------------------------------------------------------------ the figure */

/**
 * figure(who, pose): one whole drawing, in the door box.
 * pose: {
 *   legs: 'stand' | 'stride' | 'kneel' | 'sit' | 'none',
 *   tilt: head turn in degrees about the neck,
 *   face: { eyes, brows, mouth, shut } or null for no face (faces drawn by the scene in frames),
 *   arms: [ { pts: [shoulder, elbow, wrist], hand: 'open'|'fist'|'point'|'none', at: [x, y, rot, scale, mirror], held, heldOver } ],
 *   behind: drawn behind everything; front: drawn over everything; shadow: false to omit
 * }
 */
export function figure(who, pose = {}) {
  const C = who.C;
  const lc = who.legsC;
  const mode = pose.legs || 'stand';
  const drop = DROP[mode] || 0;
  const isBryn = who.key === 'bryn';
  let back = '', torso = '', headBack = '', head = '', overTorso = '';

  if (isBryn) {
    back += pose.rope ? ropeBehind(C) : '';
    headBack = brynHairBack(C);
    torso = brynTorso(C) + (pose.rope ? ropeSling(C) : '') + braid(C);
    head = brynHairFront(C) + (pose.hat === false ? '' : feltHat(C));
  } else {
    const hair = rangerHair(who);
    if (who.key === 'executor' && !who.anon) back += packBehind(who.own);
    headBack = hair.back;
    torso = rangerTorso(who);
    if (who.key === 'executor' && !who.anon) torso += packStraps();
    if (who.key === 'outsider' && !who.anon) torso += binoculars();
    const hat = who.hatKind === 'sun' ? sunHat(C, who.own.shade) : campaignHat(C, who.anon ? ANON.deep : GOLD.base, who.anon ? ANON.deep : who.own.base);
    head = hair.front + (pose.hat === false ? '' : hat);
  }

  const faceSvg = pose.face === null ? '' : face(who, pose.face || {}) + (isBryn ? '' : facialHair(who, who.eyeY)) + (who.glasses ? glasses(who.eyeY) : '');
  const facePart = pose.faceFrames ? pose.faceFrames : faceSvg;
  const headSvg = headBack + `<path d="${HEAD}" fill="${C.skin}"/><path d="${HEAD_SHADE}" fill="${C.skinShade}" opacity=".5"/>` +
    // ears, peeking under the hair
    (who.hair === 'short' || who.hair === 'swept' ? `<ellipse cx="47" cy="86" rx="5" ry="8" fill="${C.skinShade}"/><ellipse cx="153" cy="86" rx="5" ry="8" fill="${C.skinShade}"/>` : '') +
    (who.studs ? `<circle cx="47" cy="95" r="2.4" fill="${GOLD.base}"/><circle cx="153" cy="95" r="2.4" fill="${GOLD.base}"/>` : '') +
    facePart + head;

  const arms = (pose.arms || []).map((a) => {
    let s = '';
    if (a.pts) s += limb(a.pts, { ...who.sleeve, ...(a.opts || {}) });
    if (a.held) s += a.held;
    if (a.hand && a.hand !== 'none') {
      const [x, y, r = 0, sc = 1, mir = false] = a.at;
      const h = a.hand === 'open' ? handOpen(C) : a.hand === 'point' ? handPoint(C) : a.hand === 'gripBack' ? gripBack(C) : handFist(C);
      s += `<g transform="${tf(x, y, r, mir ? -sc : sc, sc)}">${h}</g>`;
    }
    if (a.heldOver) s += a.heldOver;
    return s;
  }).join('');

  if (pose.part === 'arms') return g(drop ? `translate(0 ${drop})` : '', arms + (pose.front || ''));
  const shadow = pose.shadow === false ? '' : `<ellipse cx="100" cy="207" rx="${mode === 'kneel' || mode === 'sit' ? 40 : 44}" ry="5.5" fill="${SHADOW}" opacity=".2"/>`;
  const body = g(drop ? `translate(0 ${drop})` : '',
    (pose.behind || '') + back +
    torso + g(pose.tilt ? `rotate(${pose.tilt} 100 118)` : '', headSvg) + (pose.overTorso || '') + overTorso + (pose.part === 'body' ? '' : arms));
  return shadow + (pose.behindAll || '') + legs(mode, lc) + body + (pose.part === 'body' ? '' : (pose.front || ''));
}

/** Bryn's head alone (hair, face, hat), in the door box: for her mark. */
export function brynHead(o = {}) {
  const C = BRYN_C;
  return brynHairBack(C) + `<path d="${HEAD}" fill="${C.skin}"/><path d="${HEAD_SHADE}" fill="${C.skinShade}" opacity=".5"/>` + face(BRYN, o) + brynHairFront(C) + feltHat(C);
}

export function faceOf(who, o) {
  return face(who, o) + (who.key === 'bryn' ? '' : facialHair(who, who.eyeY)) + (who.glasses ? glasses(who.eyeY) : '');
}

/** Where a scene puts a figure: its feet (100, 207 in the door box) at (x, y), scaled by s, mirrored when flip. */
export function stand(x, y, s, inner, flip = false) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s}) translate(-100 -207)">${inner}</g>`;
}

/* ------------------------------------------------------------------ joints */

/**
 * Where the elbow (or knee) goes for a limb from a to c with bone lengths l1 and l2, bending to the side given by
 * bend (+1 or -1). If the reach is too long the limb is straight.
 */
export function ik(a, c, l1, l2, bend = 1) {
  const dx = c[0] - a[0], dy = c[1] - a[1];
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const x = (d * d + l1 * l1 - l2 * l2) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
  return [a[0] + ux * x - uy * h * bend, a[1] + uy * x + ux * h * bend];
}

/* ------------------------------------------------------------------ Bryn in profile, facing right */

/**
 * side(pose): Bryn seen from the side, facing right, in the door box. The same head, the same hat and shell, one big
 * cartoon eye, her braid down her back, a daypack. Used for her walk and her kayak.
 * pose: { legs: [[hip, knee, foot], [hip, knee, foot]] near then far, or null (in the kayak),
 *         arms: { near: { pts, hand: [x, y, rot] }, far: { pts, hand } }, bob, face: { eyes, mouth, shut },
 *         heldFar, heldNear: things drawn with each hand }
 */
export function side(pose = {}) {
  const C = BRYN_C;
  const bob = pose.bob || 0;
  const sleeve = { upper: C.shell, upperShade: C.shellShade, fore: C.shell, foreShade: C.shellShade, w: 12 };
  const sleeveFar = { upper: C.shellShade, upperShade: C.shellDeep, fore: C.shellShade, foreShade: C.shellDeep, w: 12 };
  const fist = (x, y, r, dark) => `<g transform="${tf(x, y, r, 0.92)}">${handFist(dark ? { skin: C.skinShade, skinShade: '#9A6240' } : C)}</g>`;
  const leg = ([h, k, ft], far) => {
    const col = far ? C.trousersShade : C.trousers;
    const sh = far ? '#5A5E3E' : C.trousersShade;
    const ang = ft[2] || 0;
    return limb([h, k, [ft[0], ft[1] - 3]], { upper: col, upperShade: sh, fore: col, foreShade: sh, w: 13 }) +
      `<g transform="${tf(ft[0] + 4, ft[1], ang)}"><ellipse cx="1" cy="1" rx="12.5" ry="6.4" fill="${far ? '#3A2818' : C.bootShade}"/><ellipse cx="0" cy="0" rx="12" ry="6" fill="${far ? C.bootShade : C.boot}"/>` +
      `<path d="M-12 2.4Q0 8 12 2.4" fill="none" stroke="${C.sole}" stroke-width="2.4" stroke-linecap="round"/></g>`;
  };
  let out = '';
  if (pose.shadow !== false) out += `<ellipse cx="100" cy="207" rx="38" ry="5" fill="${SHADOW}" opacity=".2"/>`;
  if (pose.legs) out += leg(pose.legs[1], true) + leg(pose.legs[0], false);
  const far = pose.arms?.far;
  const near = pose.arms?.near;
  let up = '';
  // far arm, behind the body
  if (far) up += limb(far.pts, sleeveFar) + (far.held || '') + (far.hand ? fist(...far.hand, true) : '');
  // daypack on her back
  if (pose.pack !== false) up += `<rect x="60" y="116" width="26" height="54" rx="9" fill="#55593C"/><rect x="60" y="116" width="26" height="54" rx="9" fill="#6E7350" transform="translate(-1.5 -1.5)"/><rect x="62" y="134" width="18" height="12" rx="3" fill="#55593C"/>`;
  // torso
  up += P('M86 113H114C121 113 124 119 124 127L125 176Q125 182 119 182H81Q75 182 75 176L76 127C76 119 79 113 86 113Z', C.shell) +
    P('M114 115Q124 117 124 128L125 176Q125 182 119 182H110Q116 150 114 115Z', C.shellShade) +
    P('M75 171H125V176Q125 182 119 182H81Q75 182 75 176Z', C.shellDeep) +
    S('M121 124V171', C.shellDeep, 1.6) + P('M96 110Q108 118 120 110L121 118Q108 128 95 118Z', C.shellShade) +
    S('M84 118L84 170', '#4A4D33', 4);
  // her braid, down her back over the pack
  up += `<path d="${lock([[66, 96], [60, 106], [58, 118], [58, 128], [58, 140], [60, 150], [62, 156]], (t) => 12 - t * 4, { n: 20 })}" fill="${C.hair}"/>`;
  const bc = chain([[66, 96], [60, 106], [58, 118], [58, 128], [58, 140], [60, 150], [62, 156]], 10);
  for (let i = 1; i < 9; i++) up += S(`M${f(bc[i][0] - 5)} ${f(bc[i][1] - 3)}Q${f(bc[i][0])} ${f(bc[i][1] + 1.6)} ${f(bc[i][0] + 5)} ${f(bc[i][1] - 3)}`, i % 2 ? C.hairShade : C.hairDark, 1.3, ' opacity=".75"');
  up += `<rect x="55" y="155" width="13" height="5.4" rx="2.7" fill="${C.tie}"/><path d="${lock([[62, 160], [61.5, 163], [61, 166], [60, 170]], (t) => 7 - t * 6, { n: 6 })}" fill="${C.hair}"/>`;
  // head: the house head, hair at the back, one eye, the nose past the front edge
  const o = pose.face || {};
  const eyeSvg = o.shut
    ? at(126, 83, 0, 0.92, `<ellipse rx="13" ry="13.5" fill="${C.skin}"/>${eyeShut(C)}`)
    : at(126, 83, 0, 0.92, eye(C, { dx: 3, dy: 1, lid: 0.14, ...o.eyes }));
  const mouth = o.mouth === 'grin'
    ? P('M134 104Q143 106 150 103Q148 111 141 112Q136 111 134 104Z', C.mouth) + P('M135.6 104.6Q143 106.4 149 103.6L148.4 106Q142 108 136.4 107Z', '#FFFDF7')
    : o.mouth === 'puff' ? `<ellipse cx="146" cy="106" rx="3" ry="3.4" fill="${C.mouth}"/>`
      : S('M134 104Q142 110 150 104', C.mouth, 2.6);
  let head = P('M44 54C40 74 42 96 52 108L70 104C62 90 60 70 64 54Z', C.hairShade) +
    `<path d="${HEAD}" fill="${C.skin}"/><path d="${HEAD_SHADE}" fill="${C.skinShade}" opacity=".5"/>` +
    `<ellipse cx="88" cy="88" rx="7" ry="9" fill="${C.skinShade}"/><ellipse cx="87" cy="87" rx="5" ry="7" fill="${C.nose}"/>` +
    P('M48 48C46 64 46 84 52 100C58 102 64 98 66 92C70 80 76 66 86 52Z', C.hair) +
    S('M54 56C52 70 52 84 56 96', C.hairLight, 1.1, ' opacity=".75"') + S('M60 54C58 68 58 82 61 92', C.silver, 1.2, ' opacity=".9"') +
    `<ellipse cx="132" cy="102" rx="8" ry="4.6" fill="${C.blush}" opacity=".16"/>` +
    P('M146 88Q158 92 157 99Q155 103 146 101Z', C.nose) + P('M152 99Q156 100 157 99Q155 103 146 101Z', C.skinShade, ' opacity=".5"') +
    S('M120 104Q123 109 121 113', C.skinShade, 1.3, ' opacity=".45"') +
    eyeSvg + S('M114 62Q126 57 139 62', C.brow, 3.8) + mouth +
    P('M118 48C126 56 138 58 150 54L150 46H114Z', C.hair) +
    // the hat in profile: crown, band, brim
    `<ellipse cx="104" cy="60" rx="52" ry="6" fill="${C.skinShade}" opacity=".3"/>` +
    P('M46 52C44 30 56 12 80 8Q90 7 100 13Q110 7 120 8C144 12 156 30 154 52Z', C.felt) + P('M120 8C144 12 156 30 154 52H132C134 34 130 18 120 8Z', C.feltShade) +
    S('M84 16Q80 24 82 34M116 16Q120 24 118 34', C.feltDeep, 2, ' opacity=".45"') +
    P('M45.6 41H154.4L154 52H46Z', C.band) + `<ellipse cx="104" cy="54" rx="86" ry="7.5" fill="${C.feltShade}"/><ellipse cx="104" cy="52.4" rx="85" ry="5.6" fill="${C.felt}"/>`;
  up += g(pose.tilt ? `rotate(${pose.tilt} 104 118)` : '', head);
  // near arm, in front of the body
  if (near) up += limb(near.pts, sleeve) + (near.held || '') + (near.hand ? fist(...near.hand) : '') + (near.heldOver || '');
  out += g(bob ? `translate(0 ${bob})` : '', up);
  return out + (pose.front || '');
}

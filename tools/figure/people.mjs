/**
 * tools/figure/people.mjs: Bryn and her council of five, indoors, on the shared WilsonWorks figure rig (rig.mjs, the
 * copy Sadie and Aaron are drawn from: the house head, the big eye, the hands of three fingers and a thumb).
 *
 * The owner, 2026-12-23: "She is pretty weird looking from every angle". So: hats off indoors, a face with nothing over
 * it, and nobody in profile. Everyone here is drawn front on, from the table up, and turns by the tilt of the head and
 * the look of the eyes.
 *
 * Local box: the door box, 200 by 220. Head x 48 to 152, y 22 to 118; shoulders at y 127; the table cuts the figure at
 * about y 166. body() goes behind the table and reach() (forearms, hands and what they hold) goes over it.
 */
import { arm, at, chain, eye, eyeShut, f, handOpen, HEAD, HEAD_SHADE, lock } from './rig.mjs';
import { edge, hold, rest } from './hands.mjs';

export { HEAD };
export const SHADOW = '#2A1D14';

const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`;
const S = (d, stroke, w, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"${extra}/>`;
const mirror = (inner) => `<g transform="translate(200 0) scale(-1 1)">${inner}</g>`;
/** The rig's arm writes a style attribute for its forearm pivot; the scenes' contract allows none. */
const clean = (s) => s.replace(/ style="[^"]*"/g, '').replace(/ class=""/g, '');

export const BRYN = {
  key: 'bryn', eyeX: 23, eyeY: 82, eyeScale: 0.98, browW: 3.4, freckles: true, blush: 0.24,
  C: {
    skin: '#EDB58F', skinShade: '#CC9068', nose: '#DB9A72', blush: '#E07F6A', freckle: '#B9774F',
    hair: '#8C4B2A', hairShade: '#6B361D', hairDark: '#4C2613', hairLight: '#BE7C4C',
    iris: '#7A6A34', irisDark: '#54471F', lash: '#3A2216', brow: '#6B391F', mouth: '#7A2E26', lip: '#B5604C',
  },
  knit: { base: '#F1E7D2', shade: '#D2C2A2', line: '#BFAD8A' }, vest: { base: '#C8432F', shade: '#9E3221', deep: '#76241A' },
  arm: { base: '#F1E7D2', shade: '#CBBA98' },
};

const UNI = { base: '#D3C08F', shade: '#AC9768', deep: '#8A7750' };
const GOLD = { base: '#D9A441', shade: '#A87B26' };
const hair = (base, shade, light) => ({ hair: base, hairShade: shade, hairDark: shade, hairLight: light });
const who = (key, role, skin, H, o) => ({
  key, eyeX: 23, eyeY: 81, eyeScale: 0.88, browW: o.male ? 4.6 : 3.8, older: true, blush: 0.12, ...o,
  C: { skin: skin[0], skinShade: skin[1], nose: skin[2], blush: '#C8735A', iris: o.iris || '#5A4632', irisDark: '#3A2A1C', lash: '#3A2A20', brow: H.hairShade, mouth: '#6E2A22', lip: '#A65A48', ...H },
  vest: role, arm: { base: UNI.base, shade: UNI.shade },
});

/** The five, each a different person: colour, hair, face. None wears red: red is Bryn's. */
export const RANGERS = {
  contrarian: who('contrarian', { base: '#6B5B95', shade: '#53467A' }, ['#EBBE9C', '#C08E6A', '#D9A27E'], hair('#D9D4CB', '#A9A398', '#F5F2ED'), { male: true, cut: 'crop', moustache: true, iris: '#4E6A80' }),
  'first-principles': who('first-principles', { base: '#D9992F', shade: '#AE7820' }, ['#E9BF95', '#BF8E62', '#D5A678'], hair('#A9A7A4', '#7C7A77', '#D0CECB'), { cut: 'bob', glasses: true, iris: '#4A3A2A' }),
  expansionist: who('expansionist', { base: '#4F8FB8', shade: '#3A7096' }, ['#8A5A3B', '#653E27', '#77492E'], hair('#ECE9E3', '#BFBAB1', '#FFFFFF'), { male: true, cut: 'close', beard: true, iris: '#3E2A1C' }),
  outsider: who('outsider', { base: '#D8BE8A', shade: '#B2986A' }, ['#B67B52', '#8E5A36', '#A26A42'], hair('#6E655E', '#4C443E', '#A39A92'), { cut: 'curls', iris: '#3E2A1C', scarf: true }),
  executor: who('executor', { base: '#5F7F4A', shade: '#4A6438' }, ['#C98F63', '#9C653F', '#B67C52'], hair('#DCD8D0', '#A9A398', '#F8F6F2'), { cut: 'swept', studs: true, iris: '#3E2A1C' }),
};

/* ------------------------------------------------------------------ faces */

/** o: eyes { dx, dy, lid }, brows calm|up|focus|doubt|soft|worry, mouth smile|warm|grin|talk|flat|o|sip, shut */
export function face(w, o = {}) {
  const C = w.C, ex = w.eyeX, ey = w.eyeY, sc = w.eyeScale, L = 100 - ex, R = 100 + ex, my = ey + 25;
  const lid = o.eyes?.lid ?? (w.older ? 0.12 : 0);
  const E = (x) => o.shut ? at(x, ey, 0, sc, eyeShut(C, w.male)) : at(x, ey, 0, sc, eye(C, { dx: 0, dy: 1, ...o.eyes, lid, male: !!w.male, lash: false }));
  let s = `<g fill="${C.blush}" opacity="${w.blush}"><ellipse cx="${L - 11}" cy="${ey + 19}" rx="9" ry="5.4"/><ellipse cx="${R + 11}" cy="${ey + 19}" rx="9" ry="5.4"/></g>`;
  if (w.freckles) s += `<g fill="${C.freckle}" opacity=".42">${[[-37, 16], [-31, 19], [-41, 21], [31, 16], [37, 20], [41, 15]].map(([dx, dy]) => `<circle cx="${100 + dx}" cy="${ey + dy}" r="1.1"/>`).join('')}</g>`;
  s += `<ellipse cx="100.900" cy="${ey + 14}" rx="5.200" ry="4" fill="${C.skinShade}" opacity=".55"/><ellipse cx="100" cy="${ey + 13}" rx="5.200" ry="4" fill="${C.nose}"/>`;
  if (w.older) s += S(`M${L - 9} ${ey + 13}Q${L} ${ey + 16} ${L + 8} ${ey + 13}M${R - 8} ${ey + 13}Q${R} ${ey + 16} ${R + 9} ${ey + 13}`, C.skinShade, 1.4, ' opacity=".6"');
  s += E(L) + E(R);
  const by = ey - (w.older ? 18.5 : 20);
  const B = {
    calm: [[-12, 2, 0, -4, 12, 1], [-12, 1, 0, -4, 12, 2]], up: [[-12, -2, 0, -9, 12, -3], [-12, -3, 0, -9, 12, -2]],
    soft: [[-12, 3, 0, -3, 12, -1], [-12, -1, 0, -3, 12, 3]], focus: [[-12, 1, 0, -3, 12, 1.5], [-12, 1.5, 0, -3, 12, 1]],
    doubt: [[-12, 2, 0, -2, 12, 1.5], [-12, -4, 0, -10, 12, -4]], worry: [[-12, 2, 0, -4, 12, -4], [-12, -4, 0, -4, 12, 2]],
  }[o.brows || 'calm'];
  const br = (x, [a, b, c, d, e, g]) => S(`M${x + a} ${f(by + b)}Q${x + c} ${f(by + d)} ${x + e} ${f(by + g)}`, C.brow, w.browW);
  s += br(L, B[0]) + br(R, B[1]);
  const M = {
    smile: S(`M87.500 ${my - 1.500}Q100 ${my + 11.500} 112.500 ${my - 1.500}`, C.mouth, 2.6),
    warm: P(`M88 ${my - 1}Q100 ${my + 3} 112 ${my - 1}Q109 ${my + 9} 100 ${my + 9.500}Q91 ${my + 9} 88 ${my - 1}Z`, C.mouth) + P(`M90.600 ${my + 0.400}Q100 ${my + 3.400} 109.400 ${my + 0.400}L108 ${my + 3.600}Q100 ${my + 5.800} 92 ${my + 3.600}Z`, '#FFFDF7'),
    talk: P(`M93 ${my}Q100 ${my - 1.500} 107 ${my}Q107 ${my + 8} 100 ${my + 8}Q93 ${my + 8} 93 ${my}Z`, C.mouth) + P(`M94.500 ${my + 0.600}Q100 ${my - 0.600} 105.500 ${my + 0.600}L105 ${my + 2.400}H95Z`, '#FFFDF7'),
    flat: S(`M91 ${my + 2.500}Q100 ${my + 5} 109 ${my + 2.500}`, C.mouth, 2.6),
    o: `<ellipse cx="100" cy="${my + 3}" rx="4" ry="4.600" fill="${C.mouth}"/>`,
    sip: '',
  };
  M.grin = M.warm;
  return s + M[o.mouth || 'smile'];
}

/* ------------------------------------------------------------------ hair: [behind the head, over it] */

function brynHair(C) {
  const back = P('M40 74C32 28 60 2 101 2C144 2 169 30 160 74C159 86 155 96 146 103L60 112C47 104 41 90 40 74Z', C.hairShade);
  let s = '';
  // the lock that frames her face and runs down into the braid, our left
  s += P('M47 60C40 74 40 92 46 106C50 114 60 116 65 110C58 100 55 88 56 74C57 66 55 58 47 60Z', C.hair) + S('M46.500 72C45 86 47 98 52 107', C.hairLight, 1.8, ' opacity=".75"') + S('M53 70C51 84 53 98 59 109', C.hairDark, 1.2, ' opacity=".5"');
  // the other side falls over her ear too, down to the jaw: no ear shows
  s += P('M152 56C161 70 162 92 154 105C151 110 146 113 141 112C146 103 148 90 147 76C147 68 148 60 152 56Z', C.hairShade) + S('M153 74C155 87 153 99 147 108', C.hairDark, 1.2, ' opacity=".5"');
  // the crown: parted on our right, swept low across the brow to our left
  s += P('M44 80C34 34 60 4 101 4C142 4 166 32 157 78C156 66 151 55 143 47C136 40 127 35 118 33C106 45 82 53 63 52C54 57 48 68 44 80Z', C.hair) +
    P('M118 33C127 35 136 40 143 47C151 55 156 66 157 78C164 38 146 12 118 6C126 14 125 25 118 33Z', C.hairShade) +
    S('M118 33C121 24 119 14 112 7', C.hairDark, 1.7, ' opacity=".6"') +
    S('M60 48C80 48 101 41 112 30', C.hairDark, 1.3, ' opacity=".5"') + S('M54 44C74 44 97 37 109 23', C.hairLight, 2.4, ' opacity=".9"') + S('M55 36C70 36 91 30 103 17', C.hairLight, 1.5, ' opacity=".65"') +
    S('M60 29C72 28 86 23 95 13', C.hairDark, 1.2, ' opacity=".4"') + S('M126 38C138 42 147 51 151 62M128 26C142 32 151 42 154 54', C.hairDark, 1.3, ' opacity=".5"') + S('M132 18C143 24 151 34 154 44', C.hair, 1.8, ' opacity=".9"');
  return [back, s];
}

/** The braid, over her shoulder, tied in ochre. */
function braid(C) {
  const pts = [[58, 104], [56, 114], [62, 122], [70, 130], [77, 137], [80, 144], [81, 151]];
  let s = `<path d="${lock(pts, (t) => 16 - t * 4.5, { n: 24 })}" fill="${C.hairShade}"/>`;
  const c = chain(pts, 9);
  for (let i = 0; i < 9; i++) {
    const [x, y] = c[i], k = 7.6 - i * 0.3, l = i % 2 ? -1 : 1;
    s += `<ellipse cx="${f(x - l * 2.600)}" cy="${f(y)}" rx="${f(k * 0.72)}" ry="${f(k * 0.52)}" transform="rotate(${l * 34 - 6} ${f(x - l * 2.600)} ${f(y)})" fill="${C.hair}"/>` + S(`M${f(x - l * 5.600)} ${f(y - l * 1.800)}q${l * 3} ${f(1)} ${f(l * 5.400)} ${f(l * 2.600)}`, C.hairLight, 1.1, ' opacity=".7"');
  }
  return s + P('M76.500 151C73 158 74 164 71 170Q75 169 77 167Q79 171 81 171Q83 170 84 167Q87 169 90 168C87 163 88 157 86 151Z', C.hair) + S('M79 155Q77 161 77.500 166M83 155Q83.500 161 83 166', C.hairDark, 1.1, ' opacity=".55"') + `<rect x="75.500" y="148.500" width="11.500" height="5.600" rx="2.600" fill="#A87B26"/><rect x="75.500" y="148" width="10.800" height="4.400" rx="2.200" fill="#E0A643"/>`;
}

function rangerHair(w) {
  const C = w.C;
  const crown = P('M45 74C38 34 62 9 100 9C140 9 163 36 155 74C152 60 146 50 136 46C116 42 84 42 64 46C54 50 48 60 45 74Z', C.hair) + P('M136 46C146 50 152 60 155 74C162 40 146 16 118 11C132 20 138 32 136 46Z', C.hairShade);
  if (w.cut === 'crop') { // short and silver, combed over, thin at the temples
    return ['', P('M46 72C42 42 60 16 96 15C134 13 160 38 154 72C151 64 149 58 145 54C140 46 134 42 126 41C104 46 82 46 66 40C58 46 53 54 51 60C49 64 47 68 46 72Z', C.hair) + P('M126 41C134 42 140 46 145 54C149 58 151 64 154 72C159 44 144 22 120 17C130 24 131 34 126 41Z', C.hairShade) +
      S('M66 34C84 39 104 38 122 32M64 27C82 31 102 30 118 24', C.hairShade, 1.5, ' opacity=".7"') + S('M72 22C86 25 100 24 112 20', C.hairLight, 2, ' opacity=".9"')];
  }
  if (w.cut === 'close') { // close-cropped white, high at the front
    return ['', P('M47 70C42 42 62 20 100 20C138 20 158 42 153 70C151 60 147 52 140 48C130 38 116 35 100 35C84 35 70 38 60 48C53 52 49 60 47 70Z', C.hair) + P('M140 48C147 52 151 60 153 70C157 48 146 30 124 23C134 30 139 38 140 48Z', C.hairShade)];
  }
  if (w.cut === 'bob') {
    const side = P('M46 58C38 74 38 94 45 110C52 114 61 110 60 102C57 90 56 76 60 62Z', C.hair);
    return [P('M42 60C34 84 38 104 50 112H150C162 104 166 84 158 60Z', C.hairShade), side + mirror(P('M46 58C38 74 38 94 45 110C52 114 61 110 60 102C57 90 56 76 60 62Z', C.hairShade)) +
      P('M44 74C37 34 62 8 100 8C140 8 163 36 156 74C152 64 148 59 142 56C114 60 86 60 58 56C52 59 48 64 44 74Z', C.hair) + P('M142 56C148 59 152 64 156 74C163 40 147 15 120 10C134 22 142 38 142 56Z', C.hairShade) +
      S('M66 54C68 38 78 24 90 16M84 57C84 42 90 28 100 18M104 57C104 44 107 32 112 22', C.hairShade, 1.4, ' opacity=".6"') + S('M58 46C62 34 70 24 80 18', C.hairLight, 2.200, ' opacity=".8"') + S('M48 74C44 86 45 98 49 107', C.hairLight, 1.6, ' opacity=".7"')];
  }
  if (w.cut === 'curls') {
    const ring = [[50, 88, 10], [44, 74, 12], [44, 58, 13], [50, 42, 14], [62, 28, 15], [78, 18, 15], [96, 13, 16], [114, 15, 15], [130, 23, 15], [143, 36, 14], [152, 51, 13], [156, 67, 12], [154, 82, 11]];
    const inner = [[58, 50, 11], [70, 40, 12], [86, 34, 12], [102, 32, 12], [118, 34, 12], [132, 42, 12], [143, 54, 10]];
    const dots = (l, c) => `<g fill="${c}">${l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
    return [P('M36 60C30 90 42 108 54 112H146C158 108 170 90 164 60Z', C.hairShade), dots(ring.map(([x, y, r]) => [x + 1.500, y + 2, r]), C.hairShade) + dots(ring, C.hair) + dots(inner, C.hair) +
      [...ring, ...inner].filter((_, i) => i % 2 === 0).map(([x, y, r]) => S(`M${x - r * 0.5} ${f(y + r * 0.2)}q${f(r * 0.1)} ${f(-r * 0.8)} ${f(r * 0.8)} ${f(-r * 0.5)}`, C.hairLight, 1.6, ' opacity=".75"')).join('')];
  }
  // swept: silver, off the face and back behind the ears
  return [P('M42 58C38 80 42 98 52 106H148C158 98 162 80 158 58Z', C.hairShade), P('M46 78C36 36 60 7 100 7C142 7 165 38 154 78C153 64 148 54 138 48C128 36 112 34 96 38C78 40 62 48 56 56C50 62 47 70 46 78Z', C.hair) + P('M138 48C148 54 153 64 154 78C163 42 148 14 120 9C132 20 138 34 138 48Z', C.hairShade) +
    S('M56 52C68 36 86 24 104 22M66 45C80 33 96 30 112 31M52 44C60 30 74 20 90 15', C.hairShade, 1.5, ' opacity=".65"') + S('M54 60C62 46 78 36 94 33', C.hairLight, 2.200, ' opacity=".9"')];
}

function facial(w) {
  const C = w.C, my = w.eyeY + 25;
  let s = '';
  if (w.beard) s += P(`M48 80C48 104 62 124 84 126H116C138 124 152 104 152 80C147 94 138 101 126 ${my - 3}C116 ${my - 8} 84 ${my - 8} 74 ${my - 3}C62 101 53 94 48 80Z`, C.hair) + P('M152 80C152 104 138 124 116 126H104C126 120 142 104 152 80Z', C.hairShade) + S('M62 106C68 114 76 119 86 121M112 121C122 119 130 115 136 108', C.hairLight, 1.4, ' opacity=".8"');
  if (w.moustache || w.beard) { const k = w.moustache ? 19 : 15; s += P(`M${100 - k} ${my + 2}C${100 - k + 3} ${my - 8} 94 ${my - 8} 100 ${my - 4}C106 ${my - 8} ${100 + k - 3} ${my - 8} ${100 + k} ${my + 2}C${100 + k - 6} ${my + 4} 106 ${my + 2} 100 ${my}C94 ${my + 2} ${100 - k + 6} ${my + 4} ${100 - k} ${my + 2}Z`, w.beard ? C.hairLight : C.hair) + S(`M100 ${my - 3}V${my - 1}`, C.hairShade, 1.4); }
  return s;
}

function specs(w) {
  const y = w.eyeY, L = 100 - w.eyeX, R = 100 + w.eyeX, c = '#4A3B2A';
  return `<g fill="#FFFFFF" fill-opacity=".1" stroke="${c}" stroke-width="2.800"><circle cx="${L}" cy="${y}" r="16"/><circle cx="${R}" cy="${y}" r="16"/></g>` + S(`M${L + 16} ${y - 2}Q100 ${y - 7} ${R - 16} ${y - 2}M${L - 16} ${y - 3}L49 ${y - 6}M${R + 16} ${y - 3}L151 ${y - 6}`, c, 2.6);
}

/* ------------------------------------------------------------------ bodies, from the table up */

const TORSO = 'M78 113H122C131 113 136 119 137 128L141 190H59L63 128C64 119 69 113 78 113Z';
const TSH = 'M124 113.300Q135.500 116 137 128L141 190H122Q128 150 124 113.300Z';

function brynTorso(w) {
  const K = w.knit, V = w.vest;
  let s = P(TORSO, K.base) + P(TSH, K.shade);
  // the red vest: quilted, open at the neck, a brass zip
  s += P('M66 122C68 116 72 113 80 113H86C88 122 94 130 100 134C106 130 112 122 114 113H120C128 113 132 116 134 122L138 190H62Z', V.base) + P('M120 113C128 113 132 116 134 122L138 190H118Q126 150 118 113Z', V.shade) +
    S('M64 144Q82 149 100 147Q120 149 136 144M63 163Q82 168 100 166Q120 168 137 163', V.shade, 1.7, ' opacity=".8"') + S('M100 134V190', V.deep, 2.200) + `<rect x="97.400" y="136" width="5.200" height="8" rx="1.800" fill="#E0A643"/>` +
    S('M71 122C70 136 68 152 67 166', '#E26A54', 1.8, ' opacity=".7"');
  // the roll neck
  s += P('M80 108C84 122 116 122 120 108L122 117C116 131 84 131 78 117Z', K.shade) + P('M80 107C84 119 116 119 120 107L121 114C116 127 84 127 79 114Z', K.base) + S('M86 116v5M92 119v5M99 120v5M106 119v5M113 116v5', K.line, 1.200, ' opacity=".8"');
  return s;
}

function rangerTorso(w) {
  const V = w.vest;
  let s = P(TORSO, UNI.base) + P(TSH, UNI.shade);
  s += P('M66 122C68 116 72 113 80 113H88L99 146L112 113H120C128 113 132 116 134 122L138 190H62Z', V.base) + P('M120 113C128 113 132 116 134 122L138 190H116Q126 150 116 113Z', V.shade) + S('M99.500 146V190', V.shade, 1.900);
  if (w.plain) return s + P('M83 109L100 128L117 109L121 118L100 136L79 118Z', V.shade);
  s += P('M83 109L99 128L91 134L79 118Z', UNI.base) + P('M117 109L101 128L109 134L121 118Z', UNI.shade) + P('M95.500 126H104.500L103 132L106 148L100 154L94 148L97 132Z', '#4E6646') + S('M83 109L99 128L91 134L79 118ZM117 109L101 128L109 134L121 118Z', UNI.deep, 1, ' opacity=".6"');
  s += P('M116 137l6 2.200v5c0 4 -3 6 -6 7.400c-3 -1.400 -6 -3.400 -6 -7.400v-5Z', GOLD.shade, ' transform="translate(.8 .8)"') + P('M116 137l6 2.200v5c0 4 -3 6 -6 7.400c-3 -1.400 -6 -3.400 -6 -7.400v-5Z', GOLD.base) + `<circle cx="116" cy="143.500" r="1.800" fill="${GOLD.shade}"/>`;
  if (w.scarf) s += P('M78 110C86 124 114 124 122 110L125 118C116 132 84 132 75 118Z', '#4E7E8C') + P('M96 126L88 146L100 142L106 148L106 126Z', '#3F6B78') + P('M94 124H107V131H94Z', '#5E92A0');
  return s;
}

export const head = (w, o = {}) => {
  const C = w.C, bryn = w.key === 'bryn';
  const [hb, hf] = bryn ? brynHair(C) : rangerHair(w);
  const ear = (x, s) => `<ellipse cx="${x}" cy="86" rx="7" ry="9.500" fill="${s ? C.skinShade : C.skin}"/><path d="M${x - (s ? -2 : 2)} 81q${s ? 3 : -3} 5 0 9" fill="none" stroke="${s ? '#2A1D1433' : C.skinShade}" stroke-width="1.500" stroke-linecap="round"/>`;
  const stud = w.studs ? `<circle cx="154" cy="95" r="2.300" fill="${GOLD.base}"/><circle cx="46" cy="95" r="2.300" fill="${GOLD.base}"/>` : '';
  return hb + (bryn ? '' : ear(47, 0) + ear(153, 1)) + P(HEAD, C.skin) + P(HEAD_SHADE, C.skinShade, ' opacity=".55"') + facial({ ...w, moustache: false }) + (o.faces || face(w, o.face)) + (w.moustache ? facial({ ...w, beard: false }) : '') + (w.glasses ? specs(w) : '') + hf + stud;
};

/** Everything of a person that stands behind the table: torso, upper arms, head. */
export function body(w, o = {}) {
  const t = o.tilt ? ` transform="rotate(${o.tilt} 100 118)"` : '';
  const bryn = w.key === 'bryn';
  return (o.behind || '') + `<rect x="88" y="104" width="24" height="16" fill="${w.C.skinShade}"/>` + (bryn ? brynTorso(w) : rangerTorso(w)) + (o.mid || '') + `<g${t}>${head(w, o)}</g>` + (bryn ? braid(w.C) : '') + (o.over || '');
}

/** Bryn on her feet, for her door: the same torso with a hem, trousers and boots. The ground is y 207. */
export function standing(w, o = {}) {
  const leg = (x, c) => `<rect x="${x}" y="168" width="17" height="30" rx="5" fill="${c}"/>`;
  const boot = (cx) => `<ellipse cx="${cx + 1}" cy="201" rx="14" ry="7.400" fill="#4A3220"/><ellipse cx="${cx}" cy="200" rx="13.500" ry="7" fill="#7A5232"/>` + S(`M${cx - 13} 203Q${cx} 209 ${cx + 13} 203`, '#2E2018', 2.600) + S(`M${cx - 4} 195h8`, '#E0A643', 1.600);
  const t = o.tilt ? ` transform="rotate(${o.tilt} 100 118)"` : '';
  const torso = brynTorso(w).replace(/190/g, '178').replace('M64 144Q82 149 100 147Q120 149 136 144M63 163Q82 168 100 166Q120 168 137 163', 'M64 142Q82 147 100 145Q120 147 136 142M63 158Q82 163 100 161Q120 163 137 158');
  return `<ellipse cx="102" cy="207" rx="46" ry="6" fill="${SHADOW}" opacity=".2"/>` + leg(80, '#6F7A5A') + leg(103, '#5B6649') + boot(87) + boot(113) +
    `<rect x="88" y="104" width="24" height="16" fill="${w.C.skinShade}"/>` + torso + P('M61.500 170H138.500L139 178Q139 181 136 181H64Q61 181 61 178Z', w.vest.deep) + (o.mid || '') + `<g${t}>${head(w, o)}</g>` + braid(w.C);
}

export const SL = [70, 130];
export const SR = [130, 130];

/** One arm over the table: a knitted (or uniform) sleeve, a cuff, and the hand. pts: shoulder, elbow, wrist. */
export function reach(w, pts, o = {}) {
  const A = w.arm, C = w.C;
  const a = clean(arm(pts, { upper: A.base, upperShade: A.shade, fore: A.base, foreShade: A.shade, w: 17.5 }));
  const [e, wr] = [pts[1], pts[2]];
  const ang = (Math.atan2(wr[1] - e[1], wr[0] - e[0]) * 180) / Math.PI;
  const cuff = at(wr[0], wr[1], ang, 1, `<rect x="-4" y="-9" width="8" height="18" rx="3.400" fill="${A.shade}"/><rect x="-4" y="-9" width="7" height="17" rx="3.200" fill="${A.base}"/>`);
  const H = { open: handOpen, rest, hold, edge }[o.hand || 'rest'];
  const d = ((ang + 90) * Math.PI) / 180;
  const hx = o.at ? o.at[0] : wr[0] + 7.500 * Math.cos((ang * Math.PI) / 180), hy = o.at ? o.at[1] : wr[1] + 7.500 * Math.sin((ang * Math.PI) / 180);
  const hr = o.at && o.at[2] !== undefined ? o.at[2] : ang + 90;
  const m = o.mirror ? `<g transform="scale(-1 1)">${H(C)}</g>` : H(C);
  return a + cuff + (o.held || '') + at(hx, hy, hr, o.size || 1.12, m) + (o.over || '') + (d ? '' : '');
}

/**
 * figure/rig.mjs: the shared vinyl-toy figure rig for Sadie (Bar-Key) and Aaron (Pipe It Up).
 * ART1024 (2026-10-24, owner notes 20:12 CDT). One SVG per character holds every pose; the pose shown is the
 * root's data-pose attribute. Finish follows Louise (fleet-office/louise art.svg): flat fills, ONE shadow shape per
 * part, no white highlight bands, no specular dots, no gradients. Eye catch-lights are the only white glints.
 * Hands: three fingers and a thumb. Held things sit in the hand: fingers wrap the edge, the thumb opposes.
 * No ids anywhere (several copies can share a page); every class and keyframe carries the character prefix.
 * Animate transform and opacity only; rotations use transform-box view-box with a pixel origin.
 * Identical copy in barkey-assistant and pipeitup-assistant; build with `node figure/build.mjs`.
 */

export const f = (n) => (Math.round(n * 10) / 10).toString();

/** Two-bone arm: shade stroke offset (1,1) under the main stroke. seg = [[x,y],[x,y],[x,y]] shoulder, elbow, wrist. */
export function arm(pts, { upper, upperShade, fore, foreShade, w = 11, sleeveTo = 1, sleeve, sleeveShade, cls = '', foreCls = '', foreOrigin, extraFore = '' }) {
  const [s, e, wr] = pts;
  const line = (a, b) => `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`;
  const seg = (a, b, col, shade, width) =>
    `<path d="${line(a, b)}" stroke="${shade}" stroke-width="${width + 1.6}" transform="translate(.9 .9)"/>` +
    `<path d="${line(a, b)}" stroke="${col}" stroke-width="${width}"/>`;
  let up = seg(s, e, upper, upperShade, w);
  if (sleeve) {
    const m = [s[0] + (e[0] - s[0]) * sleeveTo, s[1] + (e[1] - s[1]) * sleeveTo];
    up += seg(s, m, sleeve, sleeveShade, w + 2.4);
  }
  const fo = seg(e, wr, fore, foreShade, w - 1.5) + extraFore;
  const origin = foreOrigin || e;
  return `<g class="${cls}" fill="none" stroke-linecap="round">${up}` +
    `<g class="${foreCls}" style="transform-origin:${f(origin[0])}px ${f(origin[1])}px">${fo}</g></g>`;
}

export const angle = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;

/** Rotate a local point by deg and translate: where a held thing's end lands. */
export const place = (x, y, deg, lx, ly) => {
  const r = (deg * Math.PI) / 180;
  return [x + lx * Math.cos(r) - ly * Math.sin(r), y + lx * Math.sin(r) + ly * Math.cos(r)];
};

/* ---------------- Hair locks: a tapered tail of hair along a cubic chain ---------------- */

const bez = (p0, p1, p2, p3, t) => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]);
};

/** Sample a cubic chain [p0,c1,c2,p1,c3,c4,p2,...] into n points. */
export function chain(pts, n = 40) {
  const segs = (pts.length - 1) / 3;
  const out = [];
  for (let i = 0; i <= n; i++) {
    const g = (i / n) * segs;
    const s = Math.min(Math.floor(g), segs - 1);
    const t = g - s;
    out.push(bez(pts[s * 3], pts[s * 3 + 1], pts[s * 3 + 2], pts[s * 3 + 3], t));
  }
  return out;
}

/**
 * A lock of hair: a closed outline around the centreline, width w(t) (t 0 root .. 1 tip), ending in a point.
 * wave adds a gentle ripple to the edges so the outline is never one smooth sausage.
 */
export function lock(pts, w, { n = 28, wave = 0, phase = 0 } = {}) {
  const c = chain(pts, n);
  const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0];
    const len = Math.hypot(nx, ny) || 1;
    nx /= len; ny /= len;
    const t = i / n;
    const hw = w(t) / 2;
    const rip = wave * Math.sin(t * Math.PI * 5 + phase) * Math.sin(t * Math.PI);
    L.push([c[i][0] + nx * (hw + rip), c[i][1] + ny * (hw + rip)]);
    R.push([c[i][0] - nx * (hw - rip), c[i][1] - ny * (hw - rip)]);
  }
  const pts2 = [...L, ...R.reverse()];
  // Smooth closed path through the points (Catmull-Rom to cubic).
  let d = `M${f(pts2[0][0])} ${f(pts2[0][1])}`;
  for (let i = 0; i < pts2.length - 1; i++) {
    const p0 = pts2[Math.max(0, i - 1)], p1 = pts2[i], p2 = pts2[i + 1], p3 = pts2[Math.min(pts2.length - 1, i + 2)];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}

/** A strand: an open stroke along part of a centreline, shifted sideways by off (px). */
export function strand(pts, off, t0 = 0.05, t1 = 0.9, n = 18) {
  const c = chain(pts, n);
  const a = Math.round(t0 * n), b = Math.round(t1 * n);
  const out = [];
  for (let i = a; i <= b; i++) {
    const p = c[Math.max(0, i - 1)], q = c[Math.min(n, i + 1)];
    let nx = -(q[1] - p[1]), ny = q[0] - p[0];
    const len = Math.hypot(nx, ny) || 1;
    const t = i / n;
    const o = off * (1 - 0.55 * t);
    out.push([c[i][0] + (nx / len) * o, c[i][1] + (ny / len) * o]);
  }
  return 'M' + out.map((p) => `${f(p[0])} ${f(p[1])}`).join('L');
}

/* ---------------- Hands (local coords, fingers point to -y; place with transform) ---------------- */

/** Open hand: palm, three fanned fingers, thumb out to the left (mirror with scale(-1 1)). */
export function handOpen(c) {
  const body = (col) =>
    `<g fill="${col}" stroke="${col}" stroke-linecap="round"><ellipse cy="2.5" rx="7.6" ry="7" stroke="none"/>` +
    `<path d="M-4.4 -1L-5.4 -10M0 -2L0 -12M4.4 -1L5.4 -10" stroke-width="4.6" fill="none"/>` +
    `<path d="M-6.6 4L-11.6 -0.8" stroke-width="4.8" fill="none"/></g>`;
  return `<g transform="translate(.9 .9)">${body(c.skinShade)}</g>${body(c.skin)}`;
}

/** "One sec" hand: palm to us, one finger up, two curled over the palm, thumb across. */
export function handPoint(c) {
  const sh = c.skinShade;
  return `<g transform="translate(.9 .9)" fill="${sh}" stroke="${sh}" stroke-linecap="round"><ellipse cy="2.5" rx="7.4" ry="7" stroke="none"/><path d="M-1 -2L-1.6 -13" stroke-width="4.8" fill="none"/></g>` +
    `<g fill="${c.skin}" stroke="${c.skin}" stroke-linecap="round"><ellipse cy="2.5" rx="7.4" ry="7" stroke="none"/><path d="M-1 -2L-1.6 -13" stroke-width="4.8" fill="none"/></g>` +
    `<g fill="none" stroke="${sh}" stroke-width="1.1" stroke-linecap="round"><path d="M1.6 -1.5Q5.8 -2 6 1.6"/><path d="M1.2 2.4Q5.6 2 5.8 5.4"/></g>` +
    `<path d="M-6.5 5.5Q-2 8.6 3 5.6" fill="none" stroke="${c.skin}" stroke-width="4.4" stroke-linecap="round"/>` +
    `<path d="M-6.2 7.6Q-2 10 3.2 7.6" fill="none" stroke="${sh}" stroke-width="1" stroke-linecap="round"/>`;
}

/**
 * Fist wrapped round something that runs along local y (a pen, a bottle neck, a phone, a pipe turned 90 degrees).
 * We see the backs of three curled fingers stacked across the object and the thumb tip over the top.
 */
export function handFist(c) {
  const sh = c.skinShade;
  return `<rect x="-7.4" y="-7.6" width="15.6" height="16" rx="5.4" fill="${sh}" transform="translate(.8 .8)"/>` +
    `<rect x="-7.4" y="-7.6" width="15.6" height="16" rx="5.4" fill="${c.skin}"/>` +
    `<g fill="none" stroke="${sh}" stroke-width="1.05" stroke-linecap="round"><path d="M-6 -2.4H5.6"/><path d="M-6 2.8H5.6"/></g>` +
    `<path d="M-5.6 -7.2Q0 -10.6 4.6 -7.4" fill="none" stroke="${c.skin}" stroke-width="4.6" stroke-linecap="round"/>` +
    `<path d="M-5 -5.1Q0 -7.6 4.2 -5.2" fill="none" stroke="${sh}" stroke-width=".9" stroke-linecap="round"/>`;
}

/**
 * Grip on a board edge, board FRONT to us. The board's edge is local x = 0 and the board lies to +x.
 * behind(): the side of the hand and three curled knuckles peeking out past the edge (drawn before the board).
 * front(): the thumb lying flat on the board face, pressing toward the fingers (drawn after the board).
 */
export function gripFront(c) {
  const sh = c.skinShade;
  const behind =
    `<ellipse cx="-3.4" cy="0" rx="5.6" ry="8.6" fill="${sh}" transform="translate(.8 .8)"/>` +
    `<ellipse cx="-3.4" cy="0" rx="5.6" ry="8.6" fill="${c.skin}"/>` +
    `<g fill="${c.skin}" stroke="${sh}" stroke-width=".9"><circle cx="1.2" cy="-4.6" r="2.7"/><circle cx="1.6" cy=".4" r="2.7"/><circle cx="1.2" cy="5.3" r="2.6"/></g>`;
  const front =
    `<path d="M-2.6 -6.4L5.8 -8.6" stroke="${sh}" stroke-width="5.4" stroke-linecap="round" transform="translate(.7 .9)"/>` +
    `<path d="M-2.6 -6.4L5.8 -8.6" stroke="${c.skin}" stroke-width="4.6" stroke-linecap="round"/>`;
  return { behind, front };
}

/**
 * Grip on a board edge, board BACK to us: three fingers lie across the back near the edge, the palm and thumb are on
 * the far side. Edge at local x = 0, board to +x. Drawn after the board.
 */
export function gripBack(c) {
  const sh = c.skinShade;
  const fingers = (col, sw) => `<path d="M-3 -5.4H5.2M-3 0H6M-3 5.4H5.2" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" fill="none"/>`;
  return `<ellipse cx="-4.2" cy="0" rx="5" ry="8.4" fill="${sh}" transform="translate(.8 .8)"/><ellipse cx="-4.2" cy="0" rx="5" ry="8.4" fill="${c.skin}"/>` +
    `<g transform="translate(.6 .8)">${fingers(sh, 5)}</g>${fingers(c.skin, 4.6)}` +
    `<path d="M-1 -2.7H4.6M-1 2.7H4.6" stroke="${sh}" stroke-width=".8" stroke-linecap="round" fill="none"/>`;
}

export const at = (x, y, r = 0, s = 1, inner = '', cls = '') =>
  `<g transform="translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${s !== 1 ? ` scale(${s})` : ''}"${cls ? ` class="${cls}"` : ''}>${inner}</g>`;

/* ---------------- Props ---------------- */

/** Board FRONT (Take B clipboard: dark board, teal sheet, cream lines, a small clip). Local: centre (0,0), w by h. */
export function boardFront(b, w = 27, h = 36) {
  const x = -w / 2, y = -h / 2;
  return `<rect x="${f(x + 1.4)}" y="${f(y + 1.6)}" width="${w}" height="${h}" rx="3.6" fill="${b.shade}"/>` +
    `<rect x="${f(x)}" y="${f(y)}" width="${w}" height="${h}" rx="3.6" fill="${b.board}"/>` +
    `<rect x="${f(x + 2.6)}" y="${f(y + 4.6)}" width="${f(w - 5.2)}" height="${f(h - 7.4)}" rx="2" fill="${b.sheet}"/>` +
    `<path d="M${f(x + 6)} ${f(y + 12)}H${f(x + w - 6)}M${f(x + 6)} ${f(y + 18.5)}H${f(x + w - 6)}M${f(x + 6)} ${f(y + 25)}H${f(x + w - 11)}" stroke="${b.line}" stroke-width="2.2" stroke-linecap="round"/>` +
    `<rect x="-6.5" y="${f(y - 2.6)}" width="13" height="6.4" rx="2" fill="${b.clip}"/>` +
    `<rect x="-6.5" y="${f(y + 1.6)}" width="13" height="2.2" rx="1" fill="${b.clipShade}"/>`;
}

/** Board BACK (owner's 20:24 note: we see the back of the clipboard as she writes). The clip peeks over the top. */
export function boardBack(b, w = 30, h = 38) {
  const x = -w / 2, y = -h / 2;
  return `<rect x="-6.5" y="${f(y - 3.4)}" width="13" height="6" rx="2" fill="${b.clip}"/>` +
    `<rect x="${f(x)}" y="${f(y)}" width="${w}" height="${h}" rx="3.6" fill="${b.back}"/>` +
    `<path d="M${f(x + w - 6)} ${f(y)}H${f(x + w - 3.6)}A3.6 3.6 0 0 1 ${f(x + w)} ${f(y + 3.6)}V${f(y + h - 3.6)}A3.6 3.6 0 0 1 ${f(x + w - 3.6)} ${f(y + h)}H${f(x + w - 6)}Z" fill="${b.backShade}"/>` +
    `<g fill="${b.backShade}"><circle cx="-3.6" cy="${f(y + 2.6)}" r="1.1"/><circle cx="3.6" cy="${f(y + 2.6)}" r="1.1"/></g>`;
}

/* ---------------- Faces ---------------- */

/** Big cartoon eye, looking direction (dx, dy) in px; lidFrac covers the top of the white with skin. */
export function eye(c, { dx = 0, dy = 1, lid = 0, lash = true, male = false } = {}) {
  const lidPath = lid > 0 ? `<path d="M-12.6 -13H12.6V${f(-12.5 + 25 * lid)}Q0 ${f(-12.5 + 25 * lid + 3)} -12.6 ${f(-12.5 + 25 * lid)}Z" fill="${c.skin}"/>` +
    `<path d="M-12 ${f(-12.5 + 25 * lid)}Q0 ${f(-12.5 + 25 * lid + 3)} 12 ${f(-12.5 + 25 * lid)}" fill="none" stroke="${c.lash}" stroke-width="${male ? 2.2 : 2}" stroke-linecap="round"/>` : '';
  const top = male
    ? `<path d="M-11.5 -6Q0 -14.5 11.5 -6" fill="none" stroke="${c.lash}" stroke-width="1.8" stroke-linecap="round"/>`
    : `<path d="M-12 -2Q0 -17 12 -2" fill="none" stroke="${c.lash}" stroke-width="2.4" stroke-linecap="round"/>` +
      (lash ? `<path d="M11.5 -4L15 -8" stroke="${c.lash}" stroke-width="2" stroke-linecap="round"/>` : '');
  return `<ellipse rx="${male ? 11 : 12}" ry="${male ? 11.4 : 12.5}" fill="#FFFDF9"/>` +
    `<g transform="translate(${f(dx)} ${f(dy)})"><circle r="${male ? 8 : 8.6}" fill="${c.iris}"/>` +
    `<path d="M-7.4 4.2A8.6 8.6 0 0 0 7.4 4.6A22 22 0 0 1 -7.4 4.2Z" fill="${c.irisDark}"/>` +
    `<circle r="${male ? 4.1 : 4.4}" fill="#0B1A20"/><circle cx="-3.2" cy="-3.4" r="2.6" fill="#fff"/><circle cx="3" cy="3" r="1.1" fill="#fff"/></g>` +
    lidPath + top;
}

/** Closed eye (blink frame). */
export function eyeShut(c, male = false) {
  return `<path d="M-11 1Q0 ${male ? 6 : 7} 11 1" fill="none" stroke="${c.lash}" stroke-width="${male ? 2.4 : 2.6}" stroke-linecap="round"/>` +
    (male ? '' : `<path d="M10.6 1.6L14 -1.6" stroke="${c.lash}" stroke-width="2" stroke-linecap="round"/>`);
}

/* ---------------- The bird (Sadie's scissortail, the owner's 20:58 sign-off shape) ---------------- */

export function bird() {
  return `<path d="M-3 -2C-8 -3 -12 0 -16 4C-22 9 -29 15 -35 23L-31 25C-27 21 -22 17 -19 14C-19 20 -19 27 -18 34L-14 33C-13 26 -11 18 -9 10C-6 8 -4 6 -3 4Z" fill="#2A2A2E"/>` +
    `<path d="M-14 6C-21 11 -27 17 -32 23M-12 12C-14 19 -15 26 -16 31" fill="none" stroke="#FFFDF9" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M0 -3C-6 -20 4 -32 16 -35C15 -24 11 -12 7 -3Z" fill="#9AA3A9"/><path d="M13 -33.5C15 -35 16 -35 16 -35C15 -28 14 -22 12 -16Z" fill="#2A2A2E"/>` +
    `<ellipse cx="2" cy="1" rx="13.5" ry="6.6" transform="rotate(-14 2 1)" fill="#AEB6BB"/><ellipse cx="0" cy="-0.5" rx="13.5" ry="6.6" transform="rotate(-14 0 -0.5)" fill="#DDE2E5"/>` +
    `<ellipse cx="-1" cy="4" rx="8.5" ry="2.6" transform="rotate(-14 -1 5)" fill="#D44050" opacity=".8"/>` +
    `<circle cx="12" cy="-6" r="7.5" fill="#AEB6BB"/><circle cx="11" cy="-7" r="7.5" fill="#DDE2E5"/>` +
    `<path d="M17 -9L26 -6L17.5 -3Z" fill="#2A2A2E"/><circle cx="13.5" cy="-8" r="1.9" fill="#1A1A1E"/><circle cx="12.9" cy="-8.7" r=".7" fill="#fff"/>` +
    `<path d="M-2 -2C-8 -16 -3 -27 7 -33C9 -22 9 -10 7 -1Z" fill="#F3F5F6"/><path d="M5 -30C7 -31 8 -32 8 -33C8.5 -28 8.5 -24 8 -19Z" fill="#2A2A2E"/>`;
}

/* ---------------- Assembly ---------------- */

export const HEAD = 'M82 22H118A34 34 0 0 1 152 56V88A30 30 0 0 1 122 118H78A30 30 0 0 1 48 88V56A34 34 0 0 1 82 22Z';
/** One shadow shape on the head: the lower-right crescent (light from the upper left). */
export const HEAD_SHADE = 'M152 64V88A30 30 0 0 1 122 118H78A30 30 0 0 1 56.5 109C70 113 104 114 124 108C141 103 150 88 152 64Z';

/**
 * Wrap the figure into one SVG. inner is the whole drawing; every pose-specific group carries the classes
 * `<p>-z <p>-z-<pose>` and only the root's data-pose shows. tilt maps pose -> head angle (degrees); the head turns
 * to it with an eased transition, so a pose change reads as one movement, not a cut.
 */
export function svg({ p, title, inner, names, tilt = {}, css, defaultPose }) {
  const show = names.map((n) => `.${p}[data-pose="${n}"] .${p}-z-${n}`).join(',');
  const tilts = Object.entries(tilt).map(([n, d]) => `.${p}[data-pose="${n}"] .${p}-tilt{transform:rotate(${d}deg)}`).join('');
  const style =
    `.${p} .${p}-z{display:none}${show}{display:inline;animation:${p}-in .28s cubic-bezier(.2,.8,.2,1)}` +
    `@keyframes ${p}-in{from{opacity:0}}` +
    // r3 (reels capture, 2026-10-25): the face swaps at once; fading it in from 0 left her face blank for two frames
    // between poses (mixing to reading). The hands and props still dissolve.
    `.${p} .${p}-tilt .${p}-z{animation:none}` +
    `.${p} .${p}-tilt{transform-box:view-box;transform-origin:100px 118px;transition:transform .45s cubic-bezier(.3,.7,.2,1)}` + tilts +
    `.${p}[data-pose="gone"] .${p}-base{display:none}` +
    css +
    `@media (prefers-reduced-motion:reduce){.${p} *{animation:none !important;transition:none !important}}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" class="${p}" data-pose="${defaultPose || names[0]}" role="img" aria-label="${title}">` +
    `<style>${style}</style>
${inner}
</svg>
`;
}

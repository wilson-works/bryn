/**
 * hands.mjs: the one set of hands for every WilsonWorks agent drawn on the shared figure rig (rig.mjs).
 *
 * The owner chose them on 2026-12-30: the open hand, the hand at rest, and the hands that hold. Long round fingers that go
 * somewhere, one flat color, one soft shadow along the edge. No fist, no thumb laid across, no knuckles, no lines.
 * The same file stands in the Workspace (src/places/agents/build/hands.js) and beside the rig of Nick; keep the copies the same.
 * Local coordinates: the palm is at 0 0 and the fingers point to -y, or to +x where the comment says so. `c` is a figure's own
 * colors: { skin, skinShade }.
 */
const n = (v) => +v.toFixed(2);
const line = (d, w) => `<path d="${d}" stroke-width="${w}" fill="none"/>`;
const flat = (col, s) => `<g fill="${col}" stroke="${col}" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
const palm = (rx = 7.6, ry = 7, x = 0, y = 2.5) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" stroke="none"/>`;
/** One shadow shape down and to the right, then the hand itself: the way every part of the figures is shaded. */
const solid = (c, s, dx = 0.9, dy = 0.9) => `<g transform="translate(${dx} ${dy})">${flat(c.skinShade, s)}</g>${flat(c.skin, s)}`;

export const flip = (s) => `<g transform="scale(-1 1)">${s}</g>`;

/** The wrist: a short piece of arm between the cuff and the palm, in the figure's own coordinates. Draw it before the hand. */
export const wrist = (c, from, to, w = 8.4) => {
  const d = `M${n(from[0])} ${n(from[1])}L${n(to[0])} ${n(to[1])}`;
  return `<g fill="none"><path d="${d}" stroke="${c.skinShade}" stroke-width="${w}" transform="translate(.9 .9)"/><path d="${d}" stroke="${c.skin}" stroke-width="${w}"/></g>`;
};

/** Waving, or showing the way. key: a class name; then each finger is a line of its own (key1 to key3), so it can click by itself. */
export const open = (c, key) => solid(c, palm() + (key ? ['M-4.4 -1L-5.4 -10', 'M0 -2L0 -12', 'M4.4 -1L5.4 -10'].map((d, i) => line(d, 4.6).replace('<path', `<path class="${key}${i + 1}"`)).join('') : line('M-4.4 -1L-5.4 -10M0 -2L0 -12M4.4 -1L5.4 -10', 4.6)) + line('M-6.6 4L-11.6 -0.8', 4.8));

/** At rest on a table, a page or a hip, seen from the back. thumb: false where the thumb would lie out of sight; dx, dy where its shadow falls. */
export const rest = (c, { thumb = true, dx, dy } = {}) => solid(c, palm(7.3, 6.8) + line('M-4.5 -1L-5.1 -7.8M0.2 -2L0.2 -9.6M4.8 -1L5.3 -7.6', 4.6) + (thumb ? line('M-5.8 3.2L-10.6 -1.6', 4.8) : ''), dx, dy);

/** Closed round something that runs along y (a pencil, a cup), seen from the back, fingers to +x. Draw the thing first. */
export const hold = (c) => solid(c, palm(6.2, 7.4, -5.2, 0) + line('M-4 -4.6L3.6 -5.4M-4 0L5.4 0M-4 4.6L3.2 5.2', 4.7));

/** Holding a book, a board or a sheet by its edge, fingers to +x: the edge is x 0 and the thing lies to +x. Draw it first. */
export const edge = (c) => solid(c, palm(6.2, 8, -5.8, 0) + line('M-4 -5.2L6 -6M-4 0L8 0M-4 5.2L5.4 5.8', 4.6));

/**
 * tools/figure/door.mjs: Bryn's door figure (art.svg) and her mark (mark.svg), the same person as in her scenes.
 *
 * art.svg: Bryn standing in her door, front on, waving, a rolled map in her other hand. The 200 by 220 door box Sadie,
 * Aaron, Nick, Kody and Louise use, a transparent ground and a soft shadow. One style block holds the wave (the
 * forearm and its hand turn about the elbow), guarded by prefers-reduced-motion: no-preference; without it she is
 * still, mid-wave.
 *
 * mark.svg: 48 by 48, her face in a ring of her trail red (Nick's and Louise's marks are their faces too).
 */
import { BRYN, SL, body, reach, standing } from './people.mjs';
import { handOpen, at } from './rig.mjs';

const ELBOW = [160, 143];
const O = '#2A1D14';

export function door() {
  const p = 'bryn-door', A = BRYN.arm, C = BRYN.C;
  const bar = (d, w) => `<path d="${d}" stroke="${A.shade}" stroke-width="${w + 1.6}" stroke-linecap="round" transform="translate(.9 .9)"/><path d="${d}" stroke="${A.base}" stroke-width="${w}" stroke-linecap="round"/>`;
  const roll = `<g transform="translate(54 154) rotate(-16)"><rect x="-6.5" y="-32" width="13" height="58" rx="3" fill="#F3E8CB" stroke="${O}" stroke-width="1.6"/><rect x="2" y="-31" width="4" height="56" rx="1.5" fill="#DFD0A8"/><ellipse cy="-32" rx="6.5" ry="2.6" fill="#FBF6EA" stroke="${O}" stroke-width="1.3"/><rect x="-7" y="-19" width="14" height="4.6" rx="1.5" fill="#C8432F" stroke="${O}" stroke-width="1"/></g>`;
  const held = reach(BRYN, [SL, [44, 148], [48, 160]], { hand: 'hold', at: [55, 162, -16], held: roll });
  const fore = bar(`M${ELBOW[0]} ${ELBOW[1]}L174 122`, 16) + at(179, 109, 20, 1.2, handOpen(C));
  const fig = standing(BRYN, { tilt: 3, face: { mouth: 'warm', brows: 'up' } }) + held + bar(`M130 130L${ELBOW[0]} ${ELBOW[1]}`, 17.5) + `<g class="${p}-wave">${fore}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" id="${p}" class="${p}" role="img" aria-labelledby="${p}-title">
<title id="${p}-title">Bryn the Trail Guide waving hello in her red vest and cream jumper, a rolled map in her other hand</title>
<!-- Drawn by tools/figure/door.mjs from the shared WilsonWorks figure rig (tools/figure/rig.mjs). Edit the source, not this file. -->
<style>@media (prefers-reduced-motion: no-preference){#${p} .${p}-wave{transform-box:view-box;transform-origin:${ELBOW[0]}px ${ELBOW[1]}px;animation:${p}-wave 2.4s ease-in-out infinite}
@keyframes ${p}-wave{0%,100%{transform:rotate(0deg)}20%{transform:rotate(-10deg)}40%{transform:rotate(6deg)}60%{transform:rotate(-9deg)}80%{transform:rotate(3deg)}}}</style>
${fig}
</svg>
`;
}

export function mark() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" role="img" aria-labelledby="bryn-mark-title">
<title id="bryn-mark-title">Bryn</title>
<defs><clipPath id="bryn-mark-clip"><circle cx="24" cy="24" r="21"/></clipPath></defs>
<circle cx="24" cy="24" r="24" fill="#C8432F"/><circle cx="24" cy="24" r="21" fill="#CFE3EA"/>
<g clip-path="url(#bryn-mark-clip)"><g transform="translate(24 25.5) scale(.268) translate(-101 -72)">${body(BRYN, { face: { mouth: 'warm' } })}</g></g>
</svg>
`;
}

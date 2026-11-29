/**
 * tools/figure/door.mjs: Bryn's door figure (art.svg) and her mark (mark.svg), from the same cast as her scenes.
 *
 * art.svg: Bryn standing in her door, front on, waving, her pole in her other hand. The 200 by 220 door box Sadie,
 * Aaron, Nick, Kody and Louise use, a transparent ground and a soft shadow. One style block holds the wave (the
 * forearm and its hand turn about the elbow), guarded by prefers-reduced-motion: no-preference; without it she is
 * still, mid-wave.
 *
 * mark.svg: 48 by 48, her face badge (Nick's and Louise's marks are their faces too): her head, hat and shoulders in a
 * ring of her trail red. Holds at 16 px.
 */
import { BRYN, BRYN_C, SL, SR, figure, pole } from './cast.mjs';
import { handOpen } from './rig.mjs';

const ELBOW = [151, 137];

export function door() {
  const p = 'bryn-door';
  const fig = figure(BRYN, {
    face: { mouth: 'grin' }, tilt: 3,
    arms: [
      { pts: [SL, [64, 146], [58, 160]], held: pole(57, 98, 205, 163), hand: 'fist', at: [57.5, 163, 0, 1] },
      { pts: [SR, ELBOW, [164, 117]], opts: { foreCls: `${p}-wave`, extraFore: `<g transform="translate(168.5 107.5) rotate(18) scale(1.12)">${handOpen(BRYN_C)}</g>` } },
    ],
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" id="${p}" class="${p}" role="img" aria-labelledby="${p}-title">
<title id="${p}-title">Bryn the Trail Guide waving hello in her red trail shell and felt hat, her walking pole in her other hand</title>
<!-- Drawn by tools/figure/door.mjs from the shared WilsonWorks figure rig (tools/figure/rig.mjs). Edit the source, not this file. -->
<style>@media (prefers-reduced-motion: no-preference){#${p} .${p}-wave{transform-box:view-box;transform-origin:${ELBOW[0]}px ${ELBOW[1]}px;animation:${p}-wave 2.4s ease-in-out infinite}
@keyframes ${p}-wave{0%,100%{transform:rotate(0deg)}20%{transform:rotate(-10deg)}40%{transform:rotate(6deg)}60%{transform:rotate(-9deg)}80%{transform:rotate(3deg)}}}</style>
${fig}
</svg>
`;
}

export function mark() {
  const C = BRYN_C;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" role="img" aria-labelledby="bryn-mark-title">
<title id="bryn-mark-title">Bryn</title>
<defs><clipPath id="bryn-mark-clip"><circle cx="24" cy="24" r="21"/></clipPath></defs>
<circle cx="24" cy="24" r="24" fill="${C.shell}"/><circle cx="24" cy="24" r="21" fill="#D4E7EE"/>
<g clip-path="url(#bryn-mark-clip)"><g transform="translate(24 27) scale(.27) translate(-100 -80)">${figure(BRYN, { legs: 'none', shadow: false, face: { mouth: 'smile' } })}</g></g>
</svg>
`;
}

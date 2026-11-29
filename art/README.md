# Bryn's art: the WilsonWorks figure standard

This note is the standard every scene, the door figure and the mark are held to. The owner's word (2026-11-29):
"redesign brynn up to the wilso works standard with her fellow park rangers (the council) and the art style matches
Sadie and Aaron, And Nick, and Louise." That replaced the toy figures of 2026-11-06, which had their own drawing kit,
and the needlepoint of 2026-10-22. The test for any picture is one question: **could one person have drawn it, Sadie,
Aaron, Nick and Louise?**

## 1. How a picture is made

- **The source is code, on the shared rig.** `tools/figure/rig.mjs` is the same figure rig Sadie and Aaron are drawn
  from (the house head, the big cartoon eye, two-bone arms, and the hands: three fingers and a thumb, a fist that wraps
  what it holds, a grip on a board's edge). Keep it identical to theirs; Bryn's own drawing lives beside it.
- **The files.** `cast.mjs` (Bryn and the five rangers, front on, and Bryn in profile; their props), `scenes.mjs` (the
  valley and the twelve scenes), `door.mjs` (the door figure and the mark), `build.mjs`, `css.js` (the table of frames).
- **Build.** `node tools/figure/build.mjs` writes `art/*.svg`, `art.svg` and `mark.svg`
  (`node tools/figure/build.mjs <dir> council,door` builds only those, into a folder you name). `node tools/figure/css.js
  --write` rewrites the motion block in `dashboard/public/app.css`. Edit the drawing code, never the SVGs.
- **The finish** (the rig's, after Louise): flat fills, one shadow shape per part, the light from the upper left, no
  outlines, no gradients, no glows. Eye catch-lights are the only white glints. A soft contact shadow (`#2A1D14` at .2)
  under every figure on the ground.

## 2. Bryn

- **A grown woman in her forties.** A relaxed upper lid, straight full brows, lips and soft smile lines, a few freckles
  and a little sun on her skin, two silver strands at her right temple. No baby face (owner, 2026-11-14, on Nick: "He
  still looks like a baby").
- **What makes her Bryn:** the dark felt hat with a moss band and a wide brim that shades her brow; chestnut hair
  framing her face and a braid over her right shoulder with an ochre tie; the red trail shell (stand-up collar, ochre
  zip pull, chest pocket, darker hem); sage trousers; brown boots; her walking pole with an ochre grip. On the trail, in
  profile, an olive daypack.
- **Proportions** are the door box's (200 by 220): the house head x 48 to 152, y 22 to 118, the body to the boots at
  about y 205, the contact shadow at y 207.

## 3. Her council: five senior park rangers

All five wear the ranger uniform (tan shirt, forest trousers, the campaign hat with a gold cord, a gold badge and name
bar) and a vest in their own colour, and each is a different person, told apart at a glance by colour, face and prop:

| Ranger | Colour | Who | In the council scene |
|---|---|---|---|
| The Contrarian | plum | a man with a full silver moustache and heavy brows, one raised | turned back toward the fork, pointing back down the trail, his radio in his other hand |
| The First Principles Thinker | ochre | a woman with a grey bob and round glasses | kneeling at bedrock with a rock hammer |
| The Expansionist | glacier blue | a broad man with a short white beard | holding a map wider than he is |
| The Outsider | sand | a woman with salt-and-pepper curls, in a sand jacket and a straw sun hat, not the uniform | waving back from off the trail, her other hand on the binoculars at her chest |
| The Executor | moss | a woman with warm tan skin, silver hair swept back behind her ears and gold studs, a pack on | one foot already on the path, hands on her straps |

None wears red: red is Bryn's. They are older, friendly and plainly senior: heavier lids, a crease under the eyes, grey
and white hair. In the anonymous review all five wear the same grey-blue from hat to boots, with no gold and no colour
of their own, and each holds up a sheet that hides the lower face, so you cannot tell whose notes are whose.

## 4. Size

Bryn alone is drawn at the size she stands in her door (scale 1 of the door box in a 640 by 360 scene). Where the
council is out, the rangers stand back in the valley, smaller with distance, and Bryn stays near. Things are their own
size: a signpost taller than she is, a rock she sits on at seat height.

## 5. One valley

| Scene | What you see |
|---|---|
| `idle.svg` (the rock) | Bryn on her rock with a tin cup by the signpost: rest, a contented breath, a sip; steam; swaying grass; a far bird; a songbird lands on the post now and then |
| `idle-trail.svg` | Bryn walking her trail in profile with her daypack; the trail, stones and flowers pass under her, the bushes and a grazing deer behind at a third of the speed |
| `idle-kayak.svg` | Bryn paddling her wooden kayak in profile: the blade goes in ahead of her, pulls back along the hull and lifts out at her hip, then the same on her other side, a splash at each catch; the hull sits in the water; ripples passing; a heron fishing; a fish that jumps once |
| `framing.svg` | At the blank signpost, writing the question in her notebook (its leather back toward us) |
| `brainstorm.svg` | Kneeling behind a flat rock, chalking three routes across a map spread on it |
| `council.svg` | The five rangers on five roads from the fork, each road blazed in its ranger's colour; Bryn at the fork with her pole |
| `review.svg` | The five in matching grey-blue, each holding up a sheet |
| `verdict.svg` | Dusk, a campfire; the five on a log lean in; Bryn gives the call, pointing to the signpost's red board |
| `waiting.svg` | Leaning on her pole beside the finished signpost, its red board up the trail |
| `premortem.svg` | On the hilltop, a hand shading her eyes, looking down at a washed-out bridge and a warning sign by the river |
| `filing.svg` | Kneeling on the trail, laying a new stone in the line, a painted trail marker beside it |
| `consulting.svg` | Standing at a cairn of old stones, one hand on it, its top stone held up by her face to read the painted mark |

The top right corner (x 500 to 640, y 0 to 64) stays clear: the page's Pause button covers it.

## 6. Scene contract

`viewBox="0 0 640 360"`, a `<title>`, no `<style>`, `style=`, `<script>`, `<use>`, `<image>`, `href` or `<text>`.
Motion is by class only. A group that carries an `anim-*` class never carries a `transform` attribute: placement goes
on a plain wrapper inside it.

## 7. Motion: whole drawings, swapped in steps

- **A pose is a whole drawing (a frame).** A figure is a set of frames, `anim-<set>-a`, `-b`, `-c`..., and the page
  shows one at a time, swapping with `step-end` timing. Nothing turns about a joint, scales or fades.
- **A drawing is held a beat (0.4 s) or longer**, so nothing flickers (SC 2.3.1).
- **The still is the first frame.** Every later frame starts at `opacity="0"`, and things that only appear mid-motion
  (sparks, the leaping fish, the songbird) are hidden from the start.
- **Life:** standing figures rest, smile and blink (`calm`, small face drawings over a still body); the rangers at the
  fire lean in, grin and blink (`lean`).
- **Walks are drawn, never slid** (owner, 2026-10-07): her walk is a side-on cycle of eight drawings (two steps) and
  the ground steps under her, 7.5 px a drawing, 90 steps a loop, each tile drawn twice so there is no seam. A planted
  foot moves back exactly 7.5 px a drawing with the ground, so it never slides; the other swings through the air. The
  middle ground goes at a third of that; the water 10 px a beat; a far bird. The hills never move.
- **Hats sit on the head:** every crown is as wide as the head, so no bare head shows beside it. The rangers' campaign
  hat has the four-dent peak (pinched front, back and sides to a point); Bryn's felt hat has a crease down its crown.
- **Every hand has a job.** No hand hangs empty at the hip or rests at the waist: a spare hand holds a radio, a cup,
  binoculars, a rock, the staff, or waves.
- **Things are their real size beside her:** a signpost is half again her height; her staff reaches her shoulder.
- **Never in step.** `phase-1` to `phase-5` give the five rangers and the far birds different starts.
- **The table of frames** is `tools/figure/css.js`; the generated block in `dashboard/public/app.css` is checked
  against it by the tests.

## 8. The door figure and the mark

- `art.svg`: Bryn standing and waving, front on, in the 200 by 220 door box, a transparent ground and a soft shadow, her
  pole in her other hand. One `<style>` holds the wave (the forearm and its open hand turn about the elbow, 2.4 s),
  guarded by `prefers-reduced-motion: no-preference`; without it she is still, mid-wave.
- `mark.svg`: 48 by 48, her face badge, as Nick's and Louise's marks are their faces: her head and hat in a ring of her
  trail red. Static. Holds at 16 px.

# Bryn's art: the lookout

This note is the standard every scene, the door figure and the mark are held to. The owner's word (2026-12-23): "Bryn is
the worst design we have. She is pretty weird looking from every angle and her scenes feel like opus 4.8 made them. The
entire Bryn dashboard is up for redesign overhaul." That replaced the valley, the figures in hats and in profile, and the
walk and kayak scenes of 2026-11-29. The test for any picture is still one question: **could one person have drawn it,
Sadie, Aaron, Nick and Louise?**

## 1. How a picture is made

- **The source is code, on the shared rig.** `tools/figure/rig.mjs` is the figure rig Sadie and Aaron are drawn from (the
  house head, the big cartoon eye, the arms, and hands of three fingers and a thumb). Keep it identical to theirs.
- **The files.** `people.mjs` (Bryn and the five rangers), `lookout.mjs` (the room: window, stove, pegs, shelf, map table
  and what stands on it), `scenes.mjs` (the twelve scenes), `door.mjs` (the door figure and the mark), `build.mjs`,
  `css.js` (the table of frames).
- **Build.** `node tools/figure/build.mjs` writes `art/*.svg`, `art.svg` and `mark.svg`
  (`node tools/figure/build.mjs <dir> council,door` builds only those, into a folder you name).
  `node tools/figure/css.js --write` rewrites the motion block in `dashboard/public/app.css`. Edit the drawing code,
  never the SVGs.
- **The finish.** People are flat fills with one shadow shape per part, the light from the upper left. Things in the room
  have a thin dark line round them. The only soft light is in the room itself: the sky, the wall, the stove and the lamp.

## 2. Bryn

- **A grown woman in her forties** with open eyes, a warm smile, a few freckles and chestnut hair in strands with a braid
  over her shoulder. Hats off indoors: nothing covers her face.
- **Her ears.** The owner has called her ears weird twice (November 29 and 30, 2026), so she never shows a skin-coloured
  rim at both sides of her face. At most one ear shows, with hair above and behind it.
- **What she wears:** a red vest over a cream knitted jumper. Red is hers alone.
- **Always front on.** Nobody is drawn in profile. A person turns by the tilt of the head and the look of the eyes.
- **Seated scenes** are cut by the table: `body()` goes behind it and `reach()` (forearms, hands and what they hold) goes
  over it. `standing()` is for her door.

## 3. Her council: five senior trail rangers

All five wear the tan uniform shirt and a vest in their own colour, and each is a different person:

| Ranger | Vest | Who |
|---|---|---|
| The Contrarian | plum | a man with short silver hair and a moustache, one brow up |
| The First Principles Thinker | ochre | a woman with a grey bob and round glasses |
| The Expansionist | glacier blue | a dark-skinned man with a white beard |
| The Outsider | sand | a woman with dark curls and a scarf |
| The Executor | moss | a woman with silver hair swept back and gold studs |

In the review all five wear the same grey, so you cannot tell whose page is whose.

## 4. One room, twelve scenes

Her mountain lookout: a wide window on the peaks, a stove with a kettle, her red shell and rope on the pegs, a shelf of
painted stones and trail markers, and a long map table along the front.

| Scene | What you see |
|---|---|
| `idle.svg` (the tea) | Bryn at the table with a tin cup of tea |
| `idle-map.svg` | Bryn drawing a new red road on her map |
| `idle-bird.svg` | Bryn watching a bluebird eat crumbs |
| `framing.svg` | Writing the question down on a pad |
| `brainstorm.svg` | Drawing five roads in five colours, a pin at the end of each |
| `council.svg` | The five along the table, each writing alone |
| `review.svg` | The five in matching grey, each reading a page with no name |
| `verdict.svg` | Evening, the lamp lit: Bryn shows the road she would take, the five beside her |
| `waiting.svg` | Her hand open toward a small signpost, its red board up the road |
| `premortem.svg` | Rain on the window, the lamp lit, her finger by a bridge that washed out |
| `filing.svg` | Painting a red mark on a stone, a space on the shelf for it |
| `consulting.svg` | Holding an old marked stone over her open log |

The page's Pause button covers the bottom right corner: nothing that matters stands there.

## 5. Scene contract

`viewBox="0 0 640 360"`, a `<title>`, no `<style>`, `style=`, `<script>`, `<use>`, `<image>`, `href` or `<text>`. Motion is
by class only. A group that carries an `anim-*` class never carries a `transform` attribute: placement goes on a plain
wrapper inside it.

## 6. Motion: whole drawings, swapped in steps

- **A pose is a whole drawing (a frame).** A set of frames is `anim-<set>-a`, `-b`, `-c`..., and the page shows one at a
  time with `step-end` timing. Nothing turns about a joint, scales or fades.
- **A drawing is held a beat (0.4 s) or longer**, so nothing flickers (SC 2.3.1).
- **The still is the first frame.** Every later frame starts at `opacity="0"`.
- **What moves:** faces rest, smile and blink (`calm`), the kettle steams, the stove burns, a pencil draws, a finger moves
  on the map, the bird pecks, rain falls, the lamp flickers. Nothing else.
- **Never in step.** `phase-1` to `phase-5` give the five rangers different starts.
- **The table of frames** is `tools/figure/css.js`; the tests check the generated block in `app.css` against it.

## 7. The door figure and the mark

- `art.svg`: Bryn standing and waving, front on, a rolled map in her other hand, in the 200 by 220 door box on a
  transparent ground. One `<style>` holds the wave, guarded by `prefers-reduced-motion: no-preference`; without it she is
  still, mid-wave.
- `mark.svg`: 48 by 48, her face in a ring of her red, as Nick's and Louise's marks are their faces. Static.

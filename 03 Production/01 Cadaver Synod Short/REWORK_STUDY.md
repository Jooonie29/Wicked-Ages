# Rework study: what the references do that we don't

Claude Opus 5.5, 2026-11-25. These are my own frame reads of `Vox references/2.mp4`, with refs 1 and 3 for comparison.
- Strips are in the scratchpad: `refstudy/`.
- Neon's detailed catalogue is `Style study - Vox/detail_catalogue_neon.md` (in progress).

## 0. Surface backgrounds, not scenery (user observation, 2026-11-25)
User: "some frames in the references just uses an image of a wall, paper, or any textured background as a background and not a visual scenery about the place or something, maybe you could apply that idea as well to the video rework."

The frames confirm it:
- **ref2:**
  - a plain white plaster wall with the paintings hung on it;
  - a green cutting mat with a grid, holding the painting and the hand;
  - a dark concrete or stone surface for the scattered words and "EDITORS";
  - a brown grid-paper wall for "And a fact";
  - the panelled wood wall for "1892".
- **ref1:** cream paper, blueprint or patent paper, and a black textured card.
- **ref3:** a crumpled paper card ("heres what you need to know") and a wooden desk top for the CTA.

These surfaces act as a **neutral stage**. Cut-outs, props, documents, maps and type sit on the surface, with soft drop shadows, as if laid on a table or pinned to a wall. Location plates are kept for only some shots.

**Apply to the rework:** about 40–50% of shots move onto surface backgrounds:
- aged parchment;
- a dark stone wall;
- a crumpled paper card;
- an oak desk top or ledger;
- black slate or velvet;
- plaster;
- the lead or iron of a sealed door.

Objects and cut-outs are placed on these surfaces (Formosus' portrait, the charge manuscript, the map, the papal seal, the ring and fingers, the odometer dates, the titles) with contact shadows. The camera slides across the surface between them, which also gives free continuity: **one surface, many elements, no cut**.
- **Flow stills:** a few large, detailed surface textures (parchment, stone wall, oak desk, crumpled paper), straight-on, evenly lit, with no objects.
- **Code:** grain, the grid and procedural variations.

## 1. Texture (user note 1)
- **ref2 has a halftone screen over the whole frame, and it is clearly visible.** At 2x zoom it reads as a fine crosshatch dot screen on every surface, including the white type ("18", "EDITORS"). The pitch is about 4.5 px at 720 wide, which is **about 6.7 px at 1080**. It is not soft-light at 2%. It reads like an overlay or multiply at roughly 8–15% contrast, so flat areas visibly carry dots.
- **ref1 is much stronger:** a coarse halftone at about 5.4 px per photo, plus RGB chromatic fringing on serif text.
- **Paper:** ref1 and ref3 use cream crumpled-paper cards (wrinkle maps, not flat colour), and ref1 has blueprint and patent drawings on paper. ref2 uses a cutting-mat grid and a concrete or plaster wall as "surfaces".
- **Ours:** soft-light at amp 20 is invisible, and there is no paper layer at all. **Fix:**
  - a global overlay halftone at about 6.7 px and 45°, strong enough to see on flat dark areas;
  - a paper fibre and crumple texture layer (multiply);
  - grain;
  - halftone baked into the cut-outs;
  - slight RGB split on serif captions.

## 2. Continuity (user note 2): why ref2 feels like one flow
1. **Blur bridge.** The outgoing shot blurs heavily in its last 2–3 f. The incoming shot arrives blurred and sharpens over 3–5 f, while still moving. Example: the title shot → the hallway at 2.5 s.
2. **One recurring world.** The wood-panelled gallery with a lamp holds "1892" (~2.6 s), Munch slides in over it, and it returns with "THE SCREAM", the labels and the painting. Elements slide **in and out over a persistent set** instead of cutting to new places.
3. **Portal zoom-through.** The painting's centre turns into a black square with a photo inside. The square grows, bright white bloom spills out, and the camera flies into the new world (the photo collage). About 10 f.
4. **Carried rotation.** The shot exits with a pull-out and a twist, and the next shot (the green mat) starts already rotated and settles. The motion vector continues across the cut.
5. **Match cut.** The painting stays fixed and the background swaps (green mat → blue spotlight room).
6. **Box collapse.** White bars close in from the top and bottom, and the frame shrinks into a glowing box, then a point. Scattered words then appear around it.
7. **Smoke and cloud wipes** open the video and bridge the hallway ↔ Munch moves.
8. **Text builds across the cut.** The title lockup builds word by word on the VO, and the year types in digit by digit.

**Ours:** 26 pages, each restarting its camera from rest, joined by hard cuts. Only s09→s10 (portal) and s26 (box) use devices. **Fix:** every boundary gets one of these devices:
- blur bridge with carried motion;
- shared set;
- portal;
- carried rotation;
- match cut;
- smoke or cloud wipe;
- whip on a shared canvas.

Shots that are one place (the synod hall s02/s03/s10/s11/s14…) should become **one persistent set** that the camera roams, with elements sliding in.

## 3. Depth (user note 3)
- The ref2 photo-collage world (~9.5–12 s) layers:
  - tilted paper prints at 2–3 depths;
  - cloud and smoke plates at the bottom and top;
  - a plane cut-out flying across;
  - a red highlight;
  - foreground smoke drifting faster than the prints.
- ref3:
  - **blurred foreground silhouettes walking across** (passers-by in hats);
  - blurred foreground hands and crowd in the Oscar shot;
  - sparkle glints.
- ref2's blue room has bokeh light orbs drifting and a hard light cone.

**Ours:** one plate plus one cut-out. **Fix:** 3–5 planes per shot, using new assets:
- grass or weeds at the frame bottom (the grave and the Tiber bank);
- crowd and cleric silhouettes;
- iron bars (the prison);
- loose papers and parchment sheets;
- smoke, mist and cloud plates;
- candle bokeh;
- dust.

## 4. Camera (user note 4)
- The ref2 camera never stops. Even the 5.5 s end shot rotates −11° slowly.
- Long push-ins, e.g. the 1892 wall at s 1→1.31, and long pull-outs (to 0.39–0.58).
- Pans across sets: the vertical tilt up the opening wall, and the hallway slide.

**Fix:** a continuous **world camera** per sequence, with long cubic or expo easings over 2–4 s, instead of a 0.14 s arrival then a 3% drift.

## 5. Sound (user note 5)
Source the whooshes, paper, ticks, impacts, bells, chains, crowd, fire, water, metal and wood from **Openverse** (`get_sfx.py`, CC0 or CC-BY with credits). Pixabay has no API without a key, so it would be manual. Drop the numpy-synth SFX and keep the earshot recorded ones.

## 6. Map (user note 6)
s13 needs a real map texture:
- an aged parchment or engraved map of Rome and Porto (a Flow still);
- or a public-domain period map (Wikimedia, e.g. a 16th–17th-century Lazio or Rome map), with an ink route drawn over it.

## 7. Captions (user note 7)
- ref2 captions are **word-by-word**:
  - "And / a / fact" in white italic serif, centred;
  - each word blurs in and scales;
  - a word is replaced, not accumulated, or scattered to a new position ("it / became / a / symbol / of / fear" around the frame).
- ref3: italic serif phrases mid-frame, with a soft blur-in.
- ref1: words accumulate along a baseline ("history remembers her for her brain").

**Ours:** a 0.9→1 pop only. **Fix:** per word:
- a blur-in (12→0 px over 5–6 f) with scale 1.15→1, opacity, and a slight rise;
- a blur-out as the word leaves;
- some lines scattered around the frame;
- key words in a bigger contrasting style.

## 8. Titles (user note 8)
- **ref2 title:** a layered editorial lockup.
  - Small italic "What if".
  - Huge heavy red serif "Fear" with a drop shadow and soft glow.
  - Small "could be turned into a".
  - Heavy white italic "Painting?".
  - Each piece pops in on its word with a blur.
  - The lockup drifts with the camera and blurs out on the exit.
- **"1892":** heavy italic sans, cream, with a soft shadow.
  - Each digit fades and blur-ins about 3 f apart.
  - A red underline grows L→R with the digits.
- **"THE SCREAM":** a heavy rounded sans, letters revealed one by one.
- **"EDITORS":** heavy sans with a motion-blur slide and rotation.

**Fix:**
- titles become layered lockups that mix sizes and weights;
- blur-in and blur-out on every title;
- glow and soft shadow;
- per-letter or per-digit stagger;
- motion blur on fast moves;
- a red (here crimson or gold) accent underline that grows.

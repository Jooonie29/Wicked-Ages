# STYLE_PLAYBOOK.md

**Wicked Ages: build playbook for the "Vox / EarnEdits promo" style**
Version 1.0, 2026-11-25. For the executor (Opus 5.5 high). Source specs are in `03 Production/Style study - Vox/`.
Planned by Sonnet 5.5; checked by Claude Opus 5.5 against `verification_people_motion.md` and the measured specs (ref1 shot numbers corrected, sound section amended from `sound/crosscheck.md`).

**Source ranking.** Measured values come from `look_spec.md`, `motion_spec.md`, `sound_spec.md` and `verification_people_motion.md`. They outrank Neon's visual impressions wherever the two disagree. This affects tempo (measured 120 BPM, not Neon's 100–116), ducking (there is none, not "smooth ducking"), beat sync (cuts follow words, not beats) and which shots use moving footage. Neon is used here only for layer-build ideas and brand adaptation.

**Hard rules.**
- No AI video anywhere.
- AI is used only for still assets: plates, cut-outs, props, textures.
- Everything else is code. That covers the motlab scenes, captions, ElevenLabs TTS through the FameSpeak API, SFX, and the music edit and mix.
- Never run `motlab render` or `motlab video`. The user exports from the viewer.
- Paid generation (TTS credits, AI stills) happens only when the user asks.

---

## 1. The style in one page

**What it is.** A vertical short in which every frame is a printed-looking still, moved by camera keyframes. A hard-hitting voiceover (TTS) drives the cut rhythm. Keyword labels, stamped years and torn tags pop on at word onsets. A steady 120 BPM bed runs underneath with no ducking. A tick or thump lands on nearly every visual change.

**Reference facts.**
- 720x1280, 30 fps, about 1.2 Mbps.
- ref1 Hedy Lamarr is 32.0 s (960 f).
- ref2 The Scream is 42.2 s (1265 f). It is the main blueprint, about 75% aligned with Wicked Ages.
- ref3 Nolan's Odyssey is 27.3 s (819 f).
- ref3 contains no moving footage. Every person is a static cut-out moved by a 2.5D camera, parallax, blur pulses and crops. This proves a stills-only build works.

**Ten non-negotiables.**

1. **Every picture is a still with print texture.** Never pure white and never true black. Whites sit at 205–235 (ref1 205–214) and blacks at 2–10.
2. **The camera never rests.**
   - Arrival: expoOut `cubic-bezier(0.16,1,0.3,1)` over 45–60 f.
   - Drift: linear, +1..5% scale or 10–60 px.
   - Exit: ease-in over the last 10–14 f, with negative (counter-clockwise) rotation.
3. **Pull-outs dominate.** The reference has 19 pull-outs against 6 push-ins. Typical end scale is 0.47–0.9, or 0.26–0.39 at act ends. Rotation is almost always negative.
4. **Hard cuts are about 85% of cuts.** The rest are named transitions (section 4.4), each used for a specific job.
5. **Cut to words, not beats.** Place cuts in speech gaps or 1–3 f before a word onset. Cuts on a beat sit at chance level in the references.
6. **Captions swap per phrase.** There is no karaoke and no active-word highlight. Keywords get a pop-in label. Replace each caption within 1 f of the next one.
7. **Two or three depth planes per shot.** The foreground moves 1.1–1.5x the background in calm shots, up to about 5x for a table-edge foreground. A heavily blurred foreground silhouette crosses at 3–5x plate speed whenever a shot needs life.
8. **Opening is dense.** The first 10 s holds roughly twice the cut density of the rest. The outro is one long hold of 55–170 f.
9. **Sound is a flat grid plus ticks.**
   - The 120 BPM bed is static, 10–16.5 LU under the voice, with no ducking.
   - SFX run 41–49 per minute, with no reverb and no riser longer than 0.4 s.
   - SFX lead the visual by 1–2 f, and swells start 7–9 f early.
10. **Living people are never AI video.** Use public-domain archival film, 2.5D micro-motion stills, period art, or static cut-outs with parallax (section 7).

**Conflict to note.** The `dark-psychology-video` skill's narrated-reels typography rules ("small sleek sans, no italics, no highlight plates") do not apply here. That is a different channel. The Vox style is italic serif plus pop-in labels.

---

## 2. Look system

### 2.1 Canvas and safe margins

| Item | Value |
|---|---|
| Working canvas | 1080x1920 for delivery, or 720x1280 as in the references. Author in normalised units (0–1) so either size works. |
| FPS | 30 |
| Duration | 30–45 s (target 35 s = 1050 f) |
| Type safe (sides) | at least 5.4% (39 px at 720 wide, 58 px at 1080) |
| Type safe (vertical) | y 7–73%. Nothing important in the bottom 25% (y > 960 at 1280 high) except a subject's body. |
| Platform UI safe (1080x1920) | nothing important in the top 220 px, bottom 380 px or right 120 px |
| Caption band | x 24–82%, y 37–73% (the T12 zone) |

The type-safe zone and the platform-UI zone overlap. Use the stricter of the two for any text.

### 2.2 Layer order (back to front)

1. Background plate (surface or scene)
2. Texture (paper, wall, mat, cloud)
3. Cut-outs, each with its shadow
4. Graphics (underlines, tags, cones, frames)
5. Type
6. Global vignette
7. Optional global halftone adjustment layer, ref2 style
8. Optional scan lines, ref1 style. In ref1 they sit above everything, including the type.

### 2.3 Grade per look family

Pick one family per video and keep it. The three references are three families.

| Family | Source | Grade | Use for Wicked Ages |
|---|---|---|---|
| **A: Museum brown** | ref2 | Split warm. Highlights get b +16..+43 and shadows b +2..+7, with full range to 250. Room `#221713` / `#3e281c` / `#5f3c2b`, lit centre `#906d58`, hot spot `#d9c6b7`. | Main family. Remap to crypt black with gold light (section 11). |
| **B: Archive paper** | ref1 | Lift +3..10, gain about 0.82. Paper `#bdbfbf` (range `#bcbebe`–`#bfc2c1`), blacks `#0b0d0f`. Blueprint ghost lines at 15–25% opacity. | Document and edict beats. |
| **C: Crushed desk** | ref3 | Blacks 2–4, whites capped 205–235, warm highlights b +8..+13. Crumpled paper `#a4a5a7`–`#b8b9bb`. Desk wood `#562d1f` / `#6f4232` / `#90604e`. | Cold or betrayal beats and cut-out-heavy shots. |

### 2.4 Halftone

Bake the halftone as a procedural dot screen applied to a still before or after it is transformed, depending on the family.

| Family | Dot shape | Pitch | Angle | Scope | Strength |
|---|---|---|---|---|---|
| ref1 | round dots | 5.39 px | 60 and 150 degrees | **Per photo.** The screen moves with each photo. Photos and footage only, never type or graphics. | visible |
| ref2 | square lattice | 4.47 px diagonal, 6.3 px on axis | 45 degrees | **Global.** A screen-locked adjustment layer over everything. | RMS about 1.9% (subtle) |
| ref3 | dots | 2.95 px | about 45 degrees | **Baked per layer or still before transforms,** so it scales with the image. | RMS 6–7.5% |

**Default for Wicked Ages: the ref2 global screen.** Use 4.5 px diagonal at 45 degrees and about 2% RMS. It is cheap, consistent and unobtrusive on a 1080 render. Scale the pitch by canvas width (1080/720 = 1.5, so 6.7 px).

Implementation: a canvas `CanvasPattern` of one tile, drawn with `globalCompositeOperation = 'multiply'` or `overlay` at alpha about 0.02–0.06. For per-photo screens, render the dot pattern into the photo's offscreen canvas before drawing it with its transform.

The angle convention differs by 90 degrees between the measurement runs. Judge by eye and match the reference frame side by side.

### 2.5 Scan lines (ref1 family only)

- Horizontal, 5.39 px period, about 12% peak-to-peak, multiply, static (they do not move).
- Per-channel amplitude R 0.09 / G 0.12 / B 0.10, with phases 0 / 30 / 60 degrees.
- Chromatic aberration is for type only: R channel +1.5 px up, B channel 1.5–2 px down.
- For Wicked Ages the lines are optional. If used, drop to 6% and prefer etching or dust grain (section 2.9).

### 2.6 Vignette

Radial multiply on the whole frame, shaped as a per-edge multiplier:

| Family | Corner | Bottom | Top | Sides | Falloff starts at |
|---|---|---|---|---|---|
| ref2 | x0.65 | x0.53 | x0.80 | x0.77 | r = 0.6 |
| ref3 | x0.67 | x0.65 | | | r = 0.3–0.4 |

Wicked Ages default is the ref2 numbers. There is no live grain in any reference, so do not add animated noise.

### 2.7 Cadence (frame stepping)

| Family | Cadence | Formula or rule |
|---|---|---|
| ref1 | Stepped on 3s (10 fps). Images change only on f ≡ 2 (mod 3). Also a 6 fps jitter layer and gate weave of 0.3–1.7 px. | `tq = floor((f-2)/3)*3+2` and render the scene at `tq/30`. |
| ref2 | Smooth (on 1s). The first 2 s run on 2s. | none |
| ref3 | 12 fps on stills (2-3-2-3 pattern), with a 2 s paper boil. | `tp = floor(t*12)/12` |

**Wicked Ages default:** smooth camera (on 1s) with a held-poses pattern on cut-outs. Use `tp = floor(t*POSES)/POSES` with POSES = 12 for micro-motion and 8 for stop-motion crumples. Use the ref1 3s step on archival film (section 7) because it best disguises still-based motion.

### 2.8 Surfaces

| Surface | Spec |
|---|---|
| ref1 paper | `#bdbfbf`, blacks `#0b0d0f`, blueprint ghost 15–25% |
| ref2 brown room | `#221713` / `#3e281c` / `#5f3c2b`, lit centre `#906d58`, hot spot `#d9c6b7` |
| ref2 orange board | `#5e1f0d` / `#7a2c14`, 26 px cells, spotlight |
| ref2 white wall | `#dedede`, board lines every about 8 px |
| ref2 green mat | lit `#376244`–`#44845d`, shadow `#132926`, cells 20.0 x 21.8 px, major line every 5 cells |
| ref2 teal room | `#0d1922` to `#59737c`, cone `#a4c7cf` |
| ref2 dark board | `#101411`–`#242726` |
| ref3 crumpled paper | `#a4a5a7`–`#b8b9bb` |
| ref3 desk wood | `#562d1f` / `#6f4232` / `#90604e` |

The ref2 green-mat cell is 20.0 x 21.8 px. An earlier 34.7 px figure was wrong.

### 2.9 Cut-out edges and shadows

| Context | Shadow |
|---|---|
| White wall | black multiply 55–60%, offset 6–8 px at 135 degrees, blur 22–26 px |
| Brown room | black multiply 60%, 10–12 px straight down, blur about 30 px |
| ref1 cut-outs | no shadow, hard edges |
| Torn sticker or tag | no shadow, edge jitter std 0.77 px, 1–2 px pale fibre rim |

Cut-out keying: generate on a flat background, then run `key.py` (`--tol`, `--keep-pockets`, `--no-bottom`). Feather the alpha by 0.6 px only.

For torn edges, build a polygon edge from 1D noise (std 0.77 px, 2 octaves) plus a fibre rim stroke in paper colour at 1–2 px.

### 2.10 Light effects

| Effect | Spec |
|---|---|
| Picture-light cone | warm `#f4da83` to `#906d58` to transparent, elliptical about 1.6:1, radius about 45% of frame width, screen or additive |
| Portal bloom halo | 40–60 px, white additive |
| Magnifier pill | white border 4–6 px, red glow `#dd0004`, cone `#c42c1f` at 35–50% |
| Bokeh dots | 20–40 px, low alpha, slow drift |
| Sparkle glints | 20–30 px, 6–10 f twinkle |
| Glint sweep | 17 f, linear, screen blend, masked to the object |

### 2.11 Accent colours in the references

Red `#d7021e` / `#c90012`, yellow `#f7e93a`, WW stencil `#851e2f`, ref3 yellow-green `#d2e441` scribble loop (3.8 px) and trim-path spiral. Section 11 maps these onto the Wicked Ages palette.

---

## 3. Typography and captions

### 3.1 Text styles

| ID | Role | Reference font | Wicked Ages substitute | Size | Colour | Position and animation |
|---|---|---|---|---|---|---|
| T1 | Serif italic on paper | Instrument Serif Italic | Cormorant Garamond Medium Italic | about 5% of height | ink `#2c1a34` | centre 50/50, word pop |
| T2 | Bold caps | Inter Bold | Cormorant SC Bold | | `#a7aea8` | RGB split (ref1 only) |
| T3 | Year odometer | serif italic numerals | Cormorant Bold Italic | | `#5a4b59` | odometer (section 4.6) |
| T4 | Hero title ("Fear") | Playfair Display Black Italic, 8.3% ink (about 106 px at 1280) | Cormorant Bold Italic | 8.3% of height | `#d7021e` (crimson in WA) | at 55/14, letter-by-letter |
| T4b | Small title lines | | Cormorant Bold | | `#f2f0f0` | under T4 |
| T5 | Year stamp | Archivo Black, 9.9% (about 127 px) | Cormorant Bold | 9.9% of height | cream `#f9e8cf` | red underline `#c90012`, 288x20 px, 7 f wipe |
| T6 | Sticker | Archivo Black caps on yellow | Cormorant SC Bold on parchment strip | 269x82 px | `#ca0f0c` on `#f7e93a` | torn tag reveal |
| T7 | Heavy extended caps | Archivo Expanded Black or Dela Gothic One | Cormorant Bold caps, +0.04em tracking | | `#e0cabc` | tilted −10..−15 degrees |
| T8 | Labels | Inter SemiBold | Cormorant SC Bold | | `#fef2ec` | hard-in, 15–35 f stagger |
| T9 | Serif italic word | Playfair Display Italic | Cormorant Bold Italic | | cream `#fef3de` on orange, or `#272729` on white | word pop |
| T10 | Typed sentence | Inter Medium, block cursor | Cormorant Garamond Medium | | `#cadfcf` | typewriter 1–1.1 chars/f |
| T11 | Scattered words | Inter SemiBold | Cormorant Bold | | `#ddddda` | hard-in, scatter |
| T12 | Phrase caption | Instrument Serif Italic or Cormorant Garamond Medium Italic | **Cormorant Garamond Medium Italic** | x-band 2.3–2.9% (about 30–37 px at 1280) | `#e0e6e8`–`#eedbd1` | soft shadow (±6, 2), 1–3 words |
| T12b | Boxed caption | | Cormorant SC Bold in a box | 95 px tall box, about 12 px padding | box `#060506`, text `#f2eff0` | |
| T13 | Paper-card caption | | | | black `#030103` | one word per card (ref1) |
| T14 | Big roman "story." | DM Serif Display, 17% ink | Cormorant Bold (roman) | 17% of height | `#dadbdb` | |
| T15 | CTA | Playfair or Cormorant Bold Italic | Cormorant Bold Italic | | | two lines, leading about 0.85, bleeding off the left edge |
| T16 | Bubble | Inter Bold in a pill, 89 px tall | skip (ref3 comedy) | | `#2e2016` on `#ddd4c3` | |

Font identities are visual guesses. For Wicked Ages the brand rule is Cormorant. Fetch with `get_font.py` and check that the weight exists.

Tracking is 0, except small-caps labels at +0.04em.

### 3.2 Caption logic (T12)

- Source: `words.json` from TTS alignment, giving word onsets (±0.05 s).
- Chunking: 1–3 words per phrase, broken at punctuation first and at a maximum of 3 words or about 18 characters otherwise.
- Swap (not karaoke): at the first word's onset minus 1 f, the new phrase replaces the old one. There is no fade, only a hard swap or the word pop.
- Hold: until the next phrase onset, with a maximum of 30 f. Fast speech holds 9–12 f. Phrase captions hold 27–30 f.
- Moving captions: the phrase jumps among x 24–82% and y 37–73% to avoid sitting on a face. Pick the position with the lowest face and subject overlap. Keep at least 6% horizontal distance from the previous position.
- No active-word highlight. A keyword can instead get a pop-in label (T8) at the same onset.
- ref1 uses one word per paper card. ref2 shows keywords and labels only (no full captions). ref3 uses full phrase captions. **Wicked Ages default: full phrase captions (T12) plus 3–5 keyword labels (T8/T5).** This keeps the channel accessible without losing the Vox feel.

### 3.3 Hook-title build

1. Frames 0–20: background plate, with the smoke wipe or hard cut. No text.
2. Word 1 pops at the first word's onset minus 2 f. Word pop: hard-in, scale 0.68–0.81 to 1.0 in 9–12 f with expoOut, at most 1% overshoot.
3. Letter-by-letter option (ref1 T4): one group of letters per 3 f, each rising from y +15% of cap height.
4. A small title line (T4b) follows 6–9 f after the main word.
5. A year stamp (T5) lands at the first date word. It uses a hard-in, then the underline wipe 7 f long with `(0.25,0.46,0.45,0.94)`.
6. The title exits with the camera exit (last 10–14 f), or is replaced by the next caption.

---

## 4. Motion vocabulary

All curves are `cubic-bezier(x1,y1,x2,y2)`. In motlab: `import {cubicBezier, tween, spring, stagger} from '/__motlab/motion.js'`. One block of timing constants lives at the top of each scene, and the scene EVENTS are built from it.

### 4.1 Camera moves

| Move | Curve | Duration | Amount | Notes |
|---|---|---|---|---|
| **Arrival** | expoOut `(0.16,1,0.3,1)` | 45–60 f | t50 about 6 f, t90 about 20–26 f (an exponential approach, tau = 8 f) | Starts fast, then settles. The default for every shot start. |
| **Slow pan** | `(0.33,0,0.67,1)` | 45 f | 280–340 px | Large pans are horizontal, 200–460 px. |
| **Drift** | linear | rest of shot | +1..5% scale, or 10–60 px | Never stops. |
| **Exit** | ease-in `(0.42,0,1,1)` or strong `(0.7,0,0.84,0)` | last 10–14 f (max 21) | rotation −10..−12 degrees (act ends −22..−34), scale x0.86..0.9 (outro x0.26) | The cut lands at peak velocity. The next shot may keep the residual rotation. |
| **Pull-out** | arrival curve reversed in scale | 45–90 f | end scale 0.47–0.9, or 0.26–0.39 at act ends | Use for about 75% of zoom moves. |
| **Push-in** | expoOut | 30–45 f | +10..25% | Use sparingly, for emphasis on a single object. |
| **Reframe jump cut** | hard | every 25–37 f | scale x1.2..1.5 | ref3 frames 300–395. |

**Rule:** the camera moves in one direction per shot, with no reversals.

### 4.2 Parallax

- Use 2–3 planes. Foreground:background speed is 1.1–1.5x in calm shots and up to about 5x for a table-edge foreground.
- Add a heavily blurred foreground silhouette (blur 25–40 px as built, which reads as about 8–12 px) that crosses at 3–5x the plate speed. Measured sigma is at least 3 and the 8–12 figure is visual.
- The ref3 map table (frame 408) scales about 12x more than the background and moves in the opposite direction.
- Implement it as one camera transform `(x, y, s, rot)` applied to each plane with a depth factor `k`: `plane.x = cam.x*k`, `plane.s = 1 + (cam.s-1)*k`.

### 4.3 Hard cut and focus transitions

| Transition | Spec |
|---|---|
| **Hard cut** | About 85% of cuts. Exact to the frame. |
| **Defocus-in after a cut** | 3–5 f, blur 16 to 0 px, easeOut. Use on every second or third hard cut for variety. |
| **Defocus-out** | 2–3 f, blur 0 to 12 px, then cut. |
| **Blur match** (ref1 f758) | The same image is blurred, re-framed inside a gold frame, then a pull-out. |
| **Focus-blur match cut** (ref3 19.9–20.1 s) | Sigma 2, 5, 6.5, 4.5, 1.5 px over 8 f, with the image swap at the peak (6.5). |

### 4.4 Named transitions

| Transition | Frames | Build |
|---|---|---|
| **Smoke or cloud wipe** | 20 f | 3–4 cloud plates at speeds 1 / 1.3 / 1.7x, scale +5..15%. Use procedural fbm smoke or a real stock smoke still sequence (not AI video). The next shot is revealed through it. |
| **Slide-in cut-out** | 19–25 f | x +196 px to 0, scale 1.175 to 1.0, expoOut. Munch cut-out: cx 596 to 400, scale 1.175 to 1.0, about 25 f. |
| **Portal zoom-through** | 10–11 f | A black square mask scales 0 to full with expoIn `(0.7,0,0.84,0)`. A white additive glow peaks at f+7..8 (about 27% white pixels) and decays to 0 by f+13. Mean luma goes 91 to 175, peaking at f282–283. In ref2 the portal opens over the painting's mouth at 9.17 s. |
| **Box collapse** | 18 f | White bars enter top and bottom. The frame scales to a glowing box, then to a point. ref2: 33.83–34.45 s, with the collapse itself at f1014–1032. Use for the end of the story, before the end card. |
| **Whip zoom (fake cut)** | 5 f | A fast scale push with directional blur (motionBlur, 8 samples, shutter 0.5/fps). |
| **Match cut** | 0 f | Keep the subject's transform and swap the background plate. ref2 31.8 s: green mat to blue room. ref3 4.4 s to 6.63 s: warm gold to cold slate, same framing. |
| **Rotational match** | 0 f | ref2 28.67 s. Exit rotation of about −30 degrees carries over the cut, and the next shot starts at the same angle then unwinds. |

### 4.5 Element animation

| Element | Spec |
|---|---|
| **Word pop** | hard-in, scale 0.68–0.81 to 1.0 in 9–12 f, expoOut, at most 1% overshoot. Hold 9–12 f (fast) or 27–30 f (phrase). |
| **Letter-by-letter (ref1)** | one group per 3 f, rising from y +15% of cap height. |
| **Typewriter** | 1–1.1 chars/f (ref1: 3 chars per 3-f step), block cursor blinking every 8 f. |
| **Digit stagger** | each digit 4–6 f, stagger 3 f, opacity 0 to 1 and blur 8 to 0. |
| **Underline wipe** | 7 f, left to right, `(0.25,0.46,0.45,0.94)`. |
| **Torn tag reveal** | 11 f, width wipe, easeOutQuad, width 60 to 260 px. |
| **Chip or card slide** | from at least 240 px off-screen, stagger 21–27 f, settle about 45 f, exponential tau 13 f (about `(0.12,0.8,0.3,1)` over 45 f), no overshoot. |
| **Corner fly-in x4 ("four versions")** | from the four corners at f616. t50 about 12 f, settle about 32 f (f648), scale 0.3 to 1. |
| **Glint sweep** | 17 f, linear, screen blend, masked. |
| **Sparkles** | 6–10 f twinkle. |
| **Label stagger** | hard-in, 15–35 f between labels. |
| **Pendulum painting swing** | damped swing about a nail: +28, −14, +6, −2, 0 degrees. Each half-period is about 14–16 f, shrinking. Use `spring({stiffness, damping})` or a manual keyframe list. |
| **Odometer** | 1940 to 1990 in 5-year steps, ease-in-out with vertical blur between steps. Each digit column is a strip of numerals masked to one cell. |
| **Stop-motion crumple** | 4–6 hand-made still stages, swapped on 3s (every 3 f). |

### 4.6 Keyframe cheat-sheet

| Name | Property | Frames | Curve | Values |
|---|---|---|---|---|
| ARRIVE | camera scale or position | 45–60 | `(0.16,1,0.3,1)` | start offset 12–25% from rest |
| DRIFT | camera | rest of shot | linear | +1..5% scale, or 10–60 px |
| PAN | camera x | 45 | `(0.33,0,0.67,1)` | 280–340 px |
| EXIT | camera rot + scale | last 10–14 | `(0.42,0,1,1)` / `(0.7,0,0.84,0)` | rot −10..−12 deg, scale x0.86..0.9 |
| ACT-END EXIT | camera rot + scale | last 14–21 | `(0.7,0,0.84,0)` | rot −22..−34 deg, scale x0.26–0.39 |
| DEFOCUS-IN | blur | 3–5 | easeOut | 16 to 0 px |
| DEFOCUS-OUT | blur | 2–3 | easeIn | 0 to 12 px |
| WORD POP | scale | 9–12 | `(0.16,1,0.3,1)` | 0.68–0.81 to 1.0 |
| UNDERLINE | width | 7 | `(0.25,0.46,0.45,0.94)` | 0 to full |
| TAG REVEAL | width | 11 | easeOutQuad | 60 to 260 px |
| CARD SLIDE | x | 45 | `(0.12,0.8,0.3,1)` | from at least 240 px off-screen |
| CUT-OUT SLIDE | x, scale | 19–25 | expoOut | +196 to 0, 1.175 to 1.0 |
| PORTAL | mask scale | 10–11 | `(0.7,0,0.84,0)` | 0 to full, glow peak f+7..8 |
| BOX COLLAPSE | scale | 18 | expoIn | 1 to point, bars top and bottom |
| WHIP | scale + blur | 5 | easeInOut | x1.0 to x2.0, directional blur |
| SMOKE WIPE | plates | 20 | linear | speeds 1 / 1.3 / 1.7x, scale +5..15% |
| PENDULUM | rotation | 60–75 | damped | +28, −14, +6, −2, 0 deg |
| ODOMETER | digit y | per step 6–8 | easeInOut | 5-year steps, blur on motion |
| GLINT | x | 17 | linear | across masked object |
| FOCUS MATCH | blur | 8 | custom | 2, 5, 6.5, 4.5, 1.5 px, swap at peak |

---

## 5. Edit rhythm

### 5.1 Shot-length targets

| Reference | Average shot | Cuts per 10 s | Notes |
|---|---|---|---|
| ref1 | 1.28 s | 7.5 | very fast, stepped on 3s |
| ref2 | 2.64 s | 3.56 | blueprint for Wicked Ages |
| ref3 | 1.52 s | 6.2 | jump-cut style |

- Listy hooks: 1–1.5 s per shot.
- Explanatory beats: 2–3 s.
- Outro: one hold of 2–5 s (55–170 f).
- The opening 10 s is the densest window (11, 5 and 5 cuts across the references).
- **Wicked Ages target:** about 5 cuts per 10 s overall, shaped 7 / 5 / 4 / 3 across the four 10-s windows.

### 5.2 Where cuts land

- 33–73% of reference cuts fall in speech gaps, and many land within 6–90 ms (up to 1 frame) before a word onset.
- Cuts on a beat sit at chance level (14–39%). **Cut to words, not beats.** Snap each cut to `onset − 1 f` of the first word in the new shot, or to the middle of the preceding gap.
- Shots become each other: end each shot with the camera exit and start the next with the residual motion (rotational match) wherever possible.

### 5.3 Beat map per 10 s (Wicked Ages 35-s template)

| Window | Cuts | Job | Dominant devices |
|---|---|---|---|
| 0–10 s (f0–300) | 6–7 | hook, year stamp, the first labels | smoke wipe, word pops, ostinato drop on the year, portal zoom-through near 9 s |
| 10–20 s (f300–600) | 4–5 | explain the mechanism | magnifier, document crumple, parallax with the blurred silhouette |
| 20–30 s (f600–900) | 4 | escalate, then flip | warm-to-cold match cut, odometer, rotational match |
| 30–35 s (f900–1050) | 2–3 | twist, then CTA | 0.7–1.0 s pause, bell, box collapse, end card hold |

---

## 6. Sound system

### 6.1 Voiceover (TTS through FameSpeak)

**Pipeline rules** (from the `dark-psychology-video` skill, `references/narrated-reels.md`):
- API: ElevenLabs via FameSpeak. Key at `~/.config/famespeak/key`. Never print or log it.
- Header `User-Agent: reel-builder/1.0`. One generation at a time. Poll, then download the mp3 at once.
- Cost is 1 credit per character. Cache by `sha1(voiceId|say|retake)`.
- Only generate when the user asks (motlab rule).
- Voice ID `JsrIJzhkegmrtozsL1wV` was the user's choice for the reels. It is not necessarily the Wicked Ages voice. **Audition candidate voices against `ref2/stems/vocals.wav`** (f0 median about 195–203 Hz) and ask the user to pick.

**Reference voice (measured).**
- TTS at 156–163 WPM narration. f0 median about 195–203 Hz.
- Steep high-pass at 135 Hz, −3 dB/oct tilt, dry, mono, crest about 15 dB.

**Settings.**

| Setting | Reference-match | Wicked Ages (default) |
|---|---|---|
| Stability | 0.40 | 0.50 |
| Similarity | 0.78 | 0.80 |
| Style | 0.25 | 0.20 |
| Speed | 1.06 | 1.00 |
| Speaker boost | on | on |
| Target pace | 156–163 WPM | **145–150 WPM** (heavier, darker) |

These settings are inferred from the output, not known. Confirm by A/B.

**Breaths.** (cross-check §5) The ref2 blueprint keeps soft TTS inhales before most sentences, about 25–27 dB under speech. ref1 has none, ref3 one. Keep breaths at −25 to −30 dB re speech, or gate them for a tighter read. Never leave them at full level.

**Pauses.**
- Comma: 0.18–0.40 s.
- Sentence: 0.22–0.55 s.
- 0.7–1.0 s only before the twist and before the CTA.
- If the read runs long, `vo.py build` can compress gaps with `GAPK=0.88–0.9`.

**VO chain (in order).**
1. High-pass 125 Hz, 24 dB/oct.
2. Match EQ: −3 dB/oct tilt.
3. De-ess 5.5–9 kHz (sibilants about 10.5 dB under vowels).
4. Compress 3:1, 5 ms attack, 60 ms release, 4–6 dB gain reduction.
5. Limit to −3 dBFS.
6. Normalise to −15 LUFS momentary.
7. Mono, dry (no reverb).

Use the tested ffmpeg one-liner in `sound_spec.md` §8.2 verbatim. Do not rebuild it from this list.

### 6.2 Music

| Item | Spec |
|---|---|
| Tempo | **120.0 BPM** (beat 0.499 s, bar 2.0 s). ref1 has no stable grid (about 94 BPM). The tool's and Neon's tempos were wrong: Neon heard 90–92 for ref2, and an independent re-check gives ACF 0.23 at 120 against 0.11 at 90 (`sound/crosscheck.md`). Cuts follow words, so a darker 88–95 BPM bed is acceptable if it fits better, but 120 is the reference. |
| Grid at 30 fps | 15 f per beat, 60 f per bar |
| Bed level | −25 LUFS momentary (−27 to −29 if the script is dense). This is 10–16.5 LU under the voice. |
| Ducking | **None.** The bed is static. Separate the voice by EQ and level only. |
| Start | Full level on frame 0. No fade-in. |
| End | **The music ends with the story.** In ref2 the bed falls about 20 dB within 1 s at 36.5 s, when the payoff line ends, and the CTA plays dry with Foley. ref1 fades before its CTA. ref3 (comedy) runs through. Wicked Ages: end on a downbeat hit or cut as the last story line ends, and let the end card play dry or on a drone tail. |
| Key | ref2 is centred on D (G pedal at the start). ref3 is E minor. Wicked Ages is D minor. |

**Dark variant (Wicked Ages).**
- Progression: Dm, Bb, C, A, two bars each (8 bars = 16 s, then repeat). Use a Phrygian Eb on reveals.
- Layers:
  - 8th-note staccato piano or pizzicato ostinato D–A–F–A.
  - A cello or contrabass drone on D.
  - A sub boom (40–50 Hz) on dates.
  - A reverse cymbal or riser over 2–4 beats before a transition.
  - A distant bell on the twist.
- Arrangement: drone alone under the hook, then the full ostinato enters on the first date stamp (about 2.8 s). Strip back to drone under the twist pause.
- The reference tracks were probably stock music, so source or generate the bed separately. Options: a Suno-style prompt, or a library search ("dark cinematic ostinato 120 bpm", "tense documentary underscore D minor"). Free sources: Pixabay, YouTube Audio Library, Incompetech (credit required), FMA (CC0 or CC-BY), Uppbeat.
- Do not embed a commercial song in the MP4. The platform can mute the reel.

### 6.3 SFX palette

Levels are 100 ms peaks relative to the voice median (LU).

| ID | Sound | Level | Used for |
|---|---|---|---|
| tick | 2.0 kHz sine, 35 ms decay | −3 LU | every label and keyword pop (one sample reused, spaced 0.5 s apart in ref2: 7.45 / 7.95 / 8.45 s) |
| cut_crack | high-passed noise, 50 ms | −8 LU | transitions |
| sub_swell | 35 to 60 Hz over 0.27 s | 0 LU | start 7–9 f early, into a transition |
| sub_thump | 90 to 48 Hz, 180 ms | −2 LU | on cuts (ref3 puts a 55 Hz thump on every cut) |
| air_whoosh | filtered noise | −14 LU | whip zooms and slides |
| typing | key clicks | −20 LU | typewriter |
| paper_rip | | −14 LU | torn tag reveal |
| paper_crumple | | −9 LU | crumple stages |
| shutter_barrage | | −20 LU | camera flashes |
| flash_riser | up to 0.4 s | −9 LU | portal |
| implosion | | −12 LU | box collapse |
| ding_hit | **dark version: 98 Hz church bell, 3 s decay** | −9 LU | the twist and year stamps |
| flyby | | −11 LU | passing silhouettes and objects |
| crowd | | −15 LU | hushed crowd beds |
| dark_foley_kit | quill, wax seal, chains, creaks, fire | −14 LU | per-shot props |

**Three tiers** (Neon, `neon_listen_common.md` §3–4).
- **Movement glue:** whooshes and parchment slides on every camera move.
- **Text punctuation:** one identical dry tick per label list, typewriter or quill ticks on typed text, a brass clockwork ratchet on year jumps.
- **Hero Foley:** 1–3 moments per short. Examples are a paper rip or crumple, a riser into a sub drop at the climax, and one literal historical sound (bell, fire, chains, cavalry rumble, crowd murmur).

In ref3, the sub thump on cuts is a real SFX, not a kick leak (cross-check §9). Avoid the playful pitch-up bubble-pop in dark stories. If the music has busy percussion, halve the text clicks.

### 6.4 Sync rules

- Density is 41–49 SFX per minute, one every 1.2–1.5 s. 63–79% start under speech. Keep a similar density.
- SFX lead the visual change by 1–2 f.
- Swells start 7–9 f early.
- No reverb on SFX and no riser longer than 0.4 s.
- Word cards are either all clicked or all silent. Never mix.
- Use one house tick for all labels and one sub plus crack pair for transitions.
- In motlab, `mix.py` takes a `cues.json` of `{event, file, role}`. Default role levels: hit −4, whoosh −9, riser −12, click/ui/pop/tap/key/tick −14, ambience −24 dB. `--voice` ducks SFX 9 dB under speech. `--quant` snaps to the grid. It warns about repeats, so vary samples. The reference's palette levels above are in LU against the voice. Start from the table and adjust by ear.
- Generate SFX in code with `synth_sfx.py` (tick, thump, swell, whoosh). Pull sampled sounds with `get_sfx.py` (Openverse, CC0 by default).
- Source list: Freesound CC0, Pixabay (no credit needed), Sonniss GDC, ZapSplat (attribution required). **BBC RemArc is not cleared for monetised YouTube.**

### 6.5 Mix and master

| Target | Value |
|---|---|
| Integrated loudness | about −14 LUFS (reference −14.3). Wicked Ages: I = −14 ±0.3 |
| LRA | at most 3 (reference 1.7–1.9) |
| True peak | at most −1.0 dBTP (the Wicked Ages narrated-reels convention is −1.5 inside loudnorm) |
| Short-term | between −15.5 and −12.7 LUFS |
| Voice | about −15 LUFS momentary |
| Bed | 10–16.5 LU under the voice, static |
| Codec | AAC, 48 kHz, 256 kbps |

Master chain: glue compressor 2:1 with 1–2 dB reduction, then a true-peak limiter at −1.0 dBTP with 4x oversampling, then two-pass loudnorm (`I=-14:TP=-1:LRA=3`; measure on pass 1 and feed `measured_*` into pass 2). Verify with `ffmpeg -i out.wav -af ebur128=peak=true -f null -`. The reference true peak was about 0 to +0.9 after AAC, so leave headroom.

---

## 7. Moving people without AI video

**Facts from the reference review.**
- ref1 people (Hedy, WWII soldiers) are real archival film.
- ref2's Munch at the easel (0–2.53 s) and the gesturing cut-out (4.2–6.0 s) are AI video. **We do not copy this.**
- ref3 has no moving footage at all.
- ref1 #26 (headphones silhouette), the pin-up and the crumple are stills or stop-motion.
- ref2's brush hand and CTA hands are static cut-outs, and the CTA hands are mirrored copies.

### 7.1 Decision tree

For each shot that needs a person, go down the list and stop at the first option that works.

1. **Real public-domain archival film** (ref1's approach).
   - Sources to check: Prelinger Archives, NARA, Library of Congress, Wikimedia Commons, Internet Archive.
   - Confirm the public-domain status per clip and log it in `assets/footage/SOURCES.md`.
   - Grade to the family (section 2.3), add per-photo halftone and the 3s step (section 2.7). Maximum clip use is about 2 s per shot, cut on words.
   - For anything before about 1930, expect scarce footage. Move to option 2 or 3.
2. **2.5D layered still with micro-motion.** This is the default for photoreal figures.
   - Generate the still (section 9). Split it into 3–4 depth layers with `split.py` (polygon layers): background, mid-ground, subject, foreground silhouette.
   - Camera parallax per section 4.2.
   - Micro-motion with `puppet.js` (`Puppet.create(img, pins, {cols:64})`, moves `{dx,dy,rot,s,ox,oy}`, WebGL2):

     | Motion | Value |
     |---|---|
     | Limb pin rotation | ±2–4 degrees, period 24–36 f, on 12 fps poses |
     | Head tilt | 1–2 degrees, period 40–60 f |
     | Breathing scale | 1.000 to 1.008, period 60–90 f, about the chest |
     | Blink | none (avoid uncanny eyes). Keep eyes static. |
     | Blurred foreground silhouette | crosses at 3–5x plate speed (section 4.2) |
     | Atmosphere | smoke, dust or light flicker (amplitude 4–8% over 6–9 f) |

   - This reads as alive at 0.5–2 s shot lengths.
3. **Period art** (paintings, engravings, woodcuts). These look intentional when they don't move, which suits dark history. Prefer public-domain scans (museum open-access collections, Wikimedia Commons) over AI-made art. Animate with camera moves, a slow reveal wipe and a single light flicker.
4. **Static cut-out in a 2.5D rig (the ref3 method).** Key the figure, place it on a plate, and move the camera, parallax layers and blur pulses. ref3 proves viewers accept this for an entire 27-s video.

### 7.2 Maximum hold times

| Source | Max hold |
|---|---|
| Photoreal still person, no micro-motion | about 1.5 s |
| Photoreal still with micro-motion (option 2) | 2.5 s |
| Archival film clip | 2 s (stepped on 3s) |
| Period art | 3 s (with camera drift) |
| Static cut-out with parallax and a blur pulse | 2.5 s |

The ref1 10-fps stepping is the best disguise: swap 2–3 stills on 3s.

### 7.3 Difficulty ratings

| Reference shot | Original method | Substitute | Rating |
|---|---|---|---|
| ref1 #9 trucks, #10 head turn, #13 soldiers, #20 live Hedy | archival film | public-domain film, or option 2 or 3 | Hard |
| ref2 #1 Munch at easel | AI video | option 3 (period art) plus smoke | Hard |
| ref1 #16 page crumple into bin | stop-motion or stock paper crumple | 4–6 hand-made stages on 3s | Medium |
| ref2 #3 Munch cut-out, #13 hand puppet | cut-outs | option 4 | Medium |
| everything else, including all ref3 people | stills | option 4 | Easy |

Read any "AI video, medium or hard" rows for ref3 in `motion_spec.md` as "still cut-out, easy". That is the Erratum.

---

## 8. Per-shot rebuild recipes

Times are from `motion_spec.md` §1 and the Neon shot files. Treat them as ±0.3 s and re-derive exact frames from the reference when building. Every "no-AI build" cell assumes the section 7 tree. **HARD** marks shots that need extra care.

### 8.1 ref1: Hedy Lamarr (25 shots, 32.0 s, archive paper, stepped on 3s)

| # | Time (approx.) | On screen | Layers | Camera and keyframes | In / out | SFX | No-AI build |
|---|---|---|---|---|---|---|---|
| 1 | 0.0–1.1 | hook text on paper | paper `#bdbfbf`, T1/T2 type | arrival 45 f, drift +2% | hard in / hard cut | tick on first word | paper plate + word pop, RGB-split on T2 |
| 2 | 1.1–1.6 | pin-up cut-out | paper, cut-out, blueprint ghost | pull-out to 0.9 | hard / hard | tick | still cut-out (pin-up), per-photo halftone |
| 3 | 1.6–2.5 | same pin-up, re-framed | as above | arrival, +4% drift | hard / hard | thump | reframe jump cut |
| 4–6 | 2.5–5.7 | labels and words on paper | paper, T8 labels | one-way drift | hard / hard | ticks, 0.5 s spacing | all typed in code |
| 7–8 | 5.7–7.0 | WWII soldiers | footage, scan lines | exit rot −10 deg | hard / hard | crack | **HARD.** Public-domain WWII film (NARA), colourised by a code grade (split tone). |
| 9–11 | 7.0–8.3 | Hedy B&W | footage | stepped on 3s | hard / hard | thump | **HARD.** Archival Hedy film is probably not public domain. Use a still cut-out (option 4) or period art. |
| 12 | 8.3–12.0 | embedded clip, a long beat | footage or still | slow pan 300 px | hard / hard | ambience | still plus parallax |
| 13–14 | 12.0–13.0 | WWII soldiers | footage | | hard / hard | | **HARD.** Public-domain film or option 2. |
| 15–16 | 13.0–15.5 | radio-tower page crumples into a bin (review: stop-motion 0.55 / code 0.40) | paper stages, bin cut-out | 4–6 stages on 3s, then pull-out | hard / hard | paper_crumple, thump | **HARD.** Stop-motion crumple from 4–6 hand-made still stages, then a 2.5D cut-out of the bin. |
| 17–19 | 15.5–19 | documents and evidence | paper, stamps, cut-outs | drift | hard / hard | ticks | typed in code |
| 20 | 19–20 | live Hedy | footage | | | | **HARD.** Replace with still plus micro-motion. |
| 21–23 | 20–23.5 | Hedy Technicolor | footage | | | | **HARD.** Same substitution. |
| 24–25 | 23.5–25.3 | conclusion and year | type, odometer | arrival | | tick train | code |
| (758) | 25.3 | blur match into gold frame | same image blurred | pull-out | | ticks 25.5–26.4 | blur match |
| 26 | 26.4–29 | headphones silhouette | still | pull-out scale 0.85 over 0.55 s | | | still silhouette |
| 27–29 | 29–32 | CTA | UI mockups | hold | | | replace with Wicked Ages end card |

Known false splits: rea-video lists 29 shots against the 25 measured. Trust the 25.

### 8.2 ref2: The Scream (16 segments, 42.2 s, museum brown; the main blueprint)

| # | Time | On screen | Layers | Camera and keyframes | In / out | SFX | No-AI build |
|---|---|---|---|---|---|---|---|
| 1–2 | 0.0–2.53 | Munch painting at an easel under smoke | plate, smoke wipe | arrival 45 f, on 2s | smoke wipe in | sub_swell, crack | **HARD.** Use a public-domain painting of the subject. Procedural fbm smoke wipe (20 f). Add only a camera move and a light flicker. No head turns. |
| (title) | 2.74 | year "1892" and title | T4 and T5 type | word pop | | ding_hit | year stamp with an underline wipe |
| 3a | 2.53–4.2 | cut-out slide-in | cut-out, wall | cx 596 to 400, scale 1.175 to 1.0 in about 25 f | slide / hard | whoosh | static cut-out |
| 3b | 4.2–6.0 | Munch gesturing on a sepia sky | 2.5D collage | | | | **HARD.** Replace the AI-video cut-out with a still cut-out (option 4) plus 2.5D collage motion. |
| 4 | about 6.0–7.4 | hanging painting swings | wall, frame, shadow | pendulum +28, −14, +6, −2, 0 about the nail | hard / hard | creak, thump | **HARD.** Hang a still in a frame cut-out and animate the swing about the nail with a damped rotation. Shadow follows the swing. |
| 5–6 | 7.45–8.45 | three labels at 0.5 s spacing | wall, T8 labels | hold | hard-in labels | tick x3 at 7.45 / 7.95 / 8.45 | typed labels with a house tick |
| 7 | 8.45–9.17 | painting approaches | | push-in | | | |
| 8 | 9.17 | **portal zoom-through** over the painting's mouth | black square mask, white glow | 10–11 f | portal | flash_riser, thump | portal as in section 4.4 |
| 9 | 9.17–13 | interior room | brown plate, cone | arrival, drift | portal out / hard | | |
| 10 | about 13–15 | brush hand | still cut-out | slide | | whoosh | still hand, keyframed |
| 11–12 | 15–20 | magnifier on a line, cards slide in | pill, cone | pan 300 px | | ticks | **HARD.** Magnifier cone and pill built as vectors (white border 4–6 px, red glow, cone at 35–50%). |
| 12b | 20.5 (f616) | "four versions" from four corners | 4 cut-outs | t50 12 f, settle f648 | | 4 thumps | four slides |
| 13 | about 22–26 | CTA hands | mirrored still hands | | | | still hands mirrored. The CTA itself is replaced (section 11). |
| 14 | 28.67 | rotational match | | exit rot −30 deg carried over | | thump | carry rotation over the cut |
| 15 | 31.8 | match cut, green mat to blue room | subject kept, plate swapped | | | sub_swell | swap plates |
| 16 | 33.83–34.45 (f1014–1032) | box collapse, then end | white bars, glowing box | 18 f | | implosion | collapse as in section 4.4 |
| out | 34.45–42.2 | outro hold | | | | | 2–5 s hold, end card |

The Neon shot table has 13 shots and the specs have 16 segments. Use the segments.

### 8.3 ref3: Nolan's Odyssey (12 plates plus jump cuts, 27.3 s, crushed desk, stills only)

| # | Time | On screen | Layers | Camera and keyframes | In / out | SFX | No-AI build |
|---|---|---|---|---|---|---|---|
| 1 | 0.0–2.9 | man at poster, hand on head | plate, cut-out, blurred hat silhouette sliding across | arrival, drift | hard | thump | still cut-out plus a foreground silhouette. This is the ref3 method. |
| 2–3 | 2.9–4.4 | words on paper | paper, T9 | | | ticks | code |
| 4–5 | 4.4–6.63 | Nolan with an Oscar | gold plate, cut-outs, fists, sparkles | warm gold, then **match cut** to cold slate at 6.63 s, same framing | plate swap | thump, ding | static cut-outs. Warm-to-cold flip is the mood device to steal. |
| 6–10 | 6.63–12.0 | Galaxy Theatre crowd | cut-outs in 2.5D, flying plane PNG | reframe jump cuts x1.2..1.5 every 25–37 f (f300–395) | hard | thump on each | static cut-outs with parallax. A girl's frown is static and the background shifts. |
| 11–13 | 13.6–16.0 | Odysseus | cut-out, map table (f408) | map table scales about 12x the BG, opposite direction. Focus-blur pulses. | | thump | cut-out plus blur pulses |
| 12 | 16.0–18.0 | trim-path spiral | two-layer stroke | spiral weaves behind and in front of Odysseus | | | **HARD.** Draw the spiral as an animated stroke twice: one copy behind the figure and one copy in front, masked to the crossing regions. Yellow-green `#d2e441`. |
| 14–15 | 18.0–20.0 | Nolan with cards | still, crop/zoom-out | **focus-blur match cut** at 19.9–20.1 s | blur swap | | still plus crop |
| 16–19 | 20–27.3 | CTA | | | | | replace |

---

## 9. Asset kit

### 9.1 AI still prompts

AI is used for stills only. The generator tool is undecided (section 12). Every prompt starts with a global style line:

> `photograph, 1890s archival plate, matte, soft focus edges, silver-gelatin print grain, no text, no watermark, no modern objects`

**Period plates** (backgrounds, 9:16 and 16:9 crops):
- "Empty candlelit stone corridor, vaulted ceiling, wet flagstones, one iron torch bracket, no people, deep shadow in lower third."
- "Great hall of a medieval castle at night, long table, scattered documents, shafts of moonlight, no people."
- "Study with a heavy oak desk and a quill, wax-sealed letters, tall window, rain, no people."
- "Foggy cobblestone street at dusk, gas lamps, empty, high contrast."

**Cut-out figures** (for keying; flat grey `#808080` studio background, full figure, even soft light, no cast shadow, no background props, hands visible):
- "Full-length figure in period dress, [role], standing, facing three-quarter left, plain flat grey background."
- "Hooded figure holding a torch, side view, plain flat grey background."
- "Crowd of five silhouettes in period clothes, plain flat grey background."

**Props** (on flat grey, single object):
- Quill and inkwell, wax seal, iron key, ledger, scroll with broken seal, dagger, goblet, hanging portrait in a gilt frame.

Key with `key.py`. Check the edge for grey fringe and re-key with a tighter `--tol` if needed.

**Prefer public-domain scans** for paintings, engravings and maps. This avoids provenance risk and fits the "period art" branch. Log each source with URL, licence and date in the asset's `.meta.json`.

### 9.2 Code-made textures

Build each in motlab with `motlab-assets`, with no AI.

| Texture | Method |
|---|---|
| Halftone | procedural dot screen (section 2.4), tileable |
| Paper | base colour plus 3-octave value noise at 2–4% amplitude, a few fibre strokes, a faint crease grid |
| Wall or board | base colour plus a grid line every 8 px at 4% contrast |
| Mat grid | cells 20.0 x 21.8 px, major line every 5 cells, vignette |
| Torn edges | polygon edge from 1D noise (std 0.77 px) plus 1–2 px pale fibre rim |
| Light cones | elliptical radial gradient 1.6:1, warm to transparent, screen blend |
| Smoke | fbm noise with domain warping, 3–4 plates, scrolled at 1 / 1.3 / 1.7x |
| Dust and etching grain | static speckle texture, one tile, no animation |
| Bokeh | 20–40 px discs at alpha 0.08–0.2 |

### 9.3 SFX and music sources

See section 6. Log licences in `audio/SOURCES.md`.

### 9.4 Naming and folders

Project root: `03 Production/<short-title>/` (a motlab project).

```
03 Production/<short-title>/
  refs/                 reference frames, side-by-side stills
  assets/
    plates/    plate_<place>_<nn>.png
    cutouts/   cut_<subject>_<nn>.png   (keyed, with alpha)
    props/     prop_<object>_<nn>.png
    textures/  tex_<name>.png
    art/       art_<source>_<nn>.jpg    (public-domain scans)
    SOURCES.md
  footage/      arch_<source>_<nn>.mp4   (public-domain archival)
  audio/
    vo_<hash>.mp3, vo_clean.wav, words.json, captions.srt
    music_bed.wav
    sfx/        sfx_<id>_<nn>.wav
    cues.json
    SOURCES.md
  scenes/       s01_hook.html ... sNN_<name>.html
  project.json  {fps:30, scenes[], audio[{file,start,volume,from,duration}]}
  backup/
  out/          (user exports only)
```

Scene files use the motlab page contract: `<canvas id="c">`, `window.renderAt(t)`, `window.TOTAL`, `window.ready`, and optional `window.EVENTS` (`[{name,t}]`). Versions are `project-<name>.json`.

---

## 10. Pipeline

1. **Script.** 80–95 words for 35 s at 145–150 WPM. One idea per sentence. Mark the year, the twist and the CTA. Get the user's approval.
2. **VO (TTS).** FameSpeak, only when the user asks. Cache by `sha1(voiceId|say|retake)`. Run the VO chain (section 6.1).
3. **Word timings.** Produce `words.json` (word, start, end; ±0.05 s) with `vo.py build`, which also emits `timing.js` and `captions.srt`.
4. **Shot list.** Place cut points on word onsets (section 5.2). Count the cuts per 10 s against the template.
5. **Asset generation.** Prompt list from section 9. Ask the user which stills tool to use. Key and log sources.
6. **motlab scenes.** One scene per shot or beat group, built from one block of beat times `B`. `EVENTS` come from `B`. Use `template-2d.html`. Check each shot with `motlab stills <page> <outDir> t...`, and use `contact_sheet.py` for overviews. Run `motlab doctor` before handing over. **Never run `motlab render` or `motlab video`.**
7. **Captions.** T12 phrase swaps from `words.json` (section 3.2).
8. **SFX placement.** `cues.json` from `EVENTS`, with leads of 1–2 f. Run `mix.py` and read its repeat warnings.
9. **Music.** Source or generate the D-minor 120 BPM bed. Align bar 1 to frame 0.
10. **Mix and master.** Section 6.5. Verify with ebur128.
11. **QA.**
    - Frame-count check (TOTAL = expected frames).
    - Contact sheet of every shot.
    - VO-over-music separation per phrase of about 10–15 dB.
    - Safe zones for 1080x1920 (nothing important in the top 220 px, bottom 380 px or right 120 px).
    - Phrase cues within about 20 ms of speech onset.
    - Side-by-side against the reference with `rea-video compare ref remake` (options `--every`, `--scenes`, `--worst`, `-o`). It writes `compare.json` and `compare_worst.jpg`. Read the worst frames first.
    - **Gemini Neon reviews the exported render** as eyes and ears: ask it for a shot list, cut density, caption placement and any frozen-looking people. Its notes are impressions, so check them against the measured numbers.
    - Check disk space before the user exports, because the Mac is often nearly full (`stream_render.mjs` does this in the reel engine).
12. **Handoff.** Update `/Volumes/External/Wicked Ages/handoff.md`.

Working rules from `CLAUDE.md`: Sonnet plans, Opus 5.5 high executes, Neon is eyes and ears, and `handoff.md` keeps continuity.

---

## 11. Wicked Ages brand adaptation

### 11.1 Palette mapping

| Role | Reference | Wicked Ages |
|---|---|---|
| Base dark | ref2 brown room `#221713` | **crypt black `#16120F`** |
| Light text and paper | ref1 paper `#bdbfbf`, whites | **bone `#ECE4D4`**. Darken to about `#cfc6b4` on large paper surfaces (never pure white). |
| Accent, light and metal | ref2 warm cone `#f4da83` | **tarnished gold `#B08A3E`** (cone stops `#B08A3E` to `#6b5224` to transparent) |
| Red accent | `#d7021e` / `#c90012` | **dried-blood crimson `#7A1C1A`** (alts `#8C1D18`, `#6B1D1D`). Macabre beats only. |
| Mid surface | ref2 `#3e281c` / `#5f3c2b` | `#2a211b` / `#3a2d24` |
| Cold flip | ref3 slate | `#3a4046` to `#59636b` with bone text |
| Yellow sticker `#f7e93a` | | gold foil strip `#B08A3E` with `#16120F` text, or a parchment strip `#d8c9a6` |
| Blue UI pills (ref1) | | drop. Use engraved cards or wax-seal underlines. |

### 11.2 Type

Cormorant Bold for titles (T4, T5, T14), Cormorant Bold Italic for T3, T9 and T15, and Cormorant Garamond Medium Italic for phrase captions (T12) in bone `#ECE4D4` with a soft shadow. Labels in Cormorant SC Bold in gold.

### 11.3 Darker mood shifts

- **Grade:** drop the highlight cap to 200–215 on bone, crush blacks to 4–8, and keep the warm split on the highlights only. Add 3–5% extra vignette.
- **Light:** a single gold picture-light cone or torch glow. Flicker the intensity 4–8% over 6–9 f. No flat fill light.
- **Music:** the dark variant in section 6.2.
- **SFX:** the dark foley kit, and the church bell for ding_hit.
- **Scan lines:** drop, or replace with dust and etching grain.
- **Red:** crimson only on the macabre or violent beats, as an underline or a small stamp.

### 11.4 What to steal and what to drop

- **Steal from ref2:** the overall structure, pop-in labels, the portal, the pendulum painting, the magnifier, the box collapse.
- **Steal from ref1:** archival documents, the odometer, the crumple, the blur match.
- **Steal from ref3:** blurred foreground silhouettes, the warm-to-cold mood flip, and phrase captions.
- **Drop:** ref3's comedy bubbles and lo-fi beat, ref1's blue UI, and the earnedits CTA (AE file icon, search pill, tablet mockup). Replace the CTA with a Wicked Ages crest or subscribe end card.

### 11.5 Sample 35-s dark-history short

Placeholders: **[TOPIC]**, **[YEAR]**, **[FIGURE]**. 35.0 s = 1050 f = 17.5 bars at 120 BPM. Cut frames are shown as the frame before the word onset (for the first shot on the timeline, f0).

| # | Time | Frames | VO beat (about 90 words total) | On screen | Camera and transition | SFX | Music |
|---|---|---|---|---|---|---|---|
| 1 | 0.00–1.50 | 0–45 | Hook question ("What if [TOPIC]...") | crypt-black plate of [FIGURE] in period art, smoke wipe reveal; hook title word-pops | arrival 45 f, smoke wipe 20 f | sub_swell at f-8, crack | drone alone |
| 2 | 1.50–2.80 | 45–84 | the setup | document cut-out on a desk, label T8 | pull-out to 0.9, hard cut | tick | drone |
| 3 | 2.80–4.30 | 84–129 | "[YEAR]." | **year stamp** T5, red-crimson underline wipe 7 f | arrival, stamp | ding_hit (98 Hz bell), sub boom | **ostinato enters at f84 (bar 2 beat 2, shifted to a downbeat at f90 if needed)** |
| 4 | 4.30–5.80 | 129–174 | who and where | period engraving, parallax | pull-out, whip zoom 5 f out | whoosh | ostinato |
| 5 | 5.80–7.50 | 174–225 | the object | hanging portrait, pendulum swing +28 to 0 | hard cut, swing | creak, thump | ostinato |
| 6 | 7.50–9.17 | 225–275 | three facts | three T8 labels at 0.5 s spacing (f225, f240, f255) | drift | tick x3 | ostinato |
| 7 | 9.17–10.00 | 275–300 | the turn | **portal zoom-through** (10 f) | portal | flash_riser, thump | reverse cymbal into f275 |
| 8 | 10.0–12.5 | 300–375 | inside the room | gold-lit interior, blurred torch-bearer silhouette crossing at 4x | arrival, defocus-in 4 f | crowd -15, flyby | ostinato |
| 9 | 12.5–15.0 | 375–450 | the evidence | magnifier loupe on a manuscript line, gold border | pan 300 px, hard | tick, quill | ostinato |
| 10 | 15.0–17.5 | 450–525 | the order | edict burns or crumples (4–6 stages on 3s) | hard | paper_crumple, fire foley | ostinato |
| 11 | 17.5–19.5 | 525–585 | the crowd | static cut-outs in 2.5D, hushed crowd | reframe jump cuts x1.3, 30 f | thump each | ostinato |
| 12 | 19.5–21.0 | 585–630 | "until..." | **warm-to-cold match cut**: gold plate to cold grey, same framing | match cut at f600 | sub_swell, bell | drop to drone for 2 beats |
| 13 | 21.0–23.5 | 630–705 | the betrayal | cut-out [FIGURE] and a hand, cold grey | arrival, drift | chains, thump | Phrygian Eb on the reveal |
| 14 | 23.5–26.0 | 705–780 | years pass | odometer [YEAR] to [YEAR+N] in 5-year steps | easeInOut digits | tick per step | ostinato back |
| 15 | 26.0–28.67 | 780–860 | the cost | period art with a crimson stamp | exit rot −30 deg | thump | ostinato |
| 16 | 28.67–31.0 | 860–930 | **0.8 s pause**, then the twist | rotation carried over, then unwinds; twist word pops | rotational match | **distant bell**, then silence | drone alone under the pause |
| 17 | 31.0–33.8 | 930–1014 | closing line | T14 roman word, hold | slow drift | sub boom | full ostinato, then cut |
| 18 | 33.8–35.0 | 1014–1050 | (no VO) | **box collapse** (18 f) to the crest end card | collapse, then hold | implosion | **end on downbeat hit at f1020, drop 10–15 dB** |

Cuts per 10 s: 0–10 s has 6 cuts (shots 2–7), 10–20 s has 4 (shots 8–11), 20–30 s has 5 (shots 12–16) and 30–35 s has 2. Shots 12 and 16 are transitions, not extra cuts. Adjust at the shot-list step by snapping each cut to a word onset.

---

## 12. Open questions and risks

**Open decisions.**
1. **Which tool generates the AI stills is undecided.** The Higgsfield connector in this environment cannot generate media. Ask the user before any asset generation. Until then, build with period art, procedural plates and public-domain scans.
2. **The Wicked Ages TTS voice.** Audition against `ref2/stems/vocals.wav`. Voice ID `JsrIJzhkegmrtozsL1wV` is the user's reel voice and is not confirmed for this channel.
3. **The music bed source.** The reference tracks were probably stock music. A Wicked Ages bed must be generated (a Suno-style prompt) or sourced from a library, with the licence logged.
4. **Archival film licensing.** Check public-domain status clip by clip (Prelinger, NARA, Library of Congress). BBC RemArc is not cleared for monetised YouTube. Freesound licences vary per file.
5. **Platform risk.** A commercial song embedded in an MP4 can get the reel muted.

**Measurement uncertainties.**
- Font identities are visual guesses.
- Caption-to-voice sync in the reference is only ±0.1 s.
- Codec limits hide grain and chroma fringes.
- The ref3 foreground blur is a lower bound (sigma at least 3). The 8–12 px figure is visual.
- Shadow values come from one frame each and assume a flat wall.
- The ref2 vignette is partly content, not only a filter.
- The halftone angle convention differs by 90 degrees between runs.
- Blur radius, glow intensity and grain were not measured.
- The tracker followed elements in rows marked † in the motion spec.
- ref1's 3s quantisation gives t50 ±1.5 f.
- Beat tracking is weak at 90 BPM, and ref1's tempo is unreliable.
- ref2's mode (major or minor around D) is unresolved.
- Some SFX identities are inferred (the ref1 25.5–26.4 tick train, the radio pulses, the ref2 6.49 creak, the ref3 6.73 groan).
- Stems are model separations, so levels carry ±3 dB error and counts are lower bounds.
- TTS settings are inferred, not known. Confirm by A/B.
- The ref2 "WW" stamp is possibly a template artefact, and no II/2 is visible.
- Desk and prop provenance in ref3 is unknown.
- rea-video's AI and film percentages are heuristic and partly wrong. Where they disagree with `verification_people_motion.md`, the verification wins.

**Execution risks.**
- Stills held more than 1.5 s without micro-motion read as frozen. Follow the hold table in section 7.2.
- Over-using named transitions breaks the 85% hard-cut rule.
- Ducking the bed to "help" the voice breaks the style. Use EQ and level instead.
- Free-running grain or live noise breaks the print-still look.

### Source files
- /Volumes/External/Wicked Ages/03 Production/Style study - Vox/motion/motion_spec.md
- /Volumes/External/Wicked Ages/03 Production/Style study - Vox/look/look_spec.md
- /Volumes/External/Wicked Ages/03 Production/Style study - Vox/sound/sound_spec.md
- /Volumes/External/Wicked Ages/03 Production/Style study - Vox/verification_people_motion.md
- /Users/jhunlytapaya/.claude/skills/motlab/SKILL.md
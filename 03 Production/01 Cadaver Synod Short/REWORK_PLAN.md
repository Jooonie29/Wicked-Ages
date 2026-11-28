# REWORK_PLAN: Cadaver Synod Short

Project root: `/Volumes/External/Wicked Ages/03 Production/01 Cadaver Synod Short/`. All paths below are relative to it.

Two inputs shape this plan:
- `REWORK_STUDY.md`, including section 0 on surface backgrounds.
- `../Style study - Vox/detail_catalogue_neon.md`, now complete. "Neon" below means that file. Sections A to G of it are in 720x1280 pixels. This plan converts them to 1080x1920 (x1.5). Neon's section H gap list is already in 1080 numbers.

Units: "tg" is the global frame (30 fps, 1788 frames, 59.6 s). "lt" is a shot's local frame. "f" means frames. "sigma" is Gaussian blur radius in px at 1080. `bNN` is the boundary between shot NN and shot NN+1.

---

## 0. Decisions and Neon reconciliation

1. **Compositor.** Keep the 26 stub pages, but every page calls one shared `WA.frameAt(tg)`. Pages still join by hard cuts. The cut is invisible because both neighbouring pages draw the same frame. No project.json shader transition is used.
2. **Six worlds**, each with a persistent set and a roaming camera. Two sets recur across acts, as ref2's hallway does four times: the Lateran hall and the oak desk.
3. **Surface shots (director addition).** 12 of 26 shots (46%) sit on a textured surface. Objects lie on it with contact shadows, and the camera slides across it. 14 shots keep location plates (section C0).
4. **Changes from my first draft, forced by Neon:**

| Topic | First draft | Now (Neon) |
|---|---|---|
| Halftone | 6.5 px, A=13 | **45° diamond, 6.7 px diagonal at 1080**, screen-locked, A=11 (RMS about 2.2%, close to Neon's 1.9% reference RMS and 2.0 to 2.5% rebuild target). The current rebuild is axis-aligned 0/90, which is wrong |
| Live grain | 12 fps grain tiles, 6 fps dust | **None.** ref2 has no live grain. Texture is static and print-locked. Only 15 fps paper boil on crumpled cards (2-frame re-index) |
| Vignette | Radial 0.62 alpha | **Elliptical multiply**: falloff from r=0.60, sides x0.77, top x0.80, bottom x0.53, corners about x0.65 |
| Tone | Not specified | Black lift to luma 6-14, paper whites capped at 215-232, 245-255 only for lamp hotspots, glints and blooms. Split warm grade |
| Portal | Black square, then B | **B is live inside the square from frame 1**, with a 35-50 px (x1.5) additive white bloom |
| Transitions | Overlap blends only | Neon's **velocity-matched cuts**: hard swap at peak blur, with exit and enter effects on the shots themselves (section A4) |
| Rotations | One at b08 | **4 rotational match cuts**, CCW -12° to -30°, as in ref2 |
| Camera | PCHIP keys only | Three-phase curve (arrive fast, drift, exit fast). **Pull-outs outnumber push-ins 3:1**. Never stops |
| Captions | One blur-in style | Seven caption modes from Neon section E |
| Caption zone | Low band to y 1640 | Negative space only, x 24-82%, y 37-73%, **never the bottom 25%** |
| Titles | Generic lockup | Neon's four signature systems: digit blur-in, editorial mixed lockup, per-character drop+blur, tilted letter pop |
| Oak desk | s12-s13 only | **One continuous oak desk for s12 to s15**, whip-panned. It returns at s25 |
| End card | Stone wall | **Charcoal board**, entered by a 17 f box collapse, music stopped dry |
| SFX | Many one-off cues | **One identical dry 2 kHz wood tick** for every label. 3 whoosh types pre-lapped 7-9 f. 55 Hz thump on jump cuts. Music hard-stops at the end of s25 |
| Extra font | Playfair Display 900 | Same font, but condensed and slanted in code for digits and headings (section F0) |

---

## A. Continuity architecture

### A1. Compositor design

**Verdict.** The current design (26 pages, per-shot camera, hard cuts) is the cause of note 2. The fix is a global-time compositor with per-boundary devices.

- **Shot object:** `{id, world, surface, D, build(W), draw(ctx, lt, o)}`. `draw` must accept lt from `-pre` to `D+post`. Outside `[0, D]` it holds end poses and keeps carried motion going.
- **Boundary record:**
  `TRANS['s03>s04'] = {dev, B, pre, post, exit:{...}, enter:{...}}`.
  - `pre` and `post` are overlap frames, where both shots are drawn and blended.
  - `exit` is a per-frame effect applied to the outgoing shot's last frames (blur, scale push, rotation).
  - `enter` is the same for the incoming shot's first frames.
  - Hard-swap devices have `pre=post=0` and rely on `exit` and `enter` only, as ref2's push-blur and rotational cuts do.
- **Pages.** Both neighbouring pages draw the same blended frame through the overlap, so the page join is invisible. The constraints are `pre <= D(incoming)` and `post <= D(outgoing)`. `make_pages.py` preloads the assets of shots n-1, n and n+1 for each page.

```js
// scenes/lib/compose.js
WA.frameAt = function (ctx, tg) {
  const act = activeShots(tg);                 // 1 or 2 {shot, lt}
  if (act.length === 1) drawShot(LAYER_A, act[0]);
  else {
    const tr = TRANS[act[0].shot.id.slice(0,3)+'>'+act[1].shot.id.slice(0,3)];
    drawShot(LAYER_A, act[0], tr.exit); drawShot(LAYER_B, act[1], tr.enter);
    DEV[tr.dev](ctx, LAYER_A, LAYER_B, (tg-(tr.B-tr.pre))/(tr.pre+tr.post), tg, tr);
  }
  GRADE.tone(ctx);          // black lift, white cap, split warm grade
  FX.layer(ctx, tg);        // carried light, particles, specular glints, bokeh, hotspots
  TYPE.titles(ctx, tg);     // global-time lockups, world-locked to the camera
  TYPE.captions(ctx, tg);   // world-locked captions
  TEX.overlay(ctx, tg);     // vignette (multiply), fibre, halftone (always last)
};
```

- **Camera.** `CAM.world(w, tg)` replaces per-shot `camera()`. Nodes use set coordinates and are projected with depth factor `d`: `scale_d = 1+(s-1)*d`, `offset = -(x,y)*d`, shared rotation `r`.
- **Set size.** Location sets are built at 1.5x frame width (1620x2880). Surfaces are built at 2x (2160x3840). `s` is screen px per set px. Allowed range is 0.67 to 2.2 for locations and 0.5 to 2.2 for surfaces.
- **Motion blur.** 6 samples outside overlaps, 4 inside overlaps. Offsets are symmetric so stills are deterministic.
- **Stepped props.** The camera runs at 30 fps. Physical props (hands, crumple, paper boil cards) step at 10-12 fps via `stepT(t, 12) = floor(t*12)/12`. This contrast between a silky lens and tactile props is the Vox look (Neon gap 20).

### A2. Worlds (6) and recurring sets

| World | tg range | Shots | Persistent set |
|---|---|---|---|
| W1 Hall | 0-99 | s01 s02 s03 | **Lateran hall** (nave plate, lamp, columns). Opens with a smoke reveal |
| W2 Record | 99-326 | s04 (S2 charcoal board), s05 and s06 (S6 plaster wall), s07 (Stephen plate), s08 (crypt plate) | Charcoal board, then plaster wall |
| W3 Trial | 326-898 | s09 s10 s11 (**Lateran hall again**, same set and lamp), s12 s13 s14 s15 (**one oak desk**, S3) | Hall for 326-554, desk for 554-898 |
| W4 Verdict | 898-1005 | s16 s17 | Black slate and crimson-black velvet cloth (S5) |
| W5 River | 1005-1356 | s18 grave, s19 Tiber, s20 monk, s21 collapse (**Lateran hall, third visit**, ruined), s22 (S4 crumpled paper card) | Night exterior set (grave, bank, river, mist) |
| W6 Fall | 1356-1788 | s23 prison, s24 reburial, s25 (**oak desk again**, S3), s26 (**charcoal board again**, S2) | Cell and grave plates, desk, board |

**Recurrence rule.** A recurring set is built once with fixed set coordinates. The camera returns to a different position in the same room. The lamp, light cone and plate must match each visit.

### A3. Boundary table (all 25 plus the opening)

Colour grade, light and particles are always carried (A5). "Swell" and "crack" are SFX times (section H1).

| # | Boundary | tg B | Device | pre/post | Carried state and exact mechanism |
|---|---|---|---|---|---|
| b00 | Opening | 0 | `cloudreveal` | 0/18 | Cloud and smoke plate (F09) covers the frame at f0-6, then rises up at 1.7x plate speed over f7-14. Camera tilts down during it: ty +380 to 0. Halftone present from f0 |
| b01 | s01>s02 | 26 | `slideover` | 2/8 | **Same hall, no cut.** The corpse cut-out slides in from the right over 8 f: x +330 to +165, horizontal smear sigma-x 9. A mist layer rises from the bottom (y +600 to 0). Camera velocity continues |
| b02 | s02>s03 | 64 | `whipsame` | 4/4 | Same hall. Smooth S-curve whip, 8 f total, peak about 100 px/f at the centre, sigma 21-27 px directional. Judges slide in on the same canvas |
| b03 | s03>s04 | 99 | `pushblur` | 0/0 | **Zoom-blur match cut** (ref 1>2). Exit: last 8 f accelerate, scale x1.22 total, radial sigma 5 to 18 px at the last frame. Enter: the charcoal board starts already pushing in, radial sigma 15, 7.5, 3, 0 over f0-3, expoOut push over 20 f |
| b04 | s04>s05 | 178 | `blurpull` | 0/0 | **Blur-out pull-out cut to luminous plaster** (ref 9>10). Exit: last 11 f pull-out with a slight CCW -8°, sigma 9 at 3 f out, 21 at the last frame. Enter: plaster wall already pulling out, calm for 11 f, then the portrait glides in from a corner |
| b05 | s05>s06 | 222 | `slideover` | 2/8 | Same plaster wall. The parchment odometer card slides in from the right (x +330 to +165, sigma-x 9). The portrait pushes out left at -27 to -82 px/f, sigma-x 12 |
| b06 | s06>s07 | 250 | `rotwhip` | 0/0 | **Rotational match cut 1.** Exit: last 6 f CCW to -18°, radial sigma up to 18 at the last frame. Enter: Stephen plate already at -18°, sigma 15, 7.5, 3, 0 over f0-3, unwinds CW expoOut (t50 8 f, t90 19 f) |
| b07 | s07>s08 | 286 | `darkzoom` | 5/5 | Push into Stephen's black mantle until it fills the frame. The crypt rises out of the black at s 1.1 and settles |
| b08 | s08>s09 | 326 | `vwhip` | 0/0 | **Vertical whip-tilt** (ref 7>8). The lid and body lift upward. Exit: last 3 f at about 52 px/f, sigma-y 21. Enter: the enthroned hall arrives moving up at about 60 px/f, sigma-y 24, 15, 6, 0 over f0-3, then expoOut settle (t50 6 f, t90 20 f). Overscan z>=1.32 (QA 14) |
| b09 | s09>s10 | 443 | `portal` | 5/6 | **Portal.** A bright spark square opens at `PORTAL_ANCHOR` (a real doorway, QA 15). It grows 45 to 270 px (expoIn, over about 7 f) and then to about 1020 px. **s10 is live inside the square from the first frame.** Additive white bloom sigma 50-75 px, peaks at +8 f where about 27% of pixels are near white, border leaves the frame at +10, decay by +13. After the portal, s10 pulls out (s 1.0 to 0.65) with CCW drift, and the bloom hides the velocity reversal |
| b10 | s10>s11 | 496 | `whipsame` | 4/4 | Same hall. The whip lands on the deacon, and the camera velocity continues into a slow push |
| b11 | s11>s12 | 554 | `rotwhip` | 0/0 | **Rotational match cut 2** to the oak desk. Exit: last 12 f CCW to -24° with pull-out to s x0.82, radial sigma 18 at the end. Enter: the desk at -24° unwinds CW. **Loose parchment sheets (F08) live in the global FX layer, so they cross the cut** and land on the desk |
| b12 | s12>s13 | 621 | `slideover` | 2/8 | Same desk. The map sheet slides in over it. The manuscript is pushed out left with a moving shadow |
| b13 | s13>s14 | 711 | `whipsame` | 4/4 | Same desk. 8 f whip pan, tx 600 px, directional sigma 21-24. It lands on the law parchment |
| b14 | s14>s15 | 786 | `focuspulse` | 4/4 | **Rack-focus match** (3.mp4). Sigma 0, 3, 6, 9.75 | swap | 9.75, 6.75, 3, 0 over 8 f. The captions blur through it too |
| b15 | s15>s16 | 898 | `blurpull` | 0/0 | The crumpled decree ball is swept off the desk. Exit: 11 f pull-out, sigma 21 at the end. Enter: the velvet arrives pulling out |
| b16 | s16>s17 | 971 | `moodflip` | 0/5 | **Subject-locked match cut** (3.mp4 f198>199 and ref2 f953>954). The hand, ring and shadow stay pixel-locked. The background flips from warm amber (Lab b +25) to cold slate (Lab b -10). Defocus pulse sigma 15, 10.5, 6, 2.2, 0 over 5 f |
| b17 | s17>s18 | 1005 | `rotwhip` | 0/0 | **Rotational match cut 3.** The blade glint sweeps the last 3 f. Exit CCW -24°, sigma up to 18. Enter: the grave at -24° unwinds CW |
| b18 | s18>s19 | 1051 | `whipsame` | 4/4 | Same night set. The foreground grass (F01) crosses at 2.2x speed, 8 samples (QA 27) |
| b19 | s19>s20 | 1107 | `slideover` | 2/8 | Same bank. Mist (F09) layers slide through at 1.3x and 1.7x. The monk walks out of them |
| b20 | s20>s21 | 1192 | `darkzoom` | 6/6 | The step lands, the camera dips to dark soil and rises into the ruined hall. Rubble particles carry across |
| b21 | s21>s22 | 1305 | `smoke` | 10/10 | The collapse dust (F09, F14) becomes the wipe. The crumpled paper card S4 emerges from it (QA 28) |
| b22 | s22>s23 | 1356 | `crowdwipe` | 7/7 | Crowd silhouettes (F03, F05) rise from below at 2 depths and part, with the cell behind |
| b23 | s23>s24 | 1468 | `rotwhip` | 0/0 | **Rotational match cut 4**, -30° (the bars are s23's own elements, slammed at lt 100). Exit: last 12 f, sigma 18. Enter: the grave at -30° unwinds over 40 f. Overscan z>=1.55 (QA 14) |
| b24 | s24>s25 | 1582 | `lightmatch` | 8/8 | The lantern flame at `LIGHT_ANCHOR` becomes the candle flame on the oak desk (same screen pixel, flare 1.0 to 1.6 to 1.0). The desk set returns |
| b25 | s25>s26 | 1657 | `boxcollapse` | 9/8 | **17 f box collapse** into the charcoal board (ref 14>15). Bars and white border snap in at f0-1, the picture shrinks 100% to 5% inside a crisp square (14 f) with additive halo sigma 75 px, then a pinpoint star (3 f). **The first words of s26 enter during the collapse.** The point flash is only drawn after the box is closed (QA 16). Music stops at B |

### A4. Device specs (`DEV`)

Common rule: for velocity-matched devices, the exit shot's speed at the cut equals the enter shot's initial speed, and both carry the same tilt and blur.

| Key | Spec |
|---|---|
| `cloudreveal` | The cloud plate rises at 1.7x the plate speed. Alpha mask is the plate luma. 'screen' over the set |
| `slideover` | Foreground nodes slide with expoOut over 8 f, with horizontal smear. The background set never changes. Outgoing nodes leave at ease-in speeds of 27 to 82 px/f |
| `whipsame` | Camera x/y or zoom whip with easeInOut over 8 f. Directional or zoom blur 21-27 px with 8 samples |
| `pushblur` | Per A3 b03. Radial blur is a 6-sample zoom accumulation around the frame centre |
| `blurpull` | Pull-out with growing blur at the exit, a calm clean arrival |
| `rotwhip` | `exit.rot` ramps with easeIn (0.7,0,0.84,0) to the CCW angle, plus radial blur. `enter.rot` starts at the same angle and decays CW with expoOut. Overscan so no empty corners appear |
| `darkzoom` | A scales to 1.6 and dips to black at p 0.5. B scales 0.9 to 1.0 out of black |
| `vwhip` | Vertical translation at 52-60 px/f with sigma-y 21-24, 3-4 samples per frame |
| `portal` | See A3 b09. B is clipped to the square and drawn live inside it. Bloom is a radial gradient in 'lighter', followed by a pull-out of B |
| `focuspulse` | Blur table 0, 3, 6, 9.75 | swap | 9.75, 6.75, 3, 0. The cross-fade happens only on the peak frame |
| `moodflip` | Foreground layer (hand, ring) is the same node in both shots. The backdrop swaps and the grade flips warm to cold over the 5 f defocus pulse |
| `flurry` | Not a device. Loose sheets (F08) run on the global FX layer across b11 |
| `smoke` | Smoke plate alpha swept across p. 'screen' then 'source-over' |
| `crowdwipe` | Crowd plate rises y +1920 to 0 over p with 2-layer parallax and then parts to show B |
| `lightmatch` | Both shots draw a flame at `LIGHT_ANCHOR`. A cross-fades while the flame flares |
| `boxcollapse` | See A3 b25 |

### A5. Carried state

- **Velocity.** At each cut the incoming key inherits the outgoing velocity (finite difference over the last 4 f) as its starting tangent.
- **Rotation.** Carried by `rotwhip` and by the world `r` track.
- **Light.** `FX.light` holds one persistent light (position and flicker). Recurring sets reuse it.
- **Particles.** `FX.particles` (dust, embers, motes, sheets) is one global system. Density is set per world.
- **Grade.** The split warm grade carries unbroken except at `moodflip`.

---

## B. Texture system

All numbers go in `scenes/lib/params.js` under `TEX` and `GRADE`. They are built once and drawn per frame as the last step of `frameAt`. When Neon's numbers change, only this file changes.

### B1. Global halftone (45° diamond, screen-locked)

**Corrected spec.** The current rebuild uses an axis-aligned 0/90 grid, which reads as a digital artifact. The reference is a 45° diamond lattice, pitch 4.47 px diagonal at 720, which is **6.7 px diagonal at 1080**. It stays fixed in screen space when the camera moves or rotates.

```js
// build once: HT canvas 1080x1920, signed alpha overlay
p = 6.7; A = 11;
for each pixel (x,y):
  u = (x + y) / Math.SQRT2;  v = (y - x) / Math.SQRT2;
  s = (Math.cos(2*Math.PI*u/p) + Math.cos(2*Math.PI*v/p)) / 2;   // -1..1
  rgba = s >= 0 ? [255,255,255,255*(A/255)*s] : [0,0,0,255*(A/255)*(-s)];
```

- Drawn with 'source-over' once per frame, after the picture and vignette. Level change at A=11 is +-11 at dot centres and RMS about 5.5 levels (2.2%).
- `HT_GAIN` (default 1.0) can be raised to 1.3 if the export loses the dots.
- **Check in a still:** a flat 200x200 patch must have a standard deviation of 5-7 levels, a mean within 2 levels of the base, and an FFT peak at the diagonal frequency.
- It also covers type, as in the reference.

### B2. Paper and surface relief

1. **Surface base** comes from the Flow stills (section C0). Code adds relief only.
2. **Fibre tooth (global, static).** A signed 1080x1920 canvas, A=5: 6000 short strokes (length 8-30 px, width 0.6 px) plus value noise at 1/90, 1/30 and 1/9 px frequencies. Neon gap 1 specifies fold maps of 250-400 px at 8% and fibre noise sigma 1.2 px at 4%. These map to the same layers.
3. **Crumple relief (S4 and S1).** Domain-warped fbm at frequency 1/260. Shading is the gradient dotted with the light direction (-0.6,-0.8), in signed alpha at A=9. Folds of 200-400 px wavelength.
4. **Paper boil (S4 and breather cards only).** Three relief canvases from three warp offsets. Pick `floor(tg/2) % 3`, which is 15 fps with 2-frame steps, as in 3.mp4.

### B3. Dust

Static chalky specks on S2 and S5 (60 specks, radius 0.6-1.6 px, alpha 0.25) plus faint vertical scuffs. **No live grain and no temporal noise**, because the reference's held-frame differences are codec only.

### B4. Baked halftone on cut-outs and props

- **Pitch** 4.4 px at 1080 (ref3's 2.95 px at 720), **angle** 45°, **strength RMS 6-7.5%**, so A=32 (RMS 16 levels).
- Baked once per `(asset, drawScale0)` at the native pitch `4.4 / drawScale0`, using `source-atop` so alpha stays inside the silhouette.
- Applies to cut-outs, the portrait, the manuscript, and the map.

### B5. RGB split on captions

R copy at (0,-1.5), tint `#ff2a1a`, alpha .45. B copy at (0,+1.8), tint `#2a5cff`, 'screen', alpha .45. Bone copy on top. Emphasis words use 2.2 and 2.6 px at alpha .65. Serif captions only.

### B6. Vignette (elliptical multiply, global)

Drawn as a per-pixel multiplier, built once:

```js
nx=(x-540)/540; ny=(y-960)/960; r=Math.hypot(nx,ny); wy=ny/(r||1);
edge = wy>0 ? lerp(0.77,0.53,wy) : lerp(0.77,0.80,-wy);   // sides, bottom, top
m = 1 - (1-edge)*smoothstep(0.60,1.0,r);                  // corners about 0.65
```

- Drawn with 'multiply' before the halftone.
- On surface shots the multiplier is eased toward 1 by 30% so the surface stays readable.

### B7. Tone discipline (`GRADE.tone`)

- **Black lift** to luma 6-14 (fill `rgb(8,7,6)` with 'lighten').
- **White cap** for paper and parchment at 215-232 (fill `rgb(232,228,220)` with 'darken'). Pure white 245-255 is only for lamp hotspots, specular glints and portal blooms, which are drawn after the cap in `FX.layer`.
- **Split warm grade.** Warm tungsten highlights (b +18 to +35), near-neutral shadows (b +3 to +6). Implement as a gradient-map LUT in `engine.js` `graded`.

### B8. Draw order (always)

picture, tone, FX (light, glints, bokeh, bloom), titles, captions, vignette (multiply), fibre, halftone, dust.

---

## C. Depth

### C0. Surface shots (director addition)

**Idea.** Surfaces act as neutral stages (ref2: plaster wall, cutting mat, concrete, grid paper, wood panel; ref1: cream paper, blueprint; ref3: crumpled card, wooden desk). Objects sit on them with contact shadows and the camera slides across one surface between elements, so no cut is needed.

**12 of 26 shots (46%) become surface shots.**

| Shot | Surface | What sits on it |
|---|---|---|
| s04_year | S2 charcoal board | JANUARY / 897 lockup, dust, a hairline crack |
| s05_portrait | S6 plaster wall | `prop_portrait_frame` hung on a nail, FORMOSUS tag below, swing and shadow |
| s06_odometer | S6 plaster wall plus an S1 parchment card | The odometer card, a torn edge |
| s12_charges | S3 oak desk | `prop_charge_manuscript`, loupe, quill, ink pot |
| s13_porto | S3 oak desk | The map sheet (section G) |
| s14_law | S3 oak desk | Law parchment, a red cord |
| s15_guilty | S3 oak desk | GUILTY parchment, the 6-stage crumple, the ANNULLED stamp |
| s16_hand | S5 velvet | `cut_hand_blessing` and ring |
| s17_cut | S5 velvet | Hand, cut line, falling fingers |
| s22_outrage | S4 crumpled paper | Scattered words, a low crowd strip |
| s25_banned | S3 oak desk (returns) | Decree, painted seal, ribbon, candle |
| s26_end | S2 charcoal board (returns) | End card lockup |

**14 shots keep location plates:** s01 s02 s03 s07 s08 s09 s10 s11 s18 s19 s20 s21 s23 s24.

**Construction (`scenes/lib/surfaces.js`).**
- Build each surface once at 2160x3840. Draw the Flow still at 1.4x, extend gaps with mirrored tiles feathered over 80 px, then add a procedural detail layer.
- Pan range is limited to +-500 px (x) and +-800 px (y).
- **Contact shadows**, from Neon's measurements:
  - Hanging portrait: black multiply 60%, offset (0,+16), blur 45 px. Pendulum swing about the top nail: +24°, -12°, +5°, -2°, 0°.
  - Tabletop parchments: black multiply 55%, offset (+10,+10) at 135°, blur 34 px.
  - Wall paintings: offset 6-8 px at 135°, blur 24 px, multiply 55-60%.
  - Flat items on slate or velvet: blur 18 px.
- Implementation uses `ctx.shadowColor/Blur/Offset` or a blurred alpha silhouette. The light is always from top-left, matching `FX.light`.

### C1. Per-shot layer lists

Depth `d` is the parallax factor against the surface or plate (1.0). Neon's reference values: far plate 1.0, mid 1.05-1.15, near 1.2-1.4, clouds 1.5-1.8, blurred passers-by 4-5x, bokeh 1.4-1.8x. Blur is sigma in px (x1.5 of Neon where noted).

| Shot | Planes (back to front) |
|---|---|
| s01_hall | Plate d 1.0; mist F09 d 1.5 (screen .3, blur 6); column silhouettes d 1.3 blur 4; lantern bokeh d 1.6 (30-80 px, blur 20-30); cloud-reveal plate at tg 0-14 |
| s02_corpse | Plate; pallbearers d 1.1; cleric silhouettes F04 d 3.5 blur 18 crossing at 4-5x speed; mist d 1.5 |
| s03_judges | Plate; clerics row d 1.1; manuscript prop d 1.2; foreground cleric silhouette F04 d 4 blur 18 |
| s04_year | S2 d 1.0; crack overlay; lockup d 1.08; dust d 1.5; two parchment shards F08 d 2.5 blur 10 |
| s05_portrait | S6 d 1.0; portrait frame d 1.06 (pendulum swing); candle bokeh; FORMOSUS torn tag; specular glint bar (17 f diagonal) |
| s06_odometer | S6 d 1.0; parchment card d 1.04; odometer; torn edge |
| s07_stephen | Plate; Stephen d 1.05; black cloak foreground d 2.4 blur 15; STEPHEN VI tag clear of the face (QA 9) |
| s08_exhume | Crypt plate; gravediggers d 1.1 (erase the second crowbar, QA 35); torch crowd d 1.6; falling dust d 2; foreground stone d 3.5 blur 18 |
| s09_enthroned | Hall plate; enthroned d 1.05; warm light cone sigma 90-135 additive; candle bokeh d 1.6; smoke F09 d 1.5; cleric silhouette F04 d 4 blur 15 |
| s10_trial | Trial plate; clerics; foreground crowd F03 d 4 blur 15-21; light shafts |
| s11_deacon | Hall plate; deacon (re-key, QA 8); manuscript d 1.2; foreground robe d 2.5 blur 15 |
| s12_charges | S3 d 1.0; manuscript d 1.08; loupe pill d 1.12 with crimson glow; quill d 1.2; lamp bokeh d 1.6 |
| s13_porto | S3; map sheet d 1.05; ink pot d 1.2; corner weights; dust |
| s14_law | S3; law parchment d 1.08; red cord; candle flicker shadow |
| s15_guilty | S3; parchment sheet; 6-stage crumple d 1.1 at 10 fps; embers d 1.6; ANNULLED stamp |
| s16_hand | S5; hand d 1.05 puppet at 12 fps; ring glint; glint particles; 4-point star flares (30-45 px, 6-10 f twinkle) |
| s17_cut | S5; hand; cut line; falling fingers (QA 10); blade glint |
| s18_grave | Night plate; mist; cross and grave rim d 1.1; foreground grass F01 d 4 blur 14; weeds F02 d 5 blur 21 |
| s19_tiber | Tiber plate; river; bank mud F13 d 1.1; painted bundle (QA 1); grass F01 d 4 blur 14 |
| s20_monk | Plate; mud bank F13 d 1.1 (QA 19); monk d 1.05 with ground shadow; mist d 1.4; weeds F02 d 5 blur 21 |
| s21_collapse | Hall plate (third visit); cracks; rubble F14 at 3 depths; dust F09 d 1.5; foreground chunk d 3.5 blur 18 |
| s22_outrage | S4 (paper boil); scattered words; crowd strip F03 low; torches F05 d 3 blur 15; caption off the faces (QA 20) |
| s23_prison | Cell plate; **bars F06 d 1.6 with blur 8-10** (QA 29, Neon gap 8) and warm edge highlight; chain F07 d 2.2; labels in the safe area (QA 21); candle bokeh |
| s24_reburial | Grave plate; pallbearers (re-key, QA 22); mist; grass F01; lantern bokeh d 1.6 |
| s25_banned | S3; decree d 1.08; painted seal F12 with 17 f glint (QA 17); ribbon; candle d 1.5 |
| s26_end | S2; end card lockup; Hourglass Eye; dust |

### C2. Flow still list (20 prompts, **[USER]**)

**Convention.** Use the Caravaggio prefix from `PLAN.md` section 3 (copy it exactly). Cut-outs also take the flat mid-grey `#808080` background suffix and are keyed with `key.py` (`--tol`, `--keep-pockets`). 9:16, x1 output, free 2K download.

**Depth stills (14).** Save to `assets/flow_raw/`, keyed output to `assets/cutouts/`.

| ID | File | Prompt body |
|---|---|---|
| F01 | `fg_grass_bank` | Wide strip of tall dry grass and weeds, backlit by moonlight, bottom-weighted, flat grey background |
| F02 | `fg_weeds_edge` | Tall vertical weed clumps with seed heads along the left edge, rim-lit, flat grey background |
| F03 | `fg_crowd_backs` | Row of about 10 hooded townspeople from behind, near-black silhouettes, thin warm rim light, flat grey background |
| F04 | `fg_cleric_row` | Six clerics in profile, 9th century, low rounded mitres, dark silhouettes with rim light, flat grey background |
| F05 | `fg_torch_arms` | Raised arms with torches seen from below, silhouetted, bottom edge, flat grey background |
| F06 | `prop_iron_bars` | Five rusted vertical iron bars with two crossbars and rivets, evenly front-lit, flat grey background |
| F07 | `prop_chain_shackle` | Heavy hanging iron chain and open shackle, front-lit, flat grey background |
| F08 | `prop_loose_parchment` | Three loose curled parchment sheets with illegible ink lines, flat grey background |
| F09 | `fx_smoke_black` | Thick smoke and drifting mist on pure black, for screen blending |
| F10 | `fx_clouds_night` | Moonlit cloud banks on pure black, soft, for screen blending |
| F11 | `surf_map_rome_porto` | See G1 |
| F12 | `prop_wax_seal` | Realistic cracked papal red wax seal with silk ribbon, straight-on, flat grey background |
| F13 | `fg_bank_mud` | Dark muddy river bank strip with reeds and wet stones, flat grey background |
| F14 | `fx_rubble` | Falling carved stone chunks and plaster dust, flat grey background |

**Surface stills (6).** All straight-on, evenly lit, no objects, no text, no vignette, no light falloff. Save to `assets/surfaces/`.

| ID | File | Prompt body |
|---|---|---|
| S1 | `surf_parchment` | Large sheet of aged parchment, warm ochre, faint stains and fibres |
| S2 | `surf_charcoal_board` | Gritty dark charcoal stone board with fibrous tooth, fine scratches, chalky dust specks, faint vertical scuffs |
| S3 | `surf_oak_desk` | Top-down worn oak desk planks, ink stains and scratches |
| S4 | `surf_crumpled_paper` | Crumpled cream paper card flattened, deep creases |
| S5 | `surf_slate_velvet` | Black slate with a draped crimson-black velvet cloth |
| S6 | `surf_plaster_wall` | Aged lime plaster wall, cream-grey, hairline cracks, subtle horizontal ribbing about 8 px pitch |

**Made in code, not Flow.** Candle bokeh, light cones, dust, embers, odometer, loupe, route ink, 4-point glints, lockups, crack overlays, torn tags, the 6-stage crumple, the box collapse, and the map's rhumb grid.

---

## D. Camera

### D1. Rules (from Neon section B)

- **Three phases per shot.**
  - Arrival: expoOut `(0.16,1,0.3,1)`, t50 at 5-8 f, t90 at 19-32 f.
  - Drift: a linear crawl of 2-5% scale or 30-60 px for the rest of the shot. It never eases to zero velocity.
  - Exit: easeIn `(0.42,0,1,1)` to `(0.7,0,0.84,0)` over the last 10-21 f, usually adding CCW rotation of -10° to -34°, and cut at peak velocity.
- **Pull-outs outnumber push-ins 3:1.** Typical arrival magnitude is s 1.0 to 0.65 or 250-450 px.
- **Always-on drift** is added to every track: `x += 6 sin(tg/47)`, `y += 5 sin(tg/61)`, `r += 0.25 sin(tg/83)`.
- **Overscan.** Any key with `|r|>3` needs `s >= 1.32 + 0.02|r|` on locations (QA 14). Surfaces have room.
- Implemented in `scenes/lib/camera.js`: `CAM.track(world, keys)` with keys `{f, s, x, y, r, ease}`. PCHIP interpolates ln(s), x, y and r.

### D2. Keyframes per world

Format `[f, s, x, y, r, ease]`, x and y in set px. These are starting points, and they are tuned in `params.js` after the first stills.

**W1 Hall (0-99), locations.** The opening tilt rides under the smoke reveal.
`[0,1.55,0,-380,1.5,expoOut]`, `[18,1.30,-40,-120,0,cubicOut]`, `[26,1.22,-60,0,-1,linear]`, `[64,1.12,-120,40,0,easeInOut]`, `[91,1.08,0,0,0,linear]`, `[99,1.32,0,0,0,expoIn]` (the push for b03).

**W2 Record (99-326).**
- s04 (S2): `[99,0.95,0,0,0,expoOut]` (lands pushing), `[120,1.15,0,60,0,cubicOut]`, `[167,1.25,0,60,-8,easeIn]` (pull-out and CCW for b04).
- s05-s06 (S6): `[178,1.0,0,0,0,expoOut]` (calm pull-out start), `[189,0.75,-60,40,0,cubicOut]`, `[212,0.70,-380,40,-2,easeInOut]`, `[250,0.65,-380,0,-18,easeIn]` (exit rotation for b06).
- s07 (location): `[250,1.45,0,0,-18,expoOut]` (unwinds), `[270,1.15,0,0,0,cubicOut]`, `[286,1.30,0,30,0,expoIn]`.
- s08: `[286,1.0,0,0,0,expoOut]`, `[310,0.85,0,-40,0,linear]`, `[323,0.85,0,-260,0,easeIn]` (vertical exit).

**W3 Trial (326-898).**
- s09-s11 (hall, second visit): `[326,1.40,0,-300,0,expoOut]` (arrives moving up), `[380,0.95,-80,60,0,cubicInOut]`, `[438,1.15,120,0,2,expoIn]` (portal approach), `[449,0.75,0,0,-22,expoOut]` (after portal: pull-out and CCW), `[480,0.78,0,0,-6,cubicOut]`, `[496,0.82,160,0,0,expoInOut]` (deacon), `[542,0.70,0,0,-24,easeIn]`.
- s12-s15 (S3 oak desk): `[554,0.78,0,0,-24,expoOut]` (unwinds), `[590,0.62,0,0,0,cubicOut]`, `[621,0.60,300,0,0,expoInOut]` (map slide), `[660,0.85,260,-40,-1,linear]` (tracks the route), `[700,1.35,300,380,0,cubicIn]` (zoom to Rome), `[711,0.80,-300,0,0,easeInOut]` (whip to the law parchment), `[760,0.75,-300,0,0,linear]`, `[786,0.90,0,0,0,easeInOut]` (rack-focus swap), `[890,0.62,0,0,-8,easeIn]`.

**W4 Verdict (898-1005), S5.**
`[898,1.0,0,0,0,expoOut]`, `[940,0.72,-60,100,3,cubicOut]`, `[971,1.0,0,0,0,linear]` (matchcut: continuous), `[996,0.85,0,0,-24,easeIn]` (exit rotation for b17).

**W5 River (1005-1356).**
`[1005,1.30,0,0,-24,expoOut]`, `[1030,0.95,0,160,0,cubicOut]`, `[1051,0.90,260,80,2,easeInOut]` (whip), `[1107,0.85,140,40,0,cubicInOut]` (monk), `[1170,1.05,-40,0,-2,cubicIn]` (the step), `[1192,0.80,0,0,0,expoOut]` (collapse in the hall), `[1260,1.0,0,0,3,cubicIn]` (shake with +-10 px noise), `[1305,0.78,0,0,0,expoOut]` (paper card), `[1345,0.72,0,0,-4,linear]`.

**W6 Fall (1356-1788).**
`[1356,1.0,0,0,0,expoOut]`, `[1420,0.78,0,60,0,cubicInOut]`, `[1456,0.75,0,0,-30,easeIn]` (rotational exit), `[1468,1.55,0,0,-30,expoOut]` (arrival, unwinds over 40 f), `[1520,0.95,0,0,0,cubicInOut]`, `[1582,0.80,0,-80,-3,expoOut]` (desk), `[1640,0.70,0,0,0,cubicInOut]`, `[1657,0.90,0,0,-18,expoOut]` (end card tilts in, unwinds), `[1700,0.88,0,0,-4,cubicOut]`, `[1788,0.80,0,0,-11,linear]` (slow final pull-out with rotation).

---

## E. Captions

### E1. Data

- **Word timings.** Read `audio/vo_timing.json` (`phrases`). If a phrase has no word times, split it by character count, then snap each word start to the nearest energy onset of `vo.wav` (10 ms hop) within +-3 f.
- `build_timeline.py` writes `captions[i].words = [{w, a, b, emph}]` and a `mode` field into `timeline.json` and `timeline.js`.
- **Emphasis flags** (`emph:true`): names, numbers, beat words, and violence verbs, about 1 word in 6.
- Captions are **world-locked**: they are children of the 2.5D camera, so they drift and scale with the shot. They inherit every blur from the devices (`focuspulse`, `moodflip`, `rotwhip`, `pushblur`).

### E2. Modes

Each caption chunk gets one mode in `build_timeline.py`. Frames are relative to the word start `w0`. All easing is expoOut unless noted.

| Mode | Source | Behaviour | Where |
|---|---|---|---|
| `phrase` (default) | 3.mp4 + ref2 line 3 | Phrase appears on the first word, `w0-1`. Each word: blur 9 to 0 px and opacity 40 to 100% over 4 f, rise 14 px to 0. Hold with a 1.2% breathing scale. Exit with blur 0 to 10 px and y -14 over 8 f. Words in one phrase accumulate along a baseline (at most 3 words per line) | Most narration |
| `pop` | 1.mp4 paper words | Scale 0.76 to 1.0 over 9 f (expoOut, overshoot at most 1%) on emphasis words. RGB split on | Emphasis words |
| `drop` | ref2 "Paint" | Per character: dy -30 to 0 px, blur 12 to 0 px, opacity 0 to 100%, 4 f per character, stagger 2 f, no overshoot | Key nouns (PERJURY and similar) |
| `swap` | ref2 "And / here's / a / strange / fact" | One word at a time, hard 1-frame replacement. Enters tilted -5° and unwinds with the camera. Hold 5, 5, 7, 7 and 21 f. The last word exits shrinking and tilting CCW with blur 3, 9, 21 px over 3 f | Short punchy lines |
| `redact` | ref2 "Madman" | Before each word, a solid bone rectangle (word width + 12 px, `#ECE4D4`) pops for 2-3 f, then fades 100 to 0% over 3 f while the word blurs in 6 to 0 px inside it | Quotes and edicts (s12, s14, s25) |
| `vortex` | ref2 "it became a symbol of fear itself" | Words enter from the perimeter at their own onsets, and all glide inward and shrink (s 1.0 to 0.65 over about 52 f). At the end they lock as one constellation and spin CCW to -34° while shrinking to 0.26, with blur 3, 8, 16, 27 px over the last 4 f | One closing sentence in s22 |
| `box` | 3.mp4 opening | Phrase sits in a tight solid black box (`#060506`, height 135 px, 18 px padding) that snap-resizes to hug each phrase, one frame | Busy bright openings (s01, s12, s16, s25) |

### E3. Typography and position

- Normal words: Cormorant Garamond italic 500, 92 px, bone `#ECE4D4`. Soft shadow (+3,+3), blur 6, 40%.
- Emphasis words: Playfair Display 900 italic (section F0), 150 px. Names in gold `#B08A3E`, violence words in crimson (lifted for legibility, see F0), all with the RGB split.
- **Zones** (declared per shot as `capZone`): `top` y 300-620, `mid` y 710-1100, `low` y 1100-1400. **Nothing below y 1440** and nothing within 150 px of the bottom-right corner (QA 39).
- Horizontal range x 24-82% of the width (260-890 px). Captions jump between negative-space positions beside the subject, never over a face or a bright highlight.
- **Scrim.** A soft radial dark gradient behind the block (`#16120F`, alpha .5, edge-feathered, text bounds + 120 px) on all shots without a box (QA 12). Use a `box` where it still fails.
- If a caption and a title are active together, the caption flips to the opposite zone.
- **Specific fixes.** s22 `was outraged.` moves to `top` (QA 20). s13 `bishop of Porto.` sits clear of map text (QA 32).

---

## F. Titles

### F0. The one extra font

**Playfair Display 900 and 900 italic.** Fetch: `python3 ~/.claude/skills/motlab/scripts/get_font.py get "Playfair Display" "ital,wght@0,900;1,900" --out assets/fonts`.

- ref2's hook words are Playfair-style (Fear is Black Italic, Painting? and Paint are Bold Italic). That is exactly this family.
- ref2's digits and EDITORS are a heavy condensed or extended sans. **Do not add a second font.** Synthesize it from Playfair 900: digits use `ctx.transform(1,0,-0.21,1,0,0)` (12° italic slant) and horizontal scale 0.86. Wide caps use horizontal scale 1.12 and tracking -3%.
- **Optional second font: Anton**, only if the director prefers the sans look. This needs their OK because it breaks the one-extra-font rule.
- **Crimson on dark.** Brand crimson `#7A1C1A` is too dark for large type on crypt black. Titles use `#A5231F` (a lifted tint of the brand crimson), flagged here as an extension. The underline accent uses brand crimson `#7A1C1A` over a gold edge.

### F1. `lockup()` API and motion defaults

```js
TYPE.lockup({
  id, t0, t1,                       // global frames, from the beats table
  pieces: [{ text, font, size, slant, hscale, color, x, y, at,
             mode:'word'|'char'|'digit'|'hard', stagger, blur0, dy0 }],
  underline: { x0, x1, y, h, color, at, dur },
  glow:   { color, blur, alpha, decay },
  shadow: { dx, dy, blur, alpha },
  drift: 0.4,                        // world-lock factor
  exit:  { dur, blur, dy, rot, scale }
})
```

| Mode | Neon source | Values (1080) |
|---|---|---|
| `digit` | ref2 "1892" | Each digit enters at opacity 35-50% and blur 12 px, sharpens to crisp over 3-5 f, **stagger 3-4 f per digit**, 14 f in total, no scale bounce. Underline bar grows L to R in sync (seed 9x24 px at f0, full width by f14) |
| `char` | ref2 "Paint" | Per character dy -30 to 0 px, blur 12 to 0 px, opacity 0 to 100% over 4 f, **stagger 2 f**, easeOut, zero overshoot |
| `hard` | ref2 "THE SCREAM" | Per letter hard-in, left-aligned from the final x so earlier letters never jump. Gaps 1-3 f. The last letter gets a 1-frame sigma 3 glow-in |
| `word` | ref2 line 3 | Blur 3 px and opacity 45-55%, crisp in 2 f |
| tilted pop | ref2 EDITORS | Enters already rotated -20° (inherited spin), letters pop at irregular beats, unwinds CW over 80 f while pulling back s 1.0 to 0.82 |

- **Glow and shadow.** Heavy words: warm outer glow sigma 10-12 px (x1.5 = 15-18), 35-45% screen. Cream `#F9E8CF` with glow `#FFF0D4`. Dark shadow (+6,+8), blur 12, 40-70%.
- **Underline.** Height 27 px (Neon 18 px at 720), 9 px below the baseline, 2-3 px glow. Positioned by the measured descent (`fontBoundingBoxDescent`) and **lining numerals** (`font-variant-numeric: lining-nums`), which fixes QA 13.
- **Hold.** Continues to scale with the camera and wall (world-lock).
- **Exit.** 12 f easeIn: blur 0 to 14 px, y -28, rot -10° (tags up to -34°), scale 0.94, alpha 0. Cut-aligned exits ride the device blur instead.
- **Torn tags** (Neon section D3 and gap 10). Polygon edges with multi-octave tear jitter (std 1.1 px, occasional 3 px bites). A 2-3 px pale bone fibre rim inside the edge. Wide all-caps (+110% width). **No shadow.** Animated by an 11 f easeOutQuad width wipe from the right, paired with a paper-rip SFX at B-1 f. Fill is tarnished gold `#B08A3E`, text crypt black.

### F2. Title moments

Times come from `beats` in `timeline.json`.

| Title | Shot, time | Lockup |
|---|---|---|
| **Hook "Could you put a dead pope on trial?"** | s01-s03, 0.2-2.0 s | **Neon's editorial mixed lockup.** "Could you put a" in light italic (Cormorant Garamond italic, 30% width), word by word, 2 f blur+fade each. "DEAD POPE" Playfair 900 italic at 33% width in crimson `#A5231F`, with a bold dark drop shadow (+9,+9, blur 9, 70%), **hard 1-frame snap-in** on the word. A small italic serif "a" nested above the ascender of "DEAD". "on trial?" Playfair 700 italic at 36% width, white, small glow, enters crisp in 2 f. World-locked, drifts with the camera, exits with radial zoom blur 5, 9, 21 px into the cut |
| THEY DID | s03, 2.13 s | Small italic "they" over heavy "DID". `hard` mode, crimson, bone outline 2 px, glow crimson |
| JANUARY 897 | s04, 3.37 and 4.60 s | "JANUARY" Cormorant SC 80, `char` mode. **"897" in `digit` mode**, heavy slanted condensed Playfair, cream with warm glow, 37% width. Crimson underline bar 40.8% of the width |
| FORMOSUS | s05, 5.97 s | Torn tag below the frame, clear of the frame corner (QA 37). Slides in at -6° |
| 9 MONTHS | s06, 7.43 s | Odometer: per-column rectangular clip (height 1.15x the cap), 6-8 f easeInOut vertical slot slide, **vertical blur sigma-y 9-15 px only while moving**, 0 at rest (QA 25). Parchment card backing for legibility |
| DIED | s06-s07, 8.33 s | `hard` mode, crimson. Slams from scale 1.4, one 12 px shake |
| STEPHEN VI | s07, 8.37 s | Torn tag in clear space (QA 9), gold |
| CHRONICLE ACCOUNT | s09, s11, s16 | Small Cormorant SC 44 tag, gold, repeated on s11 and s16 (QA 34) |
| THE CHARGES / PERJURY | s12, 18.47 s | "THE" small italic, "CHARGES" Playfair 900 `char` mode. Charge text uses the `redact` caption mode. **Loupe pill** (Neon gap 15): an outline around one Latin line, a translucent crimson trapezoid `#8a1c1a` at 40% extending over 8 f, a rounded macro pill with a 6 px bone border and crimson outer glow sigma 24, and a crimson underline wiped across it in 12 f |
| PORTO / ROMA | s13 | Map labels (section G), plus a torn tag "BISHOP OF PORTO" sliding in over 11 f |
| NO SWITCHING SEES | s14, 24.4 s | Replaces "TRANSLATION FORBIDDEN" (QA 33). `char` mode, redaction-block reveal on the law line |
| GUILTY | s15, 26.2 s | `char` mode at 380 px, crimson, bone glow, chalk-dust burst. The ANNULLED stamp follows as the crumpled decree drops off the desk |
| DEPOSED / JAILED / STRANGLED | s23, 45.2-47.0 s | **Label triad**: hard 1-frame pops on the VO onsets (-1 to -2 f), stacked inside the safe area, each with the **identical 2 kHz wood tick** (section H). Caption at the label's side, never over the bars or the mouth |
| SUMMER 897 | s23, 47.9 s | Cormorant SC 80 with lining numerals |
| BANNED | s25, 53.6 s | Playfair 900 italic 340 px crimson, wax-red glow, over the decree. Then the box collapse |
| **WICKED AGES** | s26, 56.4 s | **Tilted letter-by-letter pop** (EDITORS style): enters rotated -18°, letters pop at word onsets, unwinds to 0° as the camera pulls back s 0.90 to 0.80. Soft outer glow sigma 12 px. Gold underline. Music is already stopped |

---

## G. The s13 map (tg 621-711, 90 f)

### G1. Texture (Neon gap 5, 3.mp4 Odysseus map)

- **Flow still F11** `surf_map_rome_porto`: "Aged engraved antique map of the Lazio coast, top-down, straight-on, even light, warm sepia ink on parchment (#b8a48a to #8f775c), hand-inked Tyrrhenian coastline with sea hatching, the Tiber winding from the sea at lower left to a walled city at upper right, Apennine hachures, a compass rose, no text, no labels". Labels are drawn in code.
- **Code layers over it.**
  - Rhumb lines and a latitude/longitude grid, ink at 18% opacity.
  - Fold creases: vertical and horizontal thirds, signed alpha 14, 3 px wide plus a 1 px highlight.
  - Deckle edges (jittered polygon edge).
  - Tea-stain blotches (radial brown, multiply, alpha .18).
  - Corner burn (alpha .35).
  - Baked halftone per B4.
- The sheet lies on the oak desk S3 at -3° with a contact shadow (55%, offset +10,+10, blur 34).

### G2. Animated route

The route runs from **Porto** (coast, lower-left) to **Rome** (upper-right). Formosus was Bishop of Porto.

- **Path.** Catmull-Rom through 6 control points that follow the engraved Tiber (stored as `MAP_ROUTE` in `params.js`).
- **Draw.** Dash reveal with cubicInOut over lt 10-72. Crimson `#7A1C1A` stroke 7 px with `shadowBlur 3`, plus a thin dark pass (2 px, alpha .8). Cross ticks every 40 px of path length as the head passes.
- **Gold highlight.** A 15% tarnished-gold `#B08A3E` multiply wash along the route (from 3.mp4's acid wash, retoned to the brand).
- **Head.** A quill nib with a gold glow (radius 24 px, 'lighter', alpha .5) and ink dots behind it.
- **Labels.** Cormorant SC italic 58 px, crypt-black ink with 1 px bleed. PORTO at lt 8 and ROMA at lt 72. Each blurs in 12 to 0 px over 8 f. A wax pin drops at each end with a 6 px bounce. `MARE TYRRHENUM` is drawn lighter along the coast, clear of the caption zone (QA 32).
- **Camera.** Push from s 0.60 to 1.35, following the head from Porto to Rome (D2). Props such as the ink pot step at 12 fps.

---

## H. Sound

### H1. Rules (Neon section G)

- **SFX density** about 41-49 events per minute (about 45 for this film). 63-79% start under narration.
- **Pre-lap.** Hard-cut cracks and ticks land **1-2 f before** the visual change. Transition sub swells pre-lap **7-9 f (0.23-0.30 s)**.
- **Dry and short.** Zero reverb on clicks and whooshes. **No riser longer than 0.4 s.**
- **Three whoosh types**, used consistently:
  - `W_LOW` low air swell, 0.4 s, 80-300 Hz.
  - `W_CARD` dry heavy cardstock slide, 0.5 s.
  - `W_WHIP` punchy tight whip crack with sub weight, 0.45 s.
- **One identical label tick:** a dry hollow wood or UI pop, about 2 kHz core, 35 ms decay, zero reverb, -2 to -3 LU relative to voice. **The same sample file is used for every label pop** (FORMOSUS, STEPHEN VI, DEPOSED, JAILED, STRANGLED, and so on), for subconscious consistency.
- **55 Hz sub-thump** (0.2 s, 90 to 48 Hz) on jump cuts and reframes.
- **Music.** The bed runs static (about -10 LU under voice) with no fade-in. **It stops dead at tg 1657 (55.233 s), when the story ends**, with a 2-frame fade at most. s26 plays completely dry with tactile Foley only.
- Keep the VO ducking and limiter. Keep the **three earshot sounds** unchanged.

### H2. Sourcing process

```
python3 ~/.claude/skills/motlab/scripts/get_sfx.py search "<terms>" [--max 4]
python3 ~/.claude/skills/motlab/scripts/get_sfx.py get <id> --out audio/sfx
```

- CC0 first. Use `--license commercial` only if no CC0 result fits, and credit it. `get_sfx.py` writes `audio/sfx/CREDITS.md`. Copy that block into `assets/SOURCES.md` at the end.
- **Budget:** about 36 searches and 40 gets, about 76 requests. The daily cap is 200, so keep 100 in reserve. Pause 4 s between calls (the limit is 20 per minute).
- Rework `audio/sound.py` to use `lib('sfx/<file>')`, trimmed and gain-staged. Replace each synth cue.

### H3. Boundary SFX (pre-lapped)

Swell time = B-8 f, crack time = B-1 f. Soft slides have no swell.

| # | B (s) | Swell (s) | Crack (s) | Type |
|---|---|---|---|---|
| b00 | 0.00 | 0.00 | none | `W_LOW` air swell 0.43 s from f4 (deep air whoosh, low-passed) |
| b01 | 0.87 | none | 0.83 | `W_CARD` soft slide |
| b02 | 2.13 | 1.87 | 2.10 | `W_WHIP` |
| b03 | 3.30 | 3.03 | 3.27 | `W_WHIP` plus paper slide tail (0.5 s) |
| b04 | 5.93 | 5.67 | 5.90 | `W_LOW` |
| b05 | 7.40 | none | 7.37 | `W_CARD` |
| b06 | 8.33 | 8.07 | 8.30 | `W_WHIP` |
| b07 | 9.53 | 9.27 | 9.50 | `W_LOW` |
| b08 | 10.87 | 10.60 | 10.83 | `W_WHIP` (vertical) |
| b09 | 14.77 | 14.60 riser (0.22 s) | boom at 14.97 | Short flash riser then tight sub impact (QA 6) |
| b10 | 16.53 | 16.27 | 16.50 | `W_WHIP` |
| b11 | 18.47 | 18.20 | 18.43 | `W_WHIP` plus paper flutter |
| b12 | 20.70 | none | 20.67 | `W_CARD` parchment unroll |
| b13 | 23.70 | 23.43 | 23.67 | `W_WHIP` light, airy |
| b14 | 26.20 | 25.93 | 26.17 | Short low swell and snap |
| b15 | 29.93 | none | 29.90 | `W_CARD` |
| b16 | 32.37 | none | 32.33 | Sharp snap on the defocus swap |
| b17 | 33.50 | 33.23 | 33.47 | `W_WHIP` plus blade (QA 3) |
| b18 | 35.03 | 34.77 | 35.00 | `W_WHIP` |
| b19 | 36.90 | none | 36.87 | `W_LOW` |
| b20 | 39.73 | 39.47 | 39.70 | `W_LOW` plus low thud |
| b21 | 43.50 | none | 43.47 | Dust swell |
| b22 | 45.20 | 44.93 | 45.17 | `W_WHIP` |
| b23 | 48.93 | 48.67 | 48.90 | `W_WHIP` |
| b24 | 52.73 | none | 52.70 | Soft whoosh |
| b25 | 55.23 | implosion at 54.70 | sub drop at 55.23 | Reverse-suction implosion then deep sub drop, then silence |

### H4. Event cues (Openverse search terms)

All CC0 unless noted. Gain is relative to the current bus level.

| # | Time (s) | Cue | Search terms | Gain dB |
|---|---|---|---|---|
| 1 | 0.20 | Hall air bed (loop 0-8 s) | "cathedral ambience", "stone hall room tone" | -22 |
| 2 | 2.13 | THEY DID hit | "heavy thud", "door boom" | -8 |
| 3 | 3.37 | JANUARY stamp | "rubber stamp", "wood stamp thud" | -10 |
| 4 | 4.60 | 897 stamp and bell | "stamp heavy thud", "church bell single toll" (may be CC-BY) | -8, -14 |
| 5 | 6.00 | Frame knock | "wooden picture frame creak subtle", "soft wood knock dry" | -14 |
| 6 | 7.50-8.10 | Odometer clicks (9) | "mechanical counter click", "ratchet click" | -14 |
| 7 | 8.33 | DIED clunk | "metal clunk", "coffin lid" | -8 |
| 8 | 9.53 | Lid drag and spade | "stone slab drag", "shovel dirt dig" | -12 |
| 9 | 14.77-18.0 | Assembly murmur | "crowd murmur indoor", "cathedral murmur" | -22 |
| 10 | 18.47 | Quill | "quill writing", "pen scratch paper" | -14 |
| 11 | 21.0-23.0 | Route ticks | "pen scratch short", "ink scribble" | -18 |
| 12 | 26.20 | GUILTY slam and bell | "gavel", "heavy slam", "low bell toll" | -6, -14 |
| 13 | 27.0-29.0 | **6 crumple bursts** (stop-motion) and fire | "paper crumple ball foley dry", "parchment burning crackle" | -12 |
| 14 | 29.93 | Velvet rustle and ring glint | "fabric rustle velvet", "glint sparkle", "glass ping soft" | -16, -18 |
| 15 | 32.37 | Blade | "sword unsheath", "knife slice metal" | -10 |
| 16 | 33.50 | Darkness thud | "tight low kick thump cinematic dry" | -8 |
| 17 | 33.5-36.9 | Night wind | "night wind", "wind howl grave" | -22 |
| 18 | 35.70 | Splash | "heavy water splash body", "object thrown in river" | -8 |
| 19 | 35-40 | River bed, monk steps | "river flowing night", "footsteps mud slow" | -22, -14 |
| 20 | 39.73 | Collapse rumble, crash, bell | "building collapse rumble", "stone crash debris", "church bell clang" | -6, -14 |
| 21 | 43.50 | Crowd | "angry crowd", "mob shouting" | -12 |
| 22 | 45.20 | Bars slam, chain | "iron gate slam", "chain rattle" | -8, -14 |
| 23 | 45.2-47.0 | **Label ticks** (DEPOSED, JAILED, STRANGLED) | one sample: "minimal UI wood click dry", "short crisp pop tick clean" | -10, same sample |
| 24 | 46.90 | STRANGLED stamp | "stamp thud" | -8 |
| 25 | 47.40 | Candle snuff (moved +0.5 s, QA 30) | "candle blow out" | -14 |
| 26 | 48.93 | Reburial dig | "shovel dirt gravel" | -12 |
| 27 | 52.73 | Wax seal press | "wax seal press", "stamp wax" | -10 |
| 28 | 52.80 | BANNED sub | "cinematic sub drop" | -6 |
| 29 | 55.8-57.5 | s26 dry Foley: WICKED AGES letter ticks (same tick sample), parchment or quill touch, soft final chime | "paper slide", "dark bell chime" or "tubular bell" (may be CC-BY) | -14 |
| 30 | tape rips | FORMOSUS and STEPHEN VI tags | "masking tape rip short", "paper tear crisp dry foley" | -12 |

### H5. Music: improve the synth or use a CC0 bed

- **Fix first.** Delete the `mus[:int(1.5*SR)]` fade-in in `audio/sound.py`. The bed must start at full level on frame 0. Add the hard stop at tg 1657.
- **Option 1, improve the synth.** Replace the straight-8th Karplus-Strong plinking with a bowed pad (detuned sine and filtered saw with slow filter movement), a low drone, a 120 BPM D-minor heartbeat pulse and sparse bell notes. Hits lock to the cuts. It is original and licence-free.
- **Option 2, CC0 bed.** Search Openverse 2-3 times ("dark ambient drone", "cinematic dark underscore") for a bed of at least 56 s. Layer synth pulses on top.
- **Recommendation.** Try Option 2 first (3 requests). If no CC0 bed is at least 56 s and clearly un-looped, ship Option 1. The first sample is always at full level.

---

## I. Order of work, checkpoints and user steps

**Rules.** Never run `motlab render` or `motlab video`. Use `motlab stills`. Do not touch `audio/vo.wav`.

### Phase 0. Kick-offs (parallel)

1. **[USER]** Generate the 20 Flow stills (C2) in the user's Chrome. Opus first writes a numbered, paste-ready `assets/FLOW_PROMPTS_REWORK.md` with the exact Caravaggio prefix and the grey suffix.
2. Fetch Playfair Display (F0).
3. Start the Openverse search and get run (H2). Sound has no dependency on the picture.

### Phase 1. Engine (rectangles and procedural fallbacks only)

1. `scenes/lib/params.js` (all tunables).
2. `scenes/lib/core.js` (easings, PCHIP, `stepT`, helpers moved from `engine.js`).
3. `scenes/lib/texture.js` (B1-B8, `GRADE.tone`).
4. `scenes/lib/camera.js` (D1).
5. `scenes/lib/compose.js` (`frameAt`, `TRANS`, `DEV`, A3 and A4).
6. Update `make_pages.py` and `build_timeline.py` (script list, neighbour assets, word timings, caption modes).

**Checkpoint 1 [stills].** (a) A flat black frame shows the diagonal halftone with std 5-7. (b) One still per device at p=0.5 with placeholders. (c) Vignette numbers match B6.

### Phase 2. Type

1. `scenes/lib/type.js`: `captions()` (7 modes) and `lockup()`.

**Checkpoint 2 [stills].** A caption in each mode at 6 frames across its entry. One `digit` lockup across 14 f. One `char` lockup across 12 f.

### Phase 3. Shots per world (one world at a time)

For each world: write `scenes/lib/worlds/w<N>.js`, register its shots, and check stills.

1. W1 and W2 (needs S2, S6, S1 or procedural fallback).
2. W3 (needs S3 and F08, F11).
3. W4 (needs S5).
4. W5 (needs F01, F02, F09, F13, F14, S4).
5. W6 (needs F03-F07, F12).

**Checkpoint 3.N [stills].** One still every 15 f across the world. One still every 2 f across each boundary. Check against A3 numbers.

### Phase 4. QA fixes (section J), done while building each shot.

### Phase 5. Sound

1. Rework `audio/sound.py` (H). Produce `audio/sfx.wav` and `audio/music.wav`.
2. **[USER]** Listens to a short preview and confirms levels.

### Phase 6. QA stills

`motlab stills` at each beat, each boundary and 3 frames per shot. Check:
- halftone visible and at 45°;
- no empty corners on rotations;
- captions out of faces and above y 1440;
- underlines clear of descenders;
- every boundary uses its device;
- 12 surface shots.

### Phase 7. Review

1. **[USER]** Exports. Neon re-reviews against `qa/QA_REPORT_NEON.md` and the gap list.
2. Any numeric tuning goes into `params.js` only.

---

## J. Neon QA issues folded in (40)

| QA | Fix | Where |
|---|---|---|
| 1 | Painted bundle replaces the vector ellipse | s19, C1 |
| 2 | New music (H5), no fade-in | H |
| 3 | Real blade sound | H3 b17 |
| 4 | Real chimes, no pure sines | H4 #29 |
| 5 | Real crowd | H4 #21 |
| 6 | Portal riser at most 0.4 s, real sample | H3 b09 |
| 7 | Real splash | H4 #18 |
| 8 | Re-key `cut_deacon` from the 2K Flow image, erode 1 px, `--keep-pockets` | s11 |
| 9 | STEPHEN VI tag in clear space | s07, F2 |
| 10 | Fingers split into separate cut-outs that fall away | s17 |
| 11 | Re-key the `cut_hand_blessing` wrist scratch | s16 |
| 12 | Caption scrims and boxes | E3 |
| 13 | Underline from measured descent, lining numerals | F1 |
| 14 | Overscan on rotations | D1, A3 b08, b23 |
| 15 | Portal at a real doorway | A3 b09 |
| 16 | Point flash only after the box closes | A3 b25 |
| 17 | Painted wax seal F12 | s25 |
| 18 | "Lateran" pronunciation: VO is locked, **deferred** (one word can be re-recorded only if the user pays) | none |
| 19 | Monk on the bank mud F13 | s20 |
| 20 | Caption off the foreheads | E3 |
| 21 | Labels inside the safe area through rotation | F2 |
| 22 | Re-key the pallbearer hem fringe | s24 |
| 23 | Loupe with glass highlight, cone and pill | F2 s12 |
| 24 | Real map texture | G |
| 25 | Odometer clip mask and vertical blur | F2 |
| 26 | Re-key `prop_charge_manuscript` fringe | s03, s12, s14, s15, s25 |
| 27 | 8-sample whip | A3 b18 |
| 28 | Dust carries across the cut | A3 b21 |
| 29 | Bars repositioned off the mouth, on a blurred near plane | s23, C1 |
| 30 | Candle snuff moved +0.5 s | H4 #25 |
| 31 | Real fire and 6-stage crumple | H4 #13 |
| 32 | Caption clear of map text | E3, G2 |
| 33 | Jargon title replaced | F2 |
| 34 | CHRONICLE ACCOUNT tag repeated | F2 |
| 35 | Erase the second crowbar | s08 |
| 36 | The s04 lull is covered by the dust, crack and push | s04, D2 |
| 37 | Tags moved clear | s05 |
| 38 | Real frame creak and clicks | H4 #5, #6 |
| 39 | "for more." moved left, above y 1440 | s26, E3 |
| 40 | Low rounded mitres on the new silhouettes (F04). Old cut-outs accepted (nit) | C2 |

---

## K. Risks

- **Performance.** Transition frames draw two shots plus overlays. Mitigation: 4 motion-blur samples in overlaps, all overlays precomputed.
- **Surface seams.** Upscaled surfaces may tile. Mitigation: mirrored feathered tiles, procedural detail, limited pan range.
- **Flow results vary.** If a still is unusable, the procedural fallback sits behind the same asset key so the build does not block.
- **Halftone after compression.** If the export loses the dots, raise `HT_GAIN` to 1.3 in `params.js`.
- **Word timings.** If `vo_timing.json` lacks word times, the snapped estimate may be off by +-3 f. Check the first 10 words in stills.
- **Crimson legibility.** The lifted title crimson is an extension of the brand palette. The director may veto it, in which case use bone with a crimson underline only.
- **Rotational overscan.** Four -12° to -30° cuts need large plates. Locations are built at 1.5x. If an edge shows, raise the set to 1.7x for that shot only.

### Critical Files for Implementation

- `/Volumes/External/Wicked Ages/03 Production/01 Cadaver Synod Short/scenes/lib/engine.js`
- `/Volumes/External/Wicked Ages/03 Production/01 Cadaver Synod Short/scenes/lib/shots.js`
- `/Volumes/External/Wicked Ages/03 Production/01 Cadaver Synod Short/scenes/lib/timeline.json`
- `/Volumes/External/Wicked Ages/03 Production/01 Cadaver Synod Short/audio/sound.py`
- `/Volumes/External/Wicked Ages/03 Production/01 Cadaver Synod Short/make_pages.py`
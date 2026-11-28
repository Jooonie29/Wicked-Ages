# Wicked Ages — Master Short Production Workflow & Decision Bible

**Reference Gold Standard:** `03 Production/01 Cadaver Synod Short/` (64.47 s, 1080×1920, 30 fps, 1934 frames, 27 shots, live in motlab viewer).  
**Last updated:** 2026-11-26 — captures every aesthetic, motion, typography, asset, audio, and QA decision finalized during Video 1 so every future *Wicked Ages* Short starts at this quality bar on Day 1.

---

## 1. Hard Rules & Guardrails

1. **AI = stills only (ZERO AI video).** Every camera push, zoom, pan, character gesture, collapse, fire, splash, and transition is built in code (`motlab` Canvas 2D).
2. **Google Flow settings:** Nano Banana 2.1, **9:16**, **x1 output only**, download **Free 2K Upscaled** (`1536×2752` or `1116×2000`; never pay for 4K).
3. **Never run `motlab render` or `motlab video`.** Launch `motlab edit "<project>"` and let the user export from the live viewer (`http://127.0.0.1:4173/p/<slug>/`).
4. **Paid TTS discipline:** Never print `~/.config/famespeak/key`. Never spend FameSpeak credits without user approval of the script and voice. Always cache per-sentence takes in `audio/vo/cache/` so edits spend **0 credits** on unchanged lines.
5. **Never touch unrelated files in `~/Downloads`.**

---

## 2. End-to-End 8-Phase Repeatable Workflow

| Phase | Owner / Tools | Deliverable | Gate Before Moving On |
|---|---|---|---|
| **1. Script & Shot Beat Sheet** | Plan (`PLAN.md`) | 140–160 word script (~60–65 s), 24–28 shots, explicit **bookend closing sentence** before CTA | User approves script + voice ID (`tZssYepgGaQmegsMEXjK`) |
| **2. Voiceover & True Forced Alignment** | `audio/vo_build.py` → `build_timeline.py` (local `sherpa-onnx` SenseVoice) | `audio/vo.wav` (`-15.3 LUFS`), `scenes/lib/timeline.json` + `timeline.js` | Every word & caption beat has true acoustic timestamps (zero char-count drift) |
| **3. Still Asset List & Flow Prompts** | Complete copy-paste Flow prompts (§7) | Plates (`assets/plates/`), `#808080` cutouts (`assets/flow_raw/`) | Every interior plate is flat-floor/stair-free; destructible exteriors split into Sky + Isolated Building |
| **4. Keying, Slicing & 12-fps Rigging** | Python OpenCV/PIL keyer (§4.5) + joint slicer | Transparent defringed PNGs in `assets/cutouts/`, articulated rigs in `assets/cutouts/rig/`, collapse slices | Visually inspect keyed cutouts on a dark `#120e0b` QA sheet: zero grey halos, open chains/scrolls/arches transparent |
| **5. Continuous Master Engine Build** | Single-page `scenes/<slug>.html` + modular `scenes/lib/` & `sets/` | All shots, camera rails, transitions, pre-baked typography, shallow-DOF foreground props | `node --check` passes on all `.js`; `0` runtime `ctx.filter`; `< 4 ms/frame` at `scale=1` |
| **6. Stereo BGM + Recorded CC0 SFX Mix** | `yt-dlp --no-playlist` + `audio/sound.py` | 48 kHz stereo `audio/music.wav`, `audio/sfx.wav`, `qa/fullmix_preview.wav` | Full mix `-13.8 LUFS`, peak `-1.00 dBFS`, **ear-checked end-to-end** |
| **7. Headless Chrome CDP Visual & Perf QA** | Direct WS CDP capture (`?t=0` + `window.renderAt(f/30)`) | Contact sheets in `qa/` covering every shot, zoom, transition, underline, and prop | Inspect EVERY contact sheet with vision before reporting to user (`0` JS errors) |
| **8. Viewer Handoff** | `motlab edit "<folder>"` | Live viewer URL + updated `assets/SOURCES.md` & `handoff.md` | User reviews in browser and exports |

---

## 3. Locked Visual Identity & Creative Decisions (What Worked vs. What Was Rejected)

### 3.1 Brand Palette & Look
- **Look:** Dark Baroque / Caravaggio chiaroscuro oil painting on aged panel, single warm candle/torch key light, deep crypt-black shadows, tarnished gold highlights, subtle canvas craquelure.
- **Core hex roles:**
  - Crypt black: `#16120F`
  - Pearl bone: `#ECE4D4`
  - Burnished gold: `#E8C164` (vertical gradient `#FFF5CC → #ECC66B → #C89236 → #96651D`)
  - Archival crimson: `#DC2E26` (vertical gradient `#FF6E5E → #E03128 → #AE1B17 → #7B100E`)
  - Illuminated cream: `#F9E8CF` (vertical gradient `#FFFDF7 → #FAEDD4 → #DFC496`)

### 3.2 Texture & Sharpness (CRITICAL — Learned the Hard Way!)
- **REJECTED:** Wrinkled full-screen paper overlays (`tex_fibre_signed.png`) and coarse 6 px halftone polka-dot grids stamped onto character faces (`cutA: 26`, `HT_PAT`) — these made 2K oil paintings look blurry, wrinkled, and low-res!
- **LOCKED STANDARD (`scenes/lib/texture.js`, `params.js`):**
  1. **Zero** paper-wrinkle overlay (`fibreA: 0`).
  2. **Zero** halftone baked onto cutouts (`cutA: 0`; keep native painted brushwork up to `1680 px`).
  3. **Ultra-fine 1 px signed `source-over` cinema film micro-grain** (`256×256` tile, `grainA: 0.055`, max delta ~10/255, `< 0.3 ms/frame`) — enhances perceived 4K crispness and kills dark-shadow banding without ever looking soft or wrinkled.
  4. **ONE uniform elliptical multiply vignette** across the entire short (`r0: 0.60, r1: 1.0, side: 0.77, top: 0.80, bottom: 0.53`).
  5. **Low ambient full-screen fog (`fogSoft` ≤ `0.02–0.03`)** so blacks stay deep and velvety; save stronger photographic Resource Boy fog (`fogGround`, `fogVeil`, `fogBillow`, `fogWisps`, `fogHorizon`) for motivated environmental depth and transitions.

### 3.3 Cohesive Dark Surfaces (Only 2 Surface Backgrounds!)
- **REJECTED:** Bright plaster walls, grey crumpled paper, pale oak, flat charcoal — jarring luminance jumps between shots.
- **LOCKED STANDARD (reuse directly from Video 1 `assets/surfaces/`):**
  - **`BG1` (`bg_dark_umber.jpg`):** Textured dark church umber for title cards, hanging portraits, odometers, isolated hand/object beats, cold outrage/prison mood flips, bookend close-up legacy shot, and CTA end card.
  - **`BG2` (`bg_dark_church_wood.jpg`):** Deep espresso-walnut church oak for overhead documentary desk sequences (manuscripts, maps, decrees, burning parchment, wax seals).

### 3.4 Background Plates & Perspective Rules (CRITICAL!)
- **Flat, unobstructed, stair-free 1-point perspective:** Never use interior plates with diagonal staircases, raised steps, extra thrones, or baked-in people behind animated character rigs — they break foreground perspective and create "ghost" duplicate people.
- **Empty rooms only:** Explicitly ban stairs, steps, dais, thrones, furniture, statues, and people in interior plate prompts (see §7.1).
- **Separate Sky + Building for Destructible Exteriors (`s21_collapse` pattern):** Never crop-and-move a rectangle of a single exterior plate on top of itself (causes ghost duplicate towers and rectangular sky seams). Always generate:
  1. A **pure sky + low horizon plate** (zero buildings), and
  2. An **isolated building cutout on `#808080` grey**, sliced along real jagged masonry seams into 5–6 mutually-exclusive pieces (e.g., `tower_top`, `tower_mid`, `pediment_l`, `pediment_r`, `left_wing`, `portico`) so collapsing structures reveal pure storm sky / moon cleanly behind them while debris erupts directly from the fracture lines.

### 3.5 Foreground Depth Props vs. Human Silhouettes (CRITICAL!)
- **REJECTED on normal scenes (`0:00–0:49`):** Generic dark human silhouettes (`fg_cleric_row`) passing across the foreground.
- **LOCKED STANDARD:** Use **real painted period foreground props** pre-baked ONCE via shallow-DOF `K.fgProp(key, sigma, bright)` (`down = 0.55`, zero runtime `ctx.filter`, zero grey halo):
  - *Cathedral/Interior shots:* Carved stone columns (`fg_stone_pillar`, outer edges `d = 1.28`), wrought-iron standing candelabra (`fg_candelabra`, lower corner + live `K.lightWash` flame flicker), gently pendulum-swinging Byzantine incense censer (`fg_incense_censer`, top corner pivoting from its ring).
  - *Title / Portrait / Hand / Desk shots:* Dripping tallow candle on brass dish (`fg_tallow_candle`, lower corner — goes cold-graded on cold mood flips!) + goose-feather quill, brass inkwell & tied scroll (`fg_quill_inkwell`, opposite desk corner).
  - *Spectator / Procession shots only (e.g., `s24_reburial` 0:49–0:52):* Dedicated, naturally-gapped, golden rim-lit mourners/bystanders seen from behind (`fg_bystanders_reburial`, `sigma = 4, bright = 0.72`) framing the lower edge without blocking the focal subject.
- **Static FG vegetation (`fg_grass_bank`, `fg_weeds_edge`):** Camera parallax only — never scroll independently.

### 3.6 Character Scale, Rack Focus & Unobstructed Faces
- **Hero framing:** Keep foreground people big and imposing (`h = 1360–1620`, grounded at `y = 2000–2050`) so their faces and headgear sit cleanly in the upper-middle frame, completely clear of lower-third captions (`y = 1215–1465`).
- **Two-plane Rack Focus (`s10_trial` pattern):** When a background character appears behind foreground speakers/judges, pre-bake the background figure blurred and darkened (`K.fgProp(key, 10, 0.42)`, `d = 1.02`) while foreground characters stay razor-sharp and large (`d = 1.12`).

---

## 4. Motion, Camera, Rigging & Engine Standards

1. **Single continuous master page (`scenes/<slug>.html`):** Eliminates iframe reload lag in the motlab viewer. Preload, downscale oversized textures (`<= 1680 px`), pre-bake blur pyramids & sprites, and warm-draw every canvas onto a `16×16` scratch canvas inside `window.ready`.
2. **Zero per-frame `ctx.filter`:** Every blur, rim-light, cold-grade, and optical text mip is pre-baked ONCE in `prepare()` / `init()`. Post-blur uses `0.25×` `Q1/Q2` or `0.35×` 4-sample `smearM`.
3. **Single-rig continuous dolly zooms (NO small-to-big swaps!):** When zooming from wide to close-up on a character (`s01 → s02`), animate **one single articulated rig** smoothly along `E.cubicInOut` (`h: 620 → 1540`) while an atmospheric distance veil (`K.inkPool`) lifts smoothly — never pop-swap a tiny static cutout for a giant rig.
4. **Never use modulo `%` for ambient background drift:** Use continuous `Math.sin(tg * 0.003) * 18` (and seamless double-tile modulo wrap for continuous fog) — raw `(tg * 0.05) % 40` causes visible hard background jumps at `f800` / `f1600`.
5. **Synchronized shared-rail camera pans:** Adjacent shots sharing a world/surface (e.g., `s02→s03`, `s05→s06`, `s10→s11`, `s12→s13→s14`) glide on ONE shared `E.cubicInOut` rail with fixed pixel spacing (zero prop collisions or ghost crossfades).
6. **Velocity-matched boundaries (`WA.P.BND`):** Exit velocity matches entry velocity in sign & magnitude and decays monotonically to 0 without reversing. Prefer seamless radial push-through `smoke` (`v: [0,0,1.85,0], sigma: 18`) over harsh silhouette wipes.
7. **Keying & 12-fps Articulated Rigs:**
   - Key `#808080` studio-grey cutouts with border connected-component flood-fill + optional strict low-variance interior hole punching (for chains, candelabra scrolls, candlestick handles, belfry arches) + 2 px edge color decontamination (`(rgb - (1-a)*bg) / a`).
   - Slice character rigs (`head`, `arm`, `hands`, `tools`, `lantern`, `fingers`) with 46–52 px joint overlap protection + opaque nearest-neighbor / Navier-Stokes inpaint behind moving limbs; store exact pivot UVs in `rig_meta.json`.
   - Zero rectangular clipped glints — always use alpha-masked `K.glintSprite()`, `K.pinGlint()`, and wide radial `K.lightWash()` / `K.lightShaft()`.

---

## 5. Typography, Captions & Graphic Design Standards

### 5.1 Four-Role Typographic Hierarchy (`scenes/lib/type.js`)
1. **Spoken Captions (Romantic Archival Serif):**
   - Lead words: `italic 600 "Cormorant Garamond"` (pearl bone gradient).
   - Hero emphasis words: `italic 900 "Playfair Display"` (burnished gold or archival crimson vertical gradient + 3-pass shadow: wide ambient lift + tight crisp contact shadow + warm color bloom).
   - Strict ONE centered axis (`x = 540`) and ONE active phrase beat at a time (`0.00 s` dual-phrase overlap); merge sub-0.5 s fragments cleanly into natural 2-tier beats.
   - Pre-baked 3-level bilinear blur pyramid (`sharp / mid / soft`) animated with snappy OpenMotion curves (`omBlurRise`, `omWipeR`, `omSpring`, `omSlam`, `omDissolveUp` `EXIT_DUR = 0.11 s`, `WORD_LEAD = 0.03 s`).
2. **Documentary Context Tags (Sleek Modern Sans-Serif Contrast):**
   - **Centered horizontally** at `x = 540, y = 214`, animating cleanly from center via `omBlurRise`.
   - Font: `600 25px -apple-system, "SF Pro Text", "Helvetica Neue", "Inter", system-ui, sans-serif`, uppercase, wide `0.18em` tracking, `#F2ECE2`.
   - Container: Sleek dark-glass pill (`rgba(11,9,8,0.74)`, `7 px` radius, subtle `1.25 px` neutral hairline `rgba(236,228,212,0.18)`), **NO left gold bar**.
3. **Year / Chapter Title Cards (`s04_year` Pattern):**
   - Flanking tapered antique-gold hairlines around tracked gold small-caps month/eyebrow (`─── JANUARY ───`).
   - **True upright lining numerals** (`Cormorant SC 700` with per-digit `alignDy = -(spr.desc || 0)`) — never use oldstyle descending digits (`Playfair Display` default `9`/`7`) or awkward fake slant on year lockups!
   - Sleek **tapered crimson + gold diamond divider** (`5.5 px` crimson + `1.8 px` gold hairline + centered diamond keystone) placed `>= 38 px` cleanly below the digits, followed by tracked gold subtitle + muted provenance line (`ROME · LATERAN PALACE`).
4. **Map / Embedded Graphic Labels (`ROMA`, `PORTO` Pattern):**
   - Never draw bare dark ink text directly over detailed map coastlines or city engravings. Always render: **deep drop shadow (`blur 14, offsetY 4`) → thick dark espresso outline (`8 px`, `lineJoin: 'round'`) → illuminated cream-to-gold vertical gradient fill**.

### 5.2 Automated Layout & Timing Safeguards (Never Regress!)
- **Descender-aware underlines:** Measure `actualBoundingBoxDescent` in `bakeText()`, track `maxDesc` per row in `layoutRow()`, and set `ruleY = heroRowOffset + Math.max(22, maxDesc + 16)` so red/gold rules NEVER slice through `g, p, j, y, q`, or commas.
- **Transition caption clearance:** In `type.js init()`, automatically clamp every beat's `exitStart` so its `0.11 s` exit finishes **BEFORE** any upcoming inter-set transition (`rotwhip`: 7 f lead; `smoke`/`portal`/`vwhip`/`blurpull`/`darkzoom`/`lightmatch`/`boxcollapse`: 5 f lead).
- **Upright text lock:** Never apply camera `activeRot` rotation to Step 9 captions in `compose.js`.
- **Centered graphic cards:** Center hero cards (e.g., maps) vertically at `y = 975` (`625–1325`, well above the bottom Shorts UI overlay), with captions tightly paired cleanly above (`y = 470`).
- **True SenseVoice alignment:** Run `build_timeline.py` with local `sherpa-onnx` SenseVoice on every isolated `audio/vo/pNN.wav` clip; never guess word timestamps by character count.
- **Narrative Bookend Ending:** Always end with a spoken thematic closing sentence on a clean iconic bookend visual (plain `BG1` + close-up hero) BEFORE collapsing (`b25b boxcollapse`) into the dry tactile CTA (`s26_end`).

---

## 6. Audio, Voice & Music Pipeline (`audio/vo_build.py`, `audio/sound.py`)

1. **Voiceover (`-15.3 LUFS`):** FameSpeak voice `tZssYepgGaQmegsMEXjK`, cached per sentence in `audio/vo/cache/`, concatenated with deliberate documentary pauses into `audio/vo.wav` + `audio/vo_timing.json`.
2. **Main BGM (`-22.6 LUFS` stereo post-duck):**
   - Download user-chosen track with `yt-dlp --no-playlist -x --audio-format wav` → resample to `48 kHz` stereo WAV in `audio/bgm/`.
   - Listen to the full track and profile its 1-second RMS envelope to align musical builds/valleys with story beats and find a natural quiet breath for the `boxcollapse` stop.
   - Chain in `audio/sound.py`: `hp(35 Hz, order 2)` → `notch_voice(-2.5 dB)` → optional slow smooth musical level contour (taming wide `>14 dB` orchestral swings so quiet intros/outros stay audible on phone speakers while climaxes don't fight VO) → calibrate to `-21.0 LUFS` pre-duck → `-3.0 dB` smooth VO sidechain ducking → natural `0.7–0.8 s` fade release into dry CTA.
3. **SFX (`-24.5 LUFS`):**
   - 100% recorded CC0 Openverse + `earshot` CC0 library (`audio/sfx/`, credits logged in `assets/SOURCES.md`).
   - 3 house whooshes pre-lapped (`B-8f` swell, `B-1f` crack); one identical dry unpitched hollow wood/UI tick for tags; voice-notched crowd/courtroom beds; low-passed dark bronze bells (`1050–1350 Hz`); subtle stone-hall IR reverb ONLY on opted-in impacts (`verb > 0`).
4. **Master Limiter & Ear Check:**
   - Guard motlab's `0.8 * (vo + mus_st + sfx)` sum smoothly below `-1.00 dBFS` (full mix target **`-13.8 LUFS`**).
   - Output `qa/fullmix_preview.wav` and **listen end-to-end** to verify balance, ducking, SFX punch, and musical release!

---

## 7. Reusable Google Flow Prompt Templates (Nano Banana 2.1, 9:16, x1, Free 2K)

### Master Style Prefix (Caravaggio Dark History)
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.
```

### Master Negative Tail (Append to Every Prompt)
```text
No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

### 7.1 Clean Stair-Free Flat-Floor Interior Plate (For Foreground Rigs)
```text
Tenebrist oil painting on aged panel in the spirit of dark Byzantine-medieval art, single candle or torch as the only light source, deep crypt-black shadows (#16120F), tarnished gold light (#B08A3E), bone-ivory highlights (#ECE4D4), earthy muted palette, visible brushwork, fine craquelure, hints of gold leaf, [CENTURY & LOCATION]. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.

Empty nocturnal interior of [HISTORICAL ROOM/HALL], strict symmetrical eye-level one-point perspective. Wide, completely flat and level dark stone/flagstone floor stretching unobstructed across the lower half all the way into the shadowed background. Architectural columns and two symmetrical warm flickering iron wall sconces framing only the far left and right edges, deep atmospheric shadow in the center ready for compositing foreground figures. Completely empty floor and center space: strictly no stairs, no steps, no raised platform or dais, no throne, no altar, no tables, no benches, no furniture, no people, no statues.
```

### 7.2 Isolated Foreground Prop / Cut-Out / Destructible Building (`#808080` Keying)
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

[SUBJECT DESCRIPTION — keep entire silhouette uncropped with clear margin on all four sides]. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

### 7.3 Pure Sky Plate (Behind Separate Destructible / Parallax Architecture)
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, cold pale moonlight breaking through dark brooding storm clouds, deep crypt-black shadows, slate indigo sky, faint tarnished amber horizon glow, visible brushwork and fine canvas craquelure.

Wide nocturnal storm sky over [HISTORICAL LOCATION], turbulent dark clouds parting to reveal a faint cold silver moon halo, deep midnight-slate upper sky fading into misty atmospheric haze and a very low distant empty horizon along the bottom 15% of the frame. Pure empty sky and low haze only: strictly no buildings, no towers, no skyline, no trees, no people, no foreground objects. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

---

## 8. Technical Environment & QA Commands

- **Python environments on this Mac:**
  - Audio (`scipy`, `numpy`, `sound.py`): system `python3`
  - Vision / Forced Alignment (`PIL`, `cv2`, `sherpa-onnx`, `build_timeline.py`, keying/slicing): `/Users/jhunlytapaya/rea-video/.venv/bin/python`
- **Fast headless Chrome QA capture (`scale=1`, 1080×1920, zero dependencies):**
  - Open `http://127.0.0.1:4173/p/<slug>/scenes/<master>.html?t=0` (passing `?t=0` pauses rAF and exposes `window.renderAt(frame / 30)` + `window.__LAST_PERF`).
  - Spawn `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome --headless=new --remote-debugging-port=0`, read `DevTools listening on ws://...` from stderr, connect with Node 24's built-in `WebSocket` (`Target.createTarget` + `Target.attachToTarget`), await `window.ready`, step `window.renderAt(f / 30)`, capture JPEG screenshots, and assemble PIL contact sheets.
  - **10-Point Pre-Delivery QA Gate:**
    1. `0` console/page errors; avg frame time `<= 4 ms` at `scale=1`.
    2. All keyed cutouts inspected on dark `#120e0b` (zero grey fringes, clean holes).
    3. Opening zoom-in is one continuous smooth rig (zero size snap).
    4. Zero stairs/ghost figures behind foreground rigs; zero background jumps at `f800`/`f1600`.
    5. Zero lingering or tilted captions across any transition (`rotwhip`, `smoke`, `portal`, etc.).
    6. Zero underline overlaps on descenders (`g, p, j, y, q`, commas) or year numerals.
    7. All context tags centered, sans-serif, clean dark glass (no left gold bar).
    8. Map / embedded labels outlined + shadowed + gradient-filled for instant legibility.
    9. Foreground subjects large enough that captions never block faces; Shorts safe zone respected.
    10. Full `qa/fullmix_preview.wav` listened end-to-end (`-13.8 LUFS`, `-1.00 dBFS`, smooth BGM release into dry CTA).

---

## 9. Shared Reusable Kit Ready to Copy Into Video #2+

All of these battle-tested assets live in `03 Production/01 Cadaver Synod Short/` and can be reused directly across future *Wicked Ages* episodes:
- **Core Motlab Engine (`scenes/lib/`):** `core.js`, `params.js`, `texture.js` (HD 1 px cinema micro-grain + vignette), `camera.js`, `type.js` (OpenMotion + descender-aware underlines + transition clamp + centered sans-serif context tags + lining-numeral chapter cards), `compose.js`, `sets/common.js` (`K.fgProp`, `K.drawRig`, `K.fogAt`, `K.glintSprite`, `K.pinGlint`, `K.lightWash`, `K.lightShaft`, `K.brassOdometer`).
- **Cohesive Dark Surfaces (`assets/surfaces/`):** `bg_dark_umber.jpg` (`BG1`), `bg_dark_church_wood.jpg` (`BG2`).
- **6 Photographic Fog Plates (`assets/fx/`):** `fog_billow.jpg`, `fog_veil.jpg`, `fog_ground.jpg`, `fog_horizon.jpg`, `fog_wisps.jpg`, `fog_soft.jpg`.
- **Reusable Keyed Foreground Props (`assets/cutouts/` & `assets/props/`):** `fg_tallow_candle.png`, `fg_stone_pillar.png`, `fg_quill_inkwell.png`, `fg_incense_censer.png`, `fg_candelabra.png`, `fg_bystanders_reburial.png`, `fg_grass_bank.png`, `fg_weeds_edge.png`, `fg_bank_mud.png`, `fx_rubble.png`, `prop_wax_seal.png`, `prop_iron_bars.png`, `prop_chain_shackle.png`, `prop_loose_parchment.png`.
- **Fonts (`assets/fonts/`):** `Cormorant`, `Cormorant SC`, `Cormorant Garamond`, `Playfair Display` (all local WOFF2, SIL OFL).
- **CC0 SFX Library (`audio/sfx/`):** 50+ curated, voice-safe Openverse + `earshot` CC0 Foley recordings with full `CREDITS.md` attribution.

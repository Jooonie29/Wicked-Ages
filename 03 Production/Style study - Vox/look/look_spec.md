# Look spec: Vox-style references (ref1 Hedy Lamarr, ref2 The Scream, ref3 Nolan's Odyssey)

Measured by Opus 5.5 with OpenCV/numpy on the 720×1280 / 30 fps sources, then checked on frames. The first run produced `look_spec.json` and `crops/`. The resumed run on 2026-11-25 spot-checked them, fixed one wrong value, added the missing measurements and wrote this file.

- **Measured** values come from code. Their numbers are in `look_spec.json`, and checks from the resumed run are under its `resume_2026_11_25` key.
- **[V]** marks a visual judgement made on frames. It is not measured.
- Units: px in the 720×1280 frame, luma 0–255 (BT.709), and OpenCV Lab with a/b centred on 0 (+b = warm/yellow, −b = cool/blue).
- Source caveat: h264 at ~1.2 Mbps. Grain finer than ~1 px and chroma detail are lost, so fine noise and colour fringes read low.
- Scripts: `/private/tmp/opus-look/scripts/` (`measure.py`, `texture2.py`, `vig.py`, `glyphs.py`, `resume_checks*.py`, `resume_shadows.py`, `update_json.py`). `/private/tmp` is scratch, so the scripts are not durable.

---

## 0. What all three share, in one screen

| Property | ref1 Hedy (archival collage) | ref2 Scream (2.5D gallery) | ref3 Odyssey (cinematic stills) |
|---|---|---|---|
| Black / white point (luma) | 3–10 / **205–214** (whites held down, ~#bcbebe) | ~10–18 / **245–255** (full range) | 2–4 / 205–235 |
| Saturation | B&W photos 0.05–0.08; colourised 0.36–0.48 (p90); Technicolor 0.45–0.58 | rooms 0.43–0.53, orange board 0.89 | 0.15–0.39 stills, desk 0.45–0.55 |
| Cast | neutral-cool (photo b −2…−1), Technicolor highlights b +12 | warm tungsten highlights b +16…+43; one teal room | warm highlights b +8…+13, cool mids in blue scenes |
| Halftone | per-photo dots **5.4–6.0 px**, 60/150° (≡30/120) | global screen-locked **4.47 px @ 45°** (6.3 px on axis), RMS 1.9% of mean | per-layer **2.95 px** at ~45°, RMS 6–7.5% (strong) |
| Scan lines | **yes**: horizontal, **5.39 px** period, 12% p-p, multiply, static | no | no |
| Vignette (corner/centre) | none (1.02) | 0.65 corner, 0.53 bottom, falloff from r=0.6 | 0.67 corner, 0.65 bottom, falloff from r=0.3–0.4 |
| Chromatic aberration | on type: R +1.5 px up, B 1.5–2 px down; rainbow fringes on rings | none (≤0.13 px) | none (≤0.09 px) |
| Live grain | none (temporal noise 0.1–1.1 = codec) | none | none |
| Motion cadence of pictures | on 3s (10 fps) + 6 fps jitter layer; gate weave 0.3–1.7 px | on 2s (0–2 s), then smooth 30 fps camera | 12 fps (2-3-2-3) on stills; desk at 24-fps pattern |
| Captions | 1 word per paper card (serif italic), keywords only | keywords/labels only | 1–3-word phrase captions, serif italic, all through |

The same rule holds in all three: **every picture is a still, with print texture applied (halftone or scan lines), and the tones are kept just short of pure white** (ref1 and ref3 clip at ~210–235). That is most of the "expensive editorial" feel.

---

## 1. Colour

### ref1 (Hedy Lamarr): archival collage on grey paper
- **Paper:** `#bcbebe`–`#bfc2c1` (luma 189–207), neutral to very slightly cool (Lab b −2.8…+1.5). The paper itself is the white point; nothing on the paper cards goes brighter.
- **Blacks:** `#0b0d0f` (31.7% of all sampled pixels; the black UI and router shots). The black point is 3–10, so it is never true 0.
- **Overall palette (share-weighted):** `#0b0d0f` 32%, `#bcbfbf` 17%, `#b0aeab` 13%, `#292b2c` 7%, `#565050` 5%, `#211f1d` 5%, `#767272` 5%, `#8c8b88` 2%, warm browns `#51362e` / `#67483b` 3% (Technicolor skin), blue `#4385b1` 1.3% (torpedo sea, chips).
- **B&W photos:** saturation mean 0.05–0.08, neutral cast (b −2…−1, a 0…+1.5). They are not sepia.
- **Colourised WWII footage:** sat p90 0.36–0.48, muted olive and skin tones.
- **Technicolor clips (23.3–25.3 s):** sat 0.45–0.58, highlights a +9…+11 / b +12, shadows teal (`#172d32`).
- **Accents (measured):** chip fill `#1882b9`; text-selection blue `#2283b9`; radio-wave rings `#b6666e` (median, over scan lines) with saturated core ~`#ab516b`; torpedo-sea blue `#387198` with 3 bands (`#24587c`, `#387198`, `#4a86b0`).
- **Grade (from the numbers):** lift +3…+10, gain ~0.82 (whites to ~210), gamma neutral. No warm/cool split on the B&W material.

### ref2 (The Scream): warm tungsten gallery, chiaroscuro
- **Overall palette:** `#1d191a` 22% (dark walls and board), `#dedede` 13% (white wall), `#3c302d` 8%, `#40291f` 7%, `#6d4d41` 5%, `#1e2827` 5% (teal room), `#5b3a2b` 5%, `#b0acaa` 4%, `#64696f` 3%, `#41815a` 3% (green mat), `#926c55` 2%.
- **Brown panelled room (3–9 s, 12–18 s):** wall `#3e281c` / `#5f3c2b` / `#221713`; lit centre `#906d58`, hot spot `#d9c6b7`. Highlights are strongly warm (b +16…+43, a +10…+18); shadows only slightly warm (b +2…+7). This is a **split grade: warm highlights, almost neutral shadows**.
- **Orange grid board (18.3–20.2 s):** `#1b0703` / `#3e1409` / `#5e1f0d` / `#7a2c14` under a soft spotlight, sat 0.89. The text is cream `#fef3de`.
- **White wall (20.2–28.7 s):** `#d9d9d9`–`#e3e4e6`, neutral (b ≈ 0). The paintings carry all the colour.
- **Green cutting mat (28.7–31.8 s):** base `#132926` in shadow, lit `#376244`–`#44845d`; the grid lines are lighter (`#1e3e37` in shadow) with a **20.0 × 21.8 px** cell (re-measured; the earlier 34.7 px value was wrong, see §8).
- **Teal spotlight room (32–34 s):** `#0d1922`, `#2d4049`, `#59737c`, cone highlight `#a4c7cf` (b −1…−7).
- **Dark end board (34–42 s):** `#101411`–`#242726`, near neutral, white type `#ddddda`/`#f2f0f2`.
- **Accents (measured):** title red **`#d7021e`** ("Fear"); underline red `#c90012`; sticker yellow **`#f7e93a`** with red type `#ca0f0c`; magnifier cone and glow `#c42c1f` → `#dd0004` at the core; "WW" stencil `#851e2f`; Munch sky orange/yellow comes from the painting itself (`#f5ea43`, `#f4da83`).
- **Grade:** full range (white 245–255). Warm tungsten key, room vignette, strong contrast (std 57).

### ref3 (Odyssey): desaturated cinematic stills
- **Overall palette:** `#131214` 21%, `#332623` 14%, `#8b614f` 11%, `#5e4137` 9%, `#a9aaac` 8% (paper card), `#645851` 8%, `#3e3633` 8%, `#808e8f` 7% (teal-grey sky), `#bebcb8` 6%, `#582f20` 3%, `#485057` 2%.
- **Theatre corridor (0–3 s):** almost B&W (sat 0.10–0.15), `#373534` / `#17181b` / `#5f5755`.
- **Paper card (3.0–4.4 s):** `#a4a5a7`–`#b8b9bb`, sat 0.01, luma 149–196. It is a grey crumpled paper, not white.
- **Oscar stage (4.4–6.6 s):** warm browns `#352624` / `#5d3f39` / `#8b685a`, highlights b +13.
- **Backlash stage (6.6–8.6 s):** a cold flip to `#151617` / `#2b2b2e` / `#4b4546`, sat 0.22. **Same framing, the colour temperature flips.**
- **Galaxy Theatre (9–13.5 s):** 1960s pastel teal and orange: `#7c9291` sky, `#8f634c` orange dress, `#c1b8ad` cream; sat 0.34–0.39.
- **Odysseus (14–18 s):** dark stone `#101010`–`#494340`, warm skin and leather; then an acid **yellow-green flood on the map table (`#d2e441`-family)**.
- **Library and desk (18–27 s):** `#141013`, `#463125`, wood `#6f4232` / `#90604e`, sat 0.45–0.55.
- **Grade:** blacks crushed to 2–4, whites capped at 205–235, warm highlights b +8…+13, mids mostly neutral. It reads as "film still".

---

## 2. Texture

| Item | ref1 | ref2 | ref3 |
|---|---|---|---|
| **Halftone** | Round dark dots, **5.39 px** pitch @ 60°/150° (same lattice as the 30/120 in the json; the FFT angle conventions differ). Only on photos and footage, not on plain paper or type. **Moves with each photo** (phase follows the content). | Square dot lattice, **4.47 px diagonal @ 44/136°** (6.3 px on the axes), RMS 1.9% of the mean, on almost every shot including the dark end board. **Screen-locked**: its phase drifts ≤13° while the picture moves 150–580 px, so it is a global adjustment layer. | **2.95 px @ ~45°** (55/145° in this run's FFT), RMS 6–7.5%, so very visible. On every shot, the paper card included. **Moves with the layers**: phase shifts 60–150° per 7–12 px of motion, so it is baked into each still or applied per layer. |
| **Scan lines** | Horizontal, **period 5.39 px** (237.7 lines per frame), luma peak-to-peak 22–25 (≈12% of paper), per channel R 8–10 / G 12–15 / B 10–12 with a 20–40° phase offset between channels (a faint rainbow stripe). Multiply (≈0 on black). **Static** (temporal corr 1.0). | — | — |
| **Paper** | Smooth grey paper `#bcbebe` with faint fibre and blueprint ghosts (the patent drawing at 3.5–5 s and 10–12 s at ~15–25% opacity) [V]. hp-std 7.7 (scan lines included). | White plaster wall with horizontal board lines ~8 px apart (`crops/tex_r2_white_wall*`) [V]; brown flock/linen wall; orange board with a **26 px** grid; green mat with a **20 × 21.8 px** grid. | Crumpled grey paper (hp-std 5.2), large soft folds [V]. |
| **Grain** | none live; texture changes only when the frame updates (stop-motion steps). | none live (temporal 0.1–0.3 on held frames). Dust specks on the dark board [V]. | none live; the paper card re-positions at 12 fps (temporal std ~5 at each step, ~0.1 between steps), which makes it "boil". |
| **Light / glow** | Rainbow-fringed thin rings on black (UI radar). | Picture-light cones from above (soft, warm). **Glowing white square portal** at 33.8 s with a bloom halo ~40–60 px [V]. Teal cone spotlights with bokeh dots. | Sparkle star glints on the Oscar and the theatre [V]. |
| **Light leaks / edge burn** | none | none (the vignette does the edge darkening) | none |
| **Blur / DOF** | Router background slightly soft [V]. | 0–2.5 s: room behind Munch soft [V]; "THE SCREAM" type enters with motion blur. | **Focus-blur match cut** at 19.9–20.1 s: equivalent Gaussian σ ramps 2 → 5 → **6.5** → 4.5 → 1.5 px over 8 frames. **Blurred foreground silhouettes** (passers-by 0–3 s, clapping or angry hands 4.4–8.6 s): σ ≥ 3 px measured (lower bound), they look like 8–12 px [V]. |
| **Chromatic aberration** | On type: R leads ~1.5 px up, B trails 1.5–2 px down (vertical split; `crops/tex_r1_text_rgb_split_zoom4x.png`). Not radial lens CA. | none | none |

---

## 3. Cut-outs and layering

| Item | Measured / observed |
|---|---|
| **ref2 framed paintings on the white wall** | Shadow only **below and right**, so the light comes from the upper left. Darkening at the edge is ~50% of the wall luma, half-width 10–13 px, tail to ~30 px. **Rebuild:** a black drop shadow in multiply, opacity 55–60%, distance 6–8 px at 135° (down-right), blur 22–26 px. Thin wood frames, ~6–8 px [V]. |
| **ref2 painting in the brown room** | Shadow mostly **below** (picture light above): 51% at the edge, half-width 17 px; 12% on the right. **Rebuild:** distance 10–12 px straight down, blur ~30 px, opacity 60%, plus a light-cone gradient from the brass lamp. Gilt frame ~12 px [V]. |
| **ref1 gold frame on paper** | **No drop shadow** (flat print collage); hard edges. |
| **ref1 people cut-outs** (Hedy on the red carpet, crowd, tower, torpedo, bin) | Hard cut-out edges, no border or shadow; the B&W photos sit directly on the paper [V]. Some are halftoned and some are clean. |
| **ref2 torn sticker "EDVARD MUNCH"** | 269 × 82 px (37.2% × 6.4% of the frame). Torn edge jitter std **0.77 px**, max 2 px, perimeter/hull 1.13, so the tear is low-amplitude. A 1–2 px pale fibre edge shows on the torn sides [V]. **No drop shadow.** |
| **ref1 torn white strip** behind "jamming torpedoes" | `#bbbec0` (paper tone), 344 × 68 px (5.3% height). The edges are feathered and fibrous, not a hard cut [V]. Scan lines run across it. |
| **ref2 magnifier pill** (26.5–28.7 s) | A white-bordered rounded pill (~4–6 px border) holding a macro crop of the pencil inscription, **red glow** `#dd0004` around it, and a translucent red projection cone (`#c42c1f`, ~35–50% opacity) back to the source spot on the painting [V for the geometry]. |
| **ref2 cut-out Munch on the sepia sky** (4–6 s) | Clean cut-out over a sepia landscape (`#5f3c29`), flag, mountains and red house added as separate pop-in layers [V]. |
| **ref3 foreground silhouettes** | A separate blurred layer (σ ≥ 3 px, looks 8–12) in front of a sharp still, sliding laterally (parallax) [V]. |
| **Layer order (all)** | background plate (room, paper or board) → texture (halftone or scan lines; global in ref2) → cut-out stills with shadow → graphics (stickers, chips, rings) → type → global vignette (ref2, ref3). In ref1 the scan lines sit above everything, type included (they cross "jamming torpedoes"). |

---

## 4. Typography

Font candidates are judgements [V]; free/Google substitutes come first. Sizes: **ink height** = cap or ascender-to-descender bounding box of the measured word; **x-band** = lowercase body height. Percentages are of the 1280 px frame height.

| ID | Where | Text sample | Font feel → free substitute | Size | Colour | Effects | Position (centre x/y %) | Align, case |
|---|---|---|---|---|---|---|---|---|
| T1 serif italic on paper | ref1 breather cards 8.5–10 s, 19–21 s | "wasn't", "Foundation" | condensed high-contrast editorial italic → **Instrument Serif Italic** | ink 3.7% (≈47 px), x-band 2.3% (≈30 px) | **dark plum ink `#2c1a34`–`#331833`** (not black) | scan lines over it, slight RGB split | 50 / 50 | centre, sentence case, tracking 0 |
| T1b annotation | ref1 1.0–1.6 s | "her beauty" + hand-drawn arrow | same | ink 7.0% incl. descender, x-band 2.7% | `#3e3442` | the arrow is a dark freehand stroke ~4 px | 25 / 30 (next to the head) | left |
| T1c spread words | ref1 2.0–3.5 s | "almost   no one   realize" | same | x-band 1.4% (small) | `#646066` | words spread across 60% width | 58 / 36 | spaced |
| T1d two-line | ref1 11 s, 26–27 s | "designed a / Communication System", "history remembers / her for her brain." | same | 2 lines = 7.0–9.1% | `#3c253e`, `#43273d` | small word above big word (size hierarchy 1:2) | 50 / 26 or under the frame at 68 | centre |
| T1e on footage | ref1 6.8 s | "During WW2" | same, light | ink 7.0%, x-band 3.4% | `#b9bdb2` | none | 50 / 49 | centre |
| T1f white on black | ref1 27.8 s | "Editors" | same | ink 7.4% | `#aec3ac` (greenish white) | small shadow (6, 6) | 46 / 50 | centre |
| T2 bold sans caps | ref1 0.5 s, 5–5.7 s | "EVERYONE", "BEHIND YOUR WI-FI." | neo-grotesk bold → **Inter Bold** | cap height 3.2–3.6% (≈41–46 px) | `#a7aea8`–`#b5bdb7` (grey, not white) | drop shadow dy +4…+6, strong RGB split | 45–50 / 38–50 | centre, CAPS, typed on |
| T3 year roll | ref1 17–17.6 s | "1940 → 1950 / 1955 → 1990" | serif italic numerals | 7.7% stack | `#5a4b59` | odometer roll, blur on the roll | 50 / 50 | centre |
| T4 title "Fear" | ref2 0.5–2.5 s | "Fear" | heavy high-contrast serif italic → **Playfair Display Black Italic** | ink **8.3%** (≈106 px) | **`#d7021e`** | none | 55 / 14 | stacked title |
| T4b title small | ref2 0.5–2.5 s | "What if", "could be turned into a", "Painting?" | "What if": light serif italic; middle: plain sans → Inter Regular; "Painting?": bold serif italic | small lines 2.4–3.0%, "Painting?" ~5.9% | white `#f2f0f0` | typed on word by word | 45–55 / 7–22 (top third) | centre, sentence case |
| T5 year | ref2 3–6 s | "1892" | heavy grotesk numerals → **Archivo Black** | ink **9.9%** (≈127 px) | cream **`#f9e8cf`** | red underline bar `#c90012`, 288 × 20 px (1.6%) under it; the numbers type on | 46 / 33 | centre |
| T6 sticker caps | ref2 5–6.5 s | "EDVARD MUNCH" | wide heavy caps → **Archivo Black** (wdth 112–125) | cap ≈2.0% inside an 82 px sticker | `#ca0f0c` on `#f7e93a` | torn yellow paper | 64 / 50 (on the chest) | CAPS |
| T7 heavy extended caps | ref2 6.5–9.5 s, 37–40 s | "THE SCREAM", "EDITORS" | extra-heavy extended → **Archivo Expanded Black** / **Dela Gothic One** | 6.9% (2 lines), 9.4–12.7% | `#e0cabc`, `#f2f0f2` | motion blur on entry, tilted −10…−15°, shadow (2–4, 6) | 45–50 / 47–69 | CAPS |
| T8 label sans | ref2 8–9.4 s, 15–18 s | "Oil", "Pastel", "Paper"; "Fear", "Isolation", "Anxiety" | bold neo-grotesk → **Inter SemiBold** | x-band 1.9–2.5%, ink 2.9–3.7% | `#fef2ec`, `#f7f2f7` | none | around the painting, 63–75 / 37 | left, sentence case |
| T9 serif italic word | ref2 18.8–20.2 s, 22.7–25 s | "a", "fact", "Pastel", "Paint" | serif italic → **Playfair Display Italic** | x-band 2.6–3.4%, ink 2.6–4.1% | cream `#fef3de` on orange; ink `#272729` on white | none | 50 / 42, or left 19 / 46 | one word |
| T10 typed sentence | ref2 29.5–31 s | "Could only have been painted by a Madman" | small sans → **Inter Medium** | x-band 1.7% | `#cadfcf` (mat-tinted white) | typed word by word with a white block cursor | 52 / 19 | left, one line, 87% width |
| T11 scattered words | ref2 34.5–36.5 s | "it / symbol / a / became / of / fear / itself" | bold sans → **Inter SemiBold** | x-band ~1.5–2% each | `#ddddda` | scattered over 62% × 45% of the frame, appear one by one | 43 / 43 | free |
| T12 phrase caption | ref3 0–3 s, 4.5–21 s | "broke records", "sparked", "dialogue" | book-weight transitional serif italic → **Instrument Serif Italic** (or **Cormorant Garamond Medium Italic** for the brand) | ink 6.6–7.3% incl. descenders, x-band **2.3–2.9%** (≈30–37 px) | `#e0e6e8`–`#eedbd1` (warm off-white, picks up the scene) | soft dark shadow, about (±6, 2), low opacity | moves around the subject: x 24–82%, y 37–73% | centre, lowercase except names |
| T12b boxed caption | ref3 0–3 s | "Before you", "Christopher Nolans" | same | box height **7.4%** (95 px), x-band ~3% | white `#f2eff0` in a black box `#060506` | box width fits the text + ~12 px padding; snaps per phrase | 41–55 / 49 | centre |
| T13 paper-card caption | ref3 3.0–4.4 s | "heres what you / need to know" | serif italic | ink 4.0%, x-band 2.3% | **`#030103`** (black) | none | 50 / 50 | centre |
| T14 big roman | ref3 13.4 s | "story." | high-contrast Didone roman → **DM Serif Display** / Playfair Display | ink **17%**, x-band 11% | `#dadbdb` | slight gradient [V], overlaps the marquee | 48 / 27 | lowercase |
| T15 CTA | ref3 21.3–26 s | "If you want / the project", "visit / earnedits" | bold serif italic → **Playfair Display Bold Italic** / **Cormorant Bold Italic** | 2 lines = 10.9–13.1% | `#fdf2ee` / `#fbf2ed` | none; bleeds off the left edge (left 2.1%) | 24–50 / 49 | 2 lines, tight leading (~0.85) |
| T16 bubble | ref3 10–13 s | "i hate it", "shit......", "disappointed" | bold sans → **Inter Bold** | pill 89 px tall (7%), text x-band ~1.8% | `#2e2016` on `#ddd4c3`–`#e7dbcd` pill | radius = height/2; pop with overshoot | over heads | lowercase |

**Captions and the voice.** The breakdowns hold line timings, not word timings, so these are read from frames (±0.1 s):
- **ref3:** phrase captions of 1–3 words change every 0.3–1.0 s at phrase onsets. Each phrase is replaced, not accumulated, and there is no karaoke highlight.
- **ref1:** paper breather cards hold 1 word each, on the stressed word ("wasn't / Just / Making / Films").
- **ref2:** only keywords appear (title, year, name, labels, the single words "a" / "fact"), apart from one typed sentence.

**Tracking:** all type is set at default (0) tracking. The ref1 caps look slightly loose (+20) [V].

---

## 5. Graphics vocabulary

| Graphic | Ref | Spec |
|---|---|---|
| Hand-drawn arrow | 1 | Dark freehand curved arrow, ~4 px stroke, from the word to the subject's head; draws on [V]. |
| Text-selection highlight + caret | 1 (3.5–5 s) | Light-blue selection box behind "TECHNOLOGY" (`#2283b9` caret and handles, lighter box ~40% opacity), iOS-style drag handles (circles ~10 px) at both ends; the text is typed with a caret. |
| UI chips (Wi-Fi / Bluetooth / GPS) | 1 (21–23 s) | Fill `#1882b9`, **278–288 × 72–81 px** (38.6–40% w, 5.6–6.3% h); a bevel with a lighter rim `#a1afd1`–`#c5d3f5` on the bottom and right and a dark outer line `#000d41`; white sans text; stacked with a 108 px y-step and an x offset of +18 then +96; each pops on. |
| Radar rings | 1 (21–23 s) | Concentric thin rings on black, ring luma ~20–28 over a background of 6–8, 1–2 px strokes, rainbow fringe (CA), ~5 rings, spacing ~25 px. |
| Radio-wave arcs | 1 (10–12 s, 15 s) | Red-pink arcs `#b6666e` (`#ab516b` core), left and right of the tower top, 5–6 arcs per side, thick (~8–10 px) [V], fading outward; they pulse on 3s. |
| Sonar rings | 1 (14–15 s) | White thin concentric circles on the blue sea, ~2 px, large radii (off-frame centre). |
| Red underline bar | 2 | `#c90012`, 288 × 20 px, under "1892", wipes on left to right. |
| Torn-paper label | 2 | Yellow `#f7e93a`, red heavy caps, torn top and bottom edges (jitter 0.8 px std, a few 2 px bites), 37% of frame width. |
| "WW" grunge stamp | 2 (10.5–12.2 s) | Red `#851e2f` distressed condensed stencil, multiply over the B&W bombing photo. |
| Magnifier loupe pill | 2 | See §3: a white-bordered pill with a macro crop, red glow and a red cone back to the source. |
| Spotlight cones | 2 | Warm picture-light cone (brass lamp, from above); teal stage cones with lens bokeh dots (32–34 s). |
| Glowing portal square | 2 (33.8 s) | A white square with a strong bloom expands to fill the frame (transition). |
| Search pill | 1, 2 | Frosted dark-glass pill, ~470 × 90 px, white 1.5 px border, light-grey sans URL typed with a caret, white circle with a magnifier icon on the right. |
| Yellow scribble loop | 3 (15 s) | `#d2e441` freehand loop, stroke ~3.8 px, circling Odysseus and the word "Odysseus." (bbox 194–692 × 434–970); draws on. |
| Sparkle glints | 3 | 4-point star flares on the Oscar and the faces, ~20–30 px [V]. |
| AE file icons | 1, 2 | The template's product icon; **not used by Wicked Ages**. |

---

## 6. Frame structure

- **Canvas:** 720×1280, 9:16, no letterbox. The subject fills it.
- **Safe margins (measured from type):**
  - Most type keeps ≥ 5.4% from the sides (39 px) and stays between y 7% and 73%.
  - Nothing important sits in the bottom 25% (y > 960) except the subject's body. This leaves room for the platform UI.
  - Exceptions are deliberate bleeds: the ref3 CTA starts at 2.1% from the left and runs off the edge, and the sideways-cropped wall paintings in ref2.
- **Breather cards (ref1, ref3 paper):** a single word or phrase at exact centre (50/50), with nothing else but texture.
- **Subject placement:** centred or slightly lower-centre for people (ref2 Munch, ref3 Nolan / Odysseus). Captions float in the negative space beside or below the head (ref3: x 24–82%, y 37–73%), often one third from the subject's face.
- **Titles:** in the top third (ref2 "What if Fear…" y 7–22%; ref3 "story." y 27%).
- **Grid layouts:** a 2×2 grid of paintings on the white wall (ref2, gutters ~55 px [V]); chips stagger diagonally (ref1).
- **Rule of change:** something new enters or moves every 0.3–1.0 s. ref1's step cadence is 2–3 frames.

---

## 7. Rebuild recipes without AI video

All shots are still layers animated in code (motlab or any compositor). Values are typed so they can go straight into a scene file. "Comp" means the 720×1280 composition. Each recipe lists the layers bottom to top.

### R1: Archival collage on paper (ref1 family)
1. **Background:** solid `#bdbfbf`, plus an optional blueprint/document ghost (a scan, multiply, 15–25% opacity, slightly blurred σ 0.8).
2. **Cut-outs:** B&W photo cut-outs, hard edges, no shadow.
   - Grade them: desaturate to sat ≤ 0.08, levels in 0–255 → out 6–200 (blacks lift to ~6, whites cap at ~200 so they sit under the paper), and a cool tint of b −2.
   - Colour clips: saturation × 0.6, out-white 214.
3. **Per-photo halftone:** a round-dot screen, pitch 5.4 px, angle 60° (a second at 150° for a square lattice), multiply on the photo only, strength ~12–15% (dot luma −20 at the darkest).
4. **Graphics:** arrows, rings, chips (§5 values), drawn as vectors.
5. **Type:** T1 serif italic in `#2c1a34`, or T2 caps in `#b0b7b1`.
   - RGB split on the type: R +1.5 px up, B +1.5–2 px down, screen-combined.
6. **Global scan lines** (adjustment, top of the stack):
   - multiply `1 − 0.12·(0.5 + 0.5·sin(2π·y/5.39 + φc))` per channel, with amplitudes R 0.09 / G 0.12 / B 0.10 and phases φ R 0° / G 30° / B 60°;
   - static (never animate).
7. **Global grade:** output black 3–6, output white 210 (paper `#bcbebe`); no vignette.
8. **Cadence:** pose and position updates on 3s (10 fps) for the "printed" feel, plus a jitter layer on 5s (6 fps) moving the whole comp ±0.3–1.7 px (gate weave).

### R2: Moody 2.5D room / gallery (ref2 family; the main Wicked Ages look)
1. **Room plate (AI still):** a panelled room or wall in deep browns (`#221713` / `#3e281c` / `#5f3c2b`), shot straight on, with an empty centre where the art will go. Render it at 1.25–1.5× comp size for the camera moves.
2. **Picture light:** a radial gradient cone from the lamp position, additive.
   - Warm `#f4da83` at the core → `#906d58` → transparent.
   - Elliptical, ~1.6:1 tall, radius ~45% of the frame width.
   - Lamp hot spot luma ~245.
3. **Painting or portrait layer** (scan or AI still) in a gilt-frame layer, 12 px border.
   - Shadow below: black, multiply 60%, offset (0, +11), blur 30 px.
4. **Camera:** a 2.5D push or slide, the plate and painting on separate z-depths (parallax ratio ~1:1.3). Smooth 30 fps; ease in/out.
   - Optional smoke-wipe reveal: a smoke texture with a luma matte, 0.5–0.8 s.
5. **Type:** T4/T5/T7/T8 (§4). Red accents `#d7021e` / `#c90012` only on keywords.
6. **Global halftone (screen-locked adjustment):** square dot lattice, 4.47 px at 45° (6.3 px on axis), overlay/multiply at RMS ~2% of the mean (≈ ±3–5 luma on midtones). It is always on and does **not** move with the camera.
7. **Global vignette:** elliptical, starting at r = 0.6, corner ×0.65, bottom ×0.53, top ×0.80, sides ×0.77 (multiply).
8. **Grade:** split warm, with highlights b +16…+40 (a +10…+18) and shadows b +3…+7. Full range up to 250. Contrast std ~55.
9. **Variants:**
   - **White-wall gallery:** wall `#dedede`, frames shadowed (6–8 px at 135°, blur 24, opacity 55–60%), neutral grade, horizontal board lines every ~8 px at 6% contrast.
   - **Teal spotlight room:** `#0d1922` → `#59737c`, cone highlight `#a4c7cf`, bokeh dots 20–40 px with additive glow.
   - **Dark board end card:** `#101411`–`#242726` with dust specks and the halftone.

### R3: Cinematic still with italic serif captions (ref3 family)
1. **Plate (AI still):** a cinematic photo, desaturated (sat 0.15–0.39).
   - Blacks crushed to 2–4, whites capped at 205–235, warm highlights b +8…+13.
   - 1.3× comp size for pans.
2. **Per-plate halftone baked in:** 2.95 px at 45°, strong (RMS 6–7.5%). Apply it to the still **before** transforms so it moves and scales with the layer.
3. **Foreground parallax layer:** a separate silhouette or hands still, Gaussian blur 8–12 px (σ), sliding 1.5–2× faster than the plate.
4. **Animation:** stills step at 12 fps (holds 2-3-2-3 frames) during the move, with smooth camera eases. Mood flip = the same framing with a swapped grade (warm `#8b685a` highlights → cold `#4b4546`) on a hard cut.
5. **Captions T12:** Instrument Serif Italic, x-band 2.3–2.9% (≈34 px font size for 30–37 px x-height; tune on render), `#ece8e4`, shadow black 35%, offset 2–6 px, blur 6 px.
   - 1–3 words, swapped per phrase, placed in the negative space next to the head.
   - Opening variant T12b: a black box `#060506`, 95 px tall, padding ~12 px.
6. **Global vignette:** corner ×0.67, bottom ×0.65, falloff from r = 0.3–0.4 (stronger and earlier than ref2).
7. **Focus-blur match cut:** a Gaussian σ ramp 0 → 6.5 → 0 px over 8 frames (0.27 s), with the swap at the peak.

### R4: Desk mockup (ref3 21–27 s, and the ref1/2 CTA ideas)
1. **Plate (AI still or photo):** a top-down warm wood desk (`#562d1f` / `#6f4232` / `#90604e`), with props (headphones, glasses, paper clips, pencils) as **separate cut-out layers** so they can slide in.
2. **Tablet:** a vector or photo of a black tablet; the screen shows the page as a flat graphic, with a slight perspective (≤5°) and a soft shadow (blur 30 px, 50%, offset down 10 px).
3. **Cadence:** a 24-fps-like hold pattern (1-1-1-2).
4. **CTA type T15** at the left, bleeding off the edge; halftone 2.95 px kept on.
5. **Wicked Ages:** swap the tablet for an old ledger, a case file or a newspaper on a dark oak desk with a candle; keep the composition.

### R5: Graph-paper / cutting-mat chapter backgrounds (ref2 18–20 s, 28.7–31.8 s)
1. **Board, all code-made:**
   - **Orange grid:** base `#5e1f0d`, lines `#7a2c14` 1 px, 26 px cells.
   - **Green mat:** base `#376244` (lit) / `#132926` (shadow), minor lines 1 px lighter by +12 luma, 20 × 21.8 px cells; a major line every 5 cells at 2 px [V].
2. **Spotlight:** a radial ellipse (warm or neutral) over the board, multiply the outside to 30–40% luma.
3. **Halftone:** the global ref2 screen (4.47 px at 45°).
4. **Content:** a single serif-italic word T9 centred, or the painting laid flat on the mat with a hand cut-out entering (stop-motion feel, 12 fps).
5. **Transition in:** a rotational match cut (the previous plate rotates 90° while the mat rotates in) or a whip pan.

---

## 8. Corrections to the earlier json and remaining uncertainties

**Fixed in this run**
- `graphic_elements.r2_green_mat_period_px_x` was **34.7 px from a patch that hit the painting**. It was re-measured on f945 (bottom left) as **20.0 × 21.8 px**, base `#132926`. The `crops/tex_r2_green_mat*.png` crops were replaced.
- The halftone angles for ref1 and ref3 differ by 90° between runs because of the FFT angle convention. The lattice is the same; the pitch is confirmed (ref1 5.39, ref2 4.47 diag, ref3 2.95).

**Added in this run**
- Screen-lock test (ref2 global, ref1/ref3 per layer).
- Grain check (no live grain).
- Drop-shadow profiles.
- Torn-sticker edge statistics.
- Torn strip.
- Focus-blur σ.
- Accent colours.
- Overall palettes.
- Font judgements.
- Caption sync.

**Still uncertain**
1. **Font identities are visual guesses.** The substitutes are chosen for feel. Real matches need a font-ID pass on clean crops.
2. **Caption-to-voice sync** is ±0.1 s from frames. The breakdowns have no word timestamps.
3. **Codec limits:** grain below 1 px and chroma fringes could be stronger in the master; ref1's CA may be partly codec ringing.
4. **Blur on the ref3 foreground silhouettes:** only a lower bound (σ ≥ 3 px) was measured; the 8–12 px figure is visual.
5. **Shadow values** come from one frame per case (f645, f400) and assume a flat wall.
6. **Vignette in ref2** is partly content (lit walls), so the numbers are upper bounds on a real vignette.
7. **The ref3 halftone** moving with the layers could also be a global screen inside each pre-comp; both rebuild the same.
8. The **glow, sparkle, arrow and bubble geometry** are visual estimates.
9. Neon's claims about specific transitions (portal, rotational match cut) agree with the frames but were not timed to the frame here. That belongs to the motion study.

---

## 9. Assets needed and how to prepare them

**AI stills.** These are the only AI use: still images only, made at ≥1.5× the comp size and graded in code afterwards.

| Asset | For | Prep |
|---|---|---|
| Period room / gallery wall plates (panelled brown, stone crypt, white plaster) | R2 | Empty centre, straight-on, ~1080×1920 or larger; separate the lamp into its own layer if possible; grade in code. |
| Portrait / scene stills of the historical subject | R2, R3 | Generate on plain backgrounds for clean cut-outs → matte (rembg or manual) → PNG with alpha. |
| Cinematic scene plates (stage, street, court) | R3 | 1.3× size; also generate a "cold" version with the same composition for mood flips, or flip the grade in code. |
| Foreground silhouettes / hands / crowd | R3 | Black-ish silhouettes on transparent backgrounds; blurred in code. |
| Props for desk and collage (ledger, quill, wax seal, candle, newspapers) | R4, R1 | Top-down, isolated, alpha. |
| Painting / engraving reproductions | R1, R2 | Prefer **real public-domain scans** (museum open access) over AI; only frame them. |

**Code-made textures.** No AI; generate them procedurally (motlab-assets or numpy) and keep them in the kit.

| Texture | Values |
|---|---|
| Scan-line overlay | Period 5.39 px, per-channel amplitude R 9 / G 13 / B 11 luma, phase offsets 30°, multiply, static, 720×1280. |
| Halftone screens (×3) | ref1 round dots 5.4 px at 60/150° (per layer); ref2 4.47 px diagonal at 45° (global); ref3 2.95 px at 45° (per layer); output as tileable luma maps. |
| Paper | Grey `#bdbfbf` (ref1) or crumpled `#a4a5a7`–`#b8b9bb` (ref3); fibre noise σ 1–2 px at 3–5% plus a low-frequency fold map (Perlin, 200–400 px) at 6–10%. |
| Grid boards | Orange (26 px), green mat (20 × 21.8 px, major every 5), procedural lines. |
| Torn edges | A displacement noise along the edge: amplitude 0.8 px std, plus 2–4 bites of 2 px per 100 px, and a 1–2 px pale fibre rim. |
| Vignettes | ref2 and ref3 ellipses (§7). |
| Light cones / spotlights / bokeh / portal glow | Radial gradients plus a Gaussian bloom. |
| UI chips, rings, arrows, underline bars, search pill, magnifier pill | Vectors (SVG) with the §5 values. |
| Smoke wipe | A procedural fluid noise (fbm, advected) rendered as a luma matte, or a real stock smoke still sequence (not AI video). |

**Fonts (free):** Instrument Serif (Italic), Playfair Display (Italic, Bold Italic, Black Italic), DM Serif Display, Cormorant Garamond (Medium Italic, Bold) for the Wicked Ages brand, Inter (Regular to Black), Archivo / Archivo Expanded Black, Dela Gothic One.

**Wicked Ages mapping (suggested).** Keep the measured structure and swap the colours:

| Reference colour | Wicked Ages colour |
|---|---|
| ref1 paper `#bdbfbf` | bone `#ECE4D4` darkened to ~`#cfc6b4`, keeping the "never pure white" rule |
| ref2 brown room | crypt black `#16120F` with tarnished-gold light `#B08A3E` |
| Red accents `#d7021e` | dried-blood `#7A1C1A` for macabre beats only |
| T12 caption font | Cormorant Garamond Medium Italic in bone |

Everything else (halftone pitches, shadows, vignettes, cadence) stays as measured.

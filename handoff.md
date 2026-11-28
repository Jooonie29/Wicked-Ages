# >>> RESUME HERE — 2026-11-28: Short #3 "The 1626 Explosion That Flattened Beijing" — COMPLETE & LIVE IN MOTLAB VIEWER

**Status:** **COMPLETE** (all 8 phases finished & visually + aurally QA-verified by Gemini 4 Neon).  
**Live viewer URL:** `http://127.0.0.1:4173/p/03-beijing-explosion-short/` (`motlab edit "03 Production/03 Beijing Explosion Short"` — ready for user playback review & export; `motlab render`/`motlab video` NOT run).  
**Specs:** 66.80 s, 2004 frames, 1080×1920 @ 30 fps, 23 shots across 18 sets, 36 captions, 31 Flow 2K stills + 4 articulated 12-fps Ming rigs (`scholar`, `emperor`, `armory_worker`, `palace_guard`) + 7-piece jagged-fracture destructible Wanggongchang Armory + 3 sliced unburned Ming garments.

**Folder:** `03 Production/03 Beijing Explosion Short/`.
- **Standing rules upheld:** AI for still images only (zero AI video); never ran `motlab render` or `motlab video`; never printed `~/.config/famespeak/key` or touched unrelated files in `~/Downloads`; zero European props recycled into Ming Beijing; zero per-frame `ctx.filter`; **0.18 ms/frame avg** (`P50 0.10 ms`, `P95 0.30 ms`, `worst 2.9 ms` at 1080×1920, `0` console/page errors); full 10-point QA gate passed (`qa/stills_v2/`, `qa/v2_fixes_qa.jpg`, `qa/fullmix_preview.mp3`).
- **Audio (`audio/vo.wav`, `audio/music.wav`, `audio/sfx.wav`):** VO `-15.3 LUFS` (voice `tZssYepgGaQmegsMEXjK`, SenseVoice forced-aligned, 976 total credits incl. `p03`/`p17` auditions, `0` credits on pause tighten); BGM *Oak Hill* (`-22.6 LUFS` stereo post-duck, `-3.2 dB` VO sidechain, clean `0.80 s` release inside its `61.0–61.95 s` hushed piano breath into 100% dry CTA at `f1880`); 100 recorded CC0 SFX cues (`-24.5 LUFS`); full 0.8-sum mix **`-13.6 LUFS`**, peak **`-1.08 dBFS`** (`0.17%` limiter, deepest `-4.0 dB`), ear-checked end-to-end.
- **QA fixes applied in v2:** tightened caption `maxW` (`820 px`) for long phrases (`gunpowder armory.`, `twenty thousand.`), fixed `h12(tg)` units on `s10_lion` so the stone lion soars cleanly over Xuanwumen, replaced `s18_apology` vermilion seal bars with symmetrical imperial crest, darkened tiny bright spot inside `prop_robe_indigo` cuff, softened `s06_blast` rubble onset during peak flash, and trimmed detonation SFX by `-1.5 dB`.
- **Notes for user playback review:** Stills & full-mix audio were checked; real-time 30 fps motion should be eyeballed in the viewer before exporting. Verify *Oak Hill* channel monetization license before publishing.

---

# Earlier state — 2026-11-27: Short #2 "The Town That Couldn't Stop Dancing" — COMPLETE & LIVE IN MOTLAB VIEWER

**Status:** **COMPLETE** (all 7 steps finished & verified by Gemini 4 Neon orchestrator + multimodal visual & ear QA).  
**Live viewer URL:** `http://127.0.0.1:4173/p/02-dancing-plague-short/` (`motlab edit "03 Production/02 Dancing Plague Short"` — ready for user playback review & export; `motlab render`/`motlab video` NOT run).  
**Specs:** 66.40 s, 1992 frames, 1080×1920 @ 30 fps, 28 shots across 22 sets, 40 captions, 29 context tags, 36 Flow 2K stills + 8 articulated 12-fps rigs + 3-slice stage.

**Folder (V2):** `03 Production/02 Dancing Plague Short/`. V1 reference project: `03 Production/01 Cadaver Synod Short/`.

## Standing rules (all upheld)
- AI for still images only; zero AI video. Flow x1, free 2K only. Zero new paid TTS credits spent.
- **Never ran `motlab render` or `motlab video`.** User exports from the live viewer.
- Never printed `~/.config/famespeak/key` or touched unrelated files in `~/Downloads`.
- Workflow rules upheld: surfaces BG1/BG2 only on graphic/isolated shots; `fg_bystanders_reburial` strictly only in S7, S8, S13, S16; zero fibre or halftone; **zero per-frame `ctx.filter`** (only `compose.js` `0.25×` Q-buffer transition blur); **0.20 ms/frame avg** (`P50 0.10 ms`, `P95 0.40 ms`, `worst 2.7 ms` at 1080×1920, `0` console/page errors); full 10-point QA gate passed.

## Status by step — ALL DONE
1. **Plan** — DONE (`PLAN.md`).
2. **Flow stills** — DONE (36/36, `assets/flow_raw/`). Flow project https://flow.google.com/project/b6b0d941-4cae-4c01-b204-4790e4bc9b37 (note: a harmless stray empty "Untitled collection" exists there).
3. **Keying + rigs** — DONE (`tools/key.py`, `tools/slice_rigs.py` with widened armpit-gap arm polygons eliminating forearm spikes on `troffea`/`dancer_a/b/c`, `tools/rig_qa.py`; QA in `qa/rig_*.jpg`).
4. **Engine / type / sets / master page** — DONE:
   - Patched `scenes/lib/compose.js` (dropped V1 `fibre`/`fgCrowd`; upgraded overlap kinematics to C¹ continuous coasting across the full overlap window with zero dead-stop freezing at cuts, shift-safe `cover(rot, dx, dy)`, edge-bleed `dirX`/`dirY` directional blur, optical center rack-focus paired with radial streaks to eliminate double-subject ghosting, and feathered look-tinted `fogPlate('fogBillow')` smoke curtains), cleaned V1 rig block from `scenes/lib/sets/common.js` (exported `fogPlate`, added optional `font`/`lineH`/`dy` to `brassOdometer`).
   - Generated `scenes/lib/rig_meta.js` and built `scenes/lib/rig.js` (box-proportioned `drawRig`, 6-key 12-fps `dancePose` with hold-jerk/walk/sag modes, `drummerPose`, `piperPose`, `wagonPose`, pre-baked 6×4 crowd sprite bank, 3-slice `drawStage`, dust puffs, antique gold `drawLoupe`).
   - Built all 22 sets covering all 28 shots across `sets/w1_opening.js`, `w2_escalation.js`, `w3_cure_records.js`, `w4_causes_end.js`, plus master page `scenes/dancing_plague.html` and `project.json`.
   - Visual & transition polish passes v1→v9: fixed framing/eye-line height + cobble & spectator elevation, rotated S22 council ledger `+90° CW`, eliminated all 6 raw inter-set hard cuts (`b10`, `b19`, `b20`, `b22`, `b24`, `b25` → 25 total BND entries covering 21/21 inter-set boundaries + 3 `internal` accents), removed mid-set `cubicInOut` pauses in `LANE`, `STREET`, `CROWD`, and `STAGE` (preserving the intentional S14 f893 cold freeze), fixed `s23_waller` (`50.40–50.45 s`) unison sync to strictly monotonic forward phase catch-up (zero backward pose reversion), and scaled + heavily bokeh-blurred `fg_bystanders_reburial` (`h: 840`, `sigma: 9` source / `~17 px` screen bokeh, `bright: 0.48`) across `s07`, `s08`, `s13`, `s16` for deep over-the-shoulder foreground DOF — perf `0.21 ms/frame avg`, `0` errors.
5. **Sound (`audio/sound.py`)** — DONE:
   - Swapped BGM to Video 1's track: *Oak Hill* by LVKEHOUSE (`audio/bgm/yt_hEJNlA2J1SI.wav`, 48 kHz stereo) → `audio/music.wav` (**−22.6 LUFS** post-duck, `hp 35 Hz`, `-2.5 dB` voice pocket, smooth musical contour + `-3 dB` breath pocket on S14 freeze, `-3.2 dB` VO sidechain, clean `0.80 s` release inside its `61.0–61.9 s` hushed piano breath into the 100% dry CTA at `f1864` / `62.13 s`).
   - Built 48 kHz `audio/sfx.wav` (**−24.5 LUFS**, 169 recorded CC0 Foley cues synced to SenseVoice beats & all 21 inter-set transitions).
   - Full 0.8-sum preview (`qa/fullmix_preview.wav` / `.mp3`): **−13.7 LUFS**, peak **−1.08 dBFS**, VO **−15.4 LUFS** (`0.20%` limiter activity, deepest −2.8 dB); ear-checked end-to-end with *Oak Hill*.
   - Wired all 3 WAV tracks into `project.json` and documented full audio sources in `assets/SOURCES.md`.
6. **QA stills + audio ear-check + perf gate** — DONE (`tools/qa_capture.mjs` → `qa/stills_v6/`, `qa/sheet_trans_a_v6.jpg`, `qa/sheet_trans_b_v6.jpg`, `qa/sheet_heroes_a_v5.jpg`, `qa/sheet_heroes_b_v5.jpg`, `qa/fullmix_preview.mp3`; stills & full mix checked, real-time playback for user review).
7. **`motlab edit` handoff** — DONE (`TMPDIR=/tmp motlab edit "03 Production/02 Dancing Plague Short"` → `http://127.0.0.1:4173/p/02-dancing-plague-short/`, all viewer/scene/audio endpoints HTTP 200).

### Notes for user playback review
- **Stills & full-mix audio were checked; real-time playback motion at 30 fps should be eyeballed in the viewer.**
- **BGM:** Using *Oak Hill* by LVKEHOUSE (same stereo track as Video 1).
- **Pre-existing VO note (from earlier TTS run):** check "Ergot" at ~55.6 s ("AIR-got" vs "UR-gut") before export if you want a re-take (requires paid TTS approval).
- **Stray Flow collection:** an empty "Untitled collection" exists in the Flow project (`b6b0d941-4cae-4c01-b204-4790e4bc9b37`); harmless.

## Step 4 — what exists now in `V2/scenes/lib/`
| File | State |
|---|---|
| `timeline.js` / `.json` | DONE. Built by `tools/build_timeline.py` from `audio/words.json`. 1992 f = 66.4 s, 28 shots, 40 captions (n0–n39), beats, `titleWords` for p01/p02/p03/p24. |
| `core.js`, `camera.js`, `texture.js` | Copied from V1, usable as is. |
| `type.js` (863 lines) | DONE, `node --check` OK. V1 entrance/bake code + V2 `SHOT_CAP` (caption y/pool per shot), `STAGE_CFG` per caption, 29 context `TAGS`, hero titles (hook "Could dancing become a plague?", "It did.", year card JULY 1518 STRASBOURG, CTA "Follow WICKED AGES for more."). Exports `WA.TYPE={init,drawAll,SPRITES,BEATS,TAGS}`. |
| `params.js` | **DONE this session** (V2): SHOT_META for all 28 shots, BND table, FOG layer keys over 0–1992, TEX/GRADE/CAM/CAP kept. |
| `compose.js` | Copied from V1. **Still needs one patch** (below). |
| `sets/common.js` | Copied from V1 (WA.K helpers). **Its rig section is still V1** and must be replaced (below). |
| `vo_timing.js`, `words.js`, `type_v1_ref.js` | data / reference only. |

### BND table now in params.js (set changes not listed are hard cuts)
b00 fogreveal 0→s01_lane · b03 darkzoom 91→s03_year · b04 smoke 194→s04_street · b06 pushblur 294→s06_bust · b07 vwhip(dirX) 423→s07_dozens · b09 rotwhip 547→s09_doctor · b11 blurpull 666→s11_stage · b15 blurpull 949→s15_decree · b16 smoke 1025→s16_wagon · b17 vwhip(dirX) 1077→s17_map · b18 pushblur 1148→s18_shrine · b21 darkzoom 1309→s21_death · b23 rotwhip 1457→s23_waller · b26 pushblur 1667→s26_ergot · b27 darkzoom 1737→s27_fear · b28 boxcollapse 1864→s28_cta (pre 18 so it starts f1846, N 6).
**Important:** a BND `to` must be the FIRST shot of a set, or the transition is ignored. So the set grouping below must keep s03, s04, s06, s07, s09, s11, s15, s16, s17, s18, s21, s23, s26, s27, s28 as set-first shots. (If you merge sets differently, edit BND.)

### How the engine works (essentials)
- Master page contract: `window.TOTAL`, `renderAt`, `ready`, `EVENTS` — all provided by `WA.runMaster()` in compose.js.
- `WA.set(name, {shots:[...], assets:{key:path}, track:S=>keys, prepare(IMG,S), draw(g,tg,cam,S), fx?, type?, bg?, mb?, anchor?, camOpts?})`. `tg` = global frame. `S.f('s05_dance')` / `S.f('s05')` = shot start frame, `S.e(...)` = end, `S.b('dance')` = beat frame.
- Camera track keys `[tg, s, x, y, r, ease]`; x/y = look-point offset from set centre; `s` must be ≥ 0.667 for PLATE bounds `[-270,-480,1350,2400]` (s=1 shows the centre 1080×1920). `WA.plane(g,cam,d,fn)` draws a parallax layer at depth d. `K.wl(cam,x,y,d)` world→screen.
- Draw helpers in `WA.K` (common.js): `plate(g,im,R)`, `fill`, `contactShadow`, `pinGlint`, `lightWash(g,cx,cy,r,'warm'|'cool'|'crimson',a)`, `lightShaft`, `glintSprite`, `plateBlur(key,sigma,down)`, `fgProp(key,sigma,bright)`, `darkSil`, `rimLight`, `inkPool`, `flame`, `candle`, `brassOdometer(g,items,x,y,tg,aF,bF,{w,h})`, `fogGroundBack`. In core: `WA.cut(g,im,x,y,h,{ax,ay,rot,flip,alpha,shadow})` (use `shadow:false` + `K.contactShadow`; never pass `filter`), `WA.graded(key,'cold'|'dim'|'silhouette')`, `h12(tg)` 12-fps hold, `E` easings, `span`, `mix`, `clamp`, `flicker`, `hash`, `noise`, `crest(g,cx,cy,size,{glow,iris})`.
- Boot bakes: `cutouts/` or `props/` paths not matching `fg_` → `TEX.bake` (downscaled to ≤1680 px: **always draw rig parts by box size, never by natural size**); `fx/fog_` → 1120; others → 1680.
- Pipeline per frame: set draw → fog stack → motes → tone/grade → vignette+grain → TYPE.drawAll → set.type.

## Step 4 — remaining work, in order
1. **Patch compose.js boot** (line ~536): `const need = Object.assign({}, P.FOG.assets);` (drop `fibre` and `fgCrowd` — those files don't exist in V2) and delete the line `if (IMG.fgCrowd) WA.K.darkSil('fgCrowd', 7);` (~557). The `crowdwipe` blend references fgCrowd but is unused in V2.
2. **Replace the rig section of `sets/common.js`** (from the `const RIGS = {` comment block ~line 302 to the end of `drawRig` ~line 425; also remove `RIGS, RIG_ASSETS, drawRig` from the `WA.K` export at the bottom). Write the new rig code (suggested: new file `scenes/lib/rig.js` loaded after common.js, plus `scenes/lib/rig_meta.js` generated as `window.RIG_META = <contents of assets/cutouts/rig/rig_meta.json>;`). Design decided:
   - rig_meta per rig: `{w,h,body:'cutouts/rig/<rig>_body.png', order:[...], parts:{name:{file,pivot:[u,v],box:[x,y,w,h],behind}}}`. Body PNG = full w×h frame; each part PNG is cropped to its `box` (normalized to the body frame); `pivot` is in body-frame normalized coords.
   - Image keys `rig_<rig>_<part>` / `rig_<rig>_body`; helper `K.rigAssets(['troffea',...])` returns the `{key:path}` map for a set's `assets`.
   - `drawRig(g, name, {x,y,h,flip,rot,alpha,shadow,ax=.5,ay=1}, pose)`: scale sc = h/meta.h, frame FW=meta.w*sc, FH=h. Translate to (x+body.dx, y+body.dy), optional body rot about a hip pivot (~[.5,.5]), flip. Draw in `order`: `'body'` = full frame at (−ax·FW, −ay·FH); a part = its PNG drawn into rect ((bx−ax)·FW, (by−ay)·FH, bw·FW, bh·FH), rotated by `pose.parts[name].rot` (deg) about ((pu−ax)·FW, (pv−ay)·FH) plus dx/dy.
   - Orders: troffea & dancer_b: foot_l, foot_r, body, skirt, arm_r, arm_l, head. dancer_a & dancer_c: leg_l, leg_r, body, arm_r, arm_l, head. drummer: body, arm_r, arm_l, head. piper: body, head, pipe_arms. physician: body, arm_flask, head. wagon (faces left): body, horses, wheel_b, wheel_f (wheels rotate about pivot; wheel_f pivot [.6071,.769], wheel_b [.8486,.7173]). stage: no body/order; parts posts, top, legs (boxes only) — draw separately for the s11 assembly / s14 fly-apart.
   - Checked this session (`rig_sheet`): bodies are torso-only (troffea body = bodice; dancer_a = jacket; drummer/piper bodies include legs; wagon body has the wheels cut out). Keep rotations moderate so shoulder/hip joins don't open: arms about ±20°, legs ±8°, head ±5°, skirt ±4°.
   - **Dance pose (PLAN §0.5)**, 6 keys, 12-fps holds: key k = floor(tg·0.4·rate + phase) mod 6. Values scaled by `frenzy` (0..1) and by h/1000 for pixel offsets: body dy [0,−14,−26,−14,0,+6]; body rot [−2,−1,0,2,1,0]; arm_l rot ≈ [18,10,0,−8,0,10] (positive = outward for the left arm); arm_r = −(same table shifted by 3 keys); head [−4,−2,0,4,2,0]; feet lift dy −[0,20,34,20,0,0] (foot_r shifted 3 keys); legs rot [8,4,0,−6,−2,4] with small lift; skirt [3,1.5,−1,−3,−1.5,1].
   - **Crowd**: phase/flip/scale/tint from `hash(seed)`. Pre-bake each dancer rig (dancer_a/b/c, troffea) × 6 pose keys into sprites (~640 px tall, padded for arm swing; optional dimmed variant for back rows) in the set's `prepare`, then draw sprites with `WA.cut`. Keeps crowds < 4 ms.
3. **Write set files** in `scenes/lib/sets/` (one or a few files; V1 used w1..w6). Include `WA.BG` from V1: `bg1:'surfaces/bg_dark_umber.jpg'`, `bg2:'surfaces/bg_dark_church_wood.jpg'`; `drawBG1` = plane d=1, `plateBlur('bg1',2,.5)`, dx = sin(tg·.003)·18, `K.plate(...,K.SURF)`, fill `#080605` .34, lightWash(540,760,820,.12·flicker); `drawBG2` = `plateBlur('bg2',3,.5)`, lightWash(340,520,920,.22). Planned sets (shot frames in parentheses):
   - `lane` s01+s02 (0–91): plate_lane_dusk; Troffea dolly zoom, figure h 620→1010→1540 cubicInOut; "Could dancing become a plague? / It did." titles are drawn by type.js.
   - `year` s03 (91–194): BG1, fg_tallow_candle + fg_quill_inkwell; year card is type.js.
   - `street` s04+s05 (194–294): lane plate, Troffea rig steps out (woman 202, stepped 214) and starts dancing at "dance" 272.
   - `bust` s06 (294–423): BG1, large Troffea (h ~2300, upper body), brass odometer DAY 1→6 at about f381–417, y ~420.
   - `crowd` s07+s08 (423–547): market_square plate, crowd_far_row, dancers a/b/c crowd, fg_bystanders_reburial in front; "four hundred" at 513.
   - `doctor` s09 (547–600): physician rig on BG2 with candle; flask raise at hot_blood 576.
   - `hall` s10 (600–666): guildhall plate + cut_council_pair; dancers glimpsed; guildhalls 640.
   - `stage` s11–s14 (666–949): market plate; s11 stage slices assemble (built 696/stage 706); s12 drummer + piper rigs (hired 724, musicians 733); s13 pull-out, crowd + rising shake + fg_bystanders (spread 868); s14 freeze cold, stage flies apart (reversed 919).
   - `decree` s15 (949–1025): BG2, prop_loose_parchment; prop_city_wax_seal slams at "banned" 1001.
   - `wagon` s16 (1025–1077): lane or market plate at night, wagon rig rolls left, wheels rotate on h12; fg_bystanders.
   - `map` s17 (1077–1148): surf_map_alsace card (y 625–1325), gold dashed route Strasbourg (≈u .62,v .62) → Saverne (≈u .30,v .30) — verify pixels on the image; small wagon icon on route; saint1 1084, shrine 1109, saverne 1125.
   - `shrine` s18 (1148–1209): shrine_chapel plate + prop_vitus_statue; votive candles; red shoes pop at red_shoes 1192.
   - `shoes` s19 (1209–1250): BG2, prop_red_shoes_pair tapping, prop_wooden_crosses at crosses 1225.
   - `faded` s20 (1250–1309): market plate, six dancers slowing (frenzy 1→0.1 by faded 1284), cold.
   - `death` s21 (1309–1385): BG1, Troffea sags/collapses (death 1369).
   - `record` s22 (1385–1457): BG2, prop_council_ledger with a magnifier glint; no_record 1386, confirms 1427.
   - `waller` s23 (1457–1555): market crowd shifts into unison over ~60 f (mass_stress 1516).
   - `famine` s24 (1555–1600): BG1, prop_wheat_sheaf (famine 1556), then prop_handbell (disease 1575).
   - `curse` s25 (1600–1667): shrine plate, statue push-in (curse 1651).
   - `ergot` s26 (1667–1737): BG2, prop_rye_ergot with magnifier (doubted 1710).
   - `fear` s27 (1737–1864): BG1, red shoe single + candle + wisps; "Fear was." 1817; boxcollapse begins 1846.
   - `cta` s28 (1864–1992): BG1, lightWash(540,620,880,.20); `crest` at (540,560) size 420·mix(.84,1,ek), ek = expoOut(span(tg,s,s+38)); text from type.js.
   Use fg_* props for depth (fg_timber_eave, fg_hanging_lantern, fg_iron_shop_sign on lane/street; fg_barrel_crates, fg_empty_baskets, fg_cobble_straw_edge, fg_broken_cart_wheel on market/wagon; fg_guild_banner, fg_candelabra in hall; fg_stone_pillar, fg_votive_candles, fg_incense_censer in shrine; fg_cave_rock_edge spare).
4. **Master page** `V2/scenes/dancing_plague.html`: copy V1 `cadaver_synod.html` (fonts css from `../assets/fonts/`, black body, aspect 9/16), title changed, scripts in order: lib/timeline.js, core, params, texture, camera, type, compose, sets/common.js, (rig_meta.js, rig.js), set files, then `<script>WA.runMaster();</script>`.
5. **`V2/project.json`**: `{"fps":30,"scenes":["scenes/dancing_plague.html"],"audio":[{"file":"audio/vo.wav","start":0,"volume":0.8},{"file":"audio/music.wav","start":0,"volume":0.8},{"file":"audio/sfx.wav","start":0,"volume":0.8}]}` (add music/sfx entries once step 5 writes them, or the export fails on missing files).
6. `node --check` every js; `motlab stills scenes/dancing_plague.html qa/stills_v1 <times…>` then a contact sheet; `?perf=1` shows the per-frame HUD; `?shot=s05_dance` previews a single shot.

## Step 5 — sound
`audio/sound.py` (template: `audio/sound_v1_reference.py`). Synthesised music: drone f0–376; pulse enters f423; build to peak ~714–893; **hard stop at f893** (s14 freeze); drone returns 1025; sacral pad 1100–1300; thin 1309–1457; faint pulse 1457–1667; single decaying note 1737–1846; dry CTA. SFX from `audio/sfx/` (60 files + CREDITS.md) placed on beats/transitions (whooshes on whips, frame drum/bass on dance hits, stamp on "banned", church bell at shrine, wood creak/wheel on wagon, map_unfold on s17, paper on decree/ledger, organ hit or boom on "Fear was."). Mix targets: VO −15.4, BGM −22.6, SFX −24.5, full −13.8 LUFS, peak −1.0 dBFS. Add a Sound section to `assets/SOURCES.md`. Print "listen by ear" moments.

## Step 6–7
Stills + contact sheets (every shot, 3–4 frames inside each transition, tags, crowds); 10-point gate; perf < 4 ms; grep for `.filter` use per frame. Then `motlab edit "03 Production/02 Dancing Plague Short"`, give the URL. Final report must say: stills were checked, not playback; listen-by-ear moments; music is synthesised and swappable; the stray Flow collection.

## Asset inventory (V2/assets)
- plates (1536×2752): plate_guildhall_interior (timber arcade), plate_lane_dusk (narrow timber lane), plate_market_square (cobbles, cathedral spire centre horizon), plate_shrine_chapel (stone vaults, arch).
- surfaces: bg_dark_umber (BG1), bg_dark_church_wood (BG2), surf_map_alsace (parchment map).
- cutouts: cut_council_pair 1400×1966, cut_crowd_far_row 1400×435, cut_dancer_a/b/c, cut_drummer, cut_physician, cut_piper, cut_troffea (~2400 tall), cut_wagon 1400×658; fg_* (16 props listed above); prop_charge_manuscript is a V1 leftover.
- props: aspergillum, city_wax_seal, council_ledger, handbell, loose_parchment, red_shoe_single, red_shoes_pair, rye_ergot, vitus_statue, wax_seal (papal, V1-like — avoid), wheat_sheaf, wooden_crosses, wooden_stage.
- fx: fog_billow/ground/horizon/soft/veil/wisps.jpg, fx_smoke_black.jpg. fonts in assets/fonts.

# >>> LATEST — 2026-11-27: Short #2 "The Town That Couldn't Stop Dancing" (1518): full VO DONE and aligned

- **Plan:** `03 Production/02 Dancing Plague Short/PLAN.md` (Sonnet draft, Opus review). 28 shots, 152-word script (p01–p24).
- **VO built:** `02 Dancing Plague Short/audio/vo_build.py`, voice `tZssYepgGaQmegsMEXjK`.
  - Spend: 908 credits (231 audition + 677 full). Every take is cached in `audio/vo/cache/`.
  - Each line is level-matched to −18 LUFS (`LINE_LUFS`). `audio/vo.wav` is −15.4 LUFS, peak −1.1 dBFS.
  - Also written: `audio/vo_timing.json` and `scenes/lib/vo_timing.js`.
- **Alignment:** `align_vo.py` (the V1 SenseVoice code; run with `/Users/jhunlytapaya/rea-video/.venv/bin/python`) writes `audio/words.json` and `scenes/lib/words.js` with per-word frames.
- **Runtime:** the VO runs **67.5 s (f2024)**, against the plan's 62.3 s. "for more" ends at f2015, so the end card hold to about f2090 makes **about 69.7 s**. The user is to choose:
  - keep it;
  - tighten the gaps (`GAPK`);
  - a slight tempo-up.
  The §2 frame numbers in PLAN.md are NOT yet re-snapped. Do that after the pacing decision, using words.json.
- **ASR flags for the user's ear:**
  - p22 "Ergot" was heard as "airgo". Possible mispronunciation; should be UR-gut.
  - p19 "danced" was heard as "dance".
  - p05 "Frau" was heard as "fau".
  - The others (400, guild halls, chronicklers, Vius) are ASR quirks.
- **Still open:** BGM track, C1–C6, the wax seal, the pinned-comment note.
- **Next:** the pacing decision, then re-snap §2, then Phase 3 Flow stills, P0 first.

# >>> CURRENT TASK — Cadaver Synod Short V4 CRITIC, SYNC, TRANSITIONS & ENDING PASS (2026-11-26 — COMPLETE!)

**Status:** COMPLETE — full Gemini Neon video+audio critique executed before AND after fixes (`/tmp/cadaver_v3_critic.mp4` → `/tmp/cadaver_v4_critic.mp4`). Live in motlab viewer at `http://127.0.0.1:4173/p/01-cadaver-synod-short/` (64.47 s, 27 shots, 1934 frames).

### All V4 Improvements Completed & Verified
1. **Proper Narrative Ending & Musical Resolution (`p20b` + `s25b_legacy` → `s26_end`):**
   - Synthesized 1 closing line (`p20b`, 67 FameSpeak credits; all 21 prior lines 100% cache hits at 0 credits): *"The verdict was erased, yet history never forgot the Cadaver Synod."*
   - Added closing bookend shot `s25b_legacy` (`LEGACY` set in `w6_fall.js`, `f1669..1812`) pulling back via `b25a blurpull` into the smoky Lateran Basilica hall echoing Shot 1 (`s01_hall`), paired with percussion drop-out + deep bronze cathedral bell + final D-minor organ cadence in `audio/sound.py` fading cleanly over 0.45 s into `b25b boxcollapse` (`f1812`) and the dry tactile CTA (`s26_end`, `f1812..1934`).
2. **True SenseVoice Acoustic Word-Level Caption Sync (`build_timeline.py`, `type.js`):**
   - Replaced character-count timestamp guessing (which drifted 150–420 ms early!) with local `sherpa-onnx` SenseVoice forced alignment on every isolated `audio/vo/pNN.wav` clip, re-snapping all 58 captions, all hero titles (`TL.titleWords`), and all 128 SFX cues (`audio/sound.py`).
   - Tuned snappy OpenMotion focus-in (`0.17–0.28 s`), zero premature exit (`EXIT_DUR = 0.11 s`, `0.00 s` dual-phrase overlap, natural `+0.24 s` pause linger), and merged sub-0.5s fragments (`Pope Stephen / the Sixth`, `The three blessing / fingers`, `Legend says / a monk`, `the Lateran / itself`) so no beat flashes too fast.
3. **Subtle Metallic/Editorial Gradients & Rich 3-Pass Drop Shadows (`scenes/lib/type.js`):**
   - Pre-baked vertical gradients on gold (illuminated champagne→burnished gold→bronze), crimson (ember scarlet→archival crimson→oxblood), and bone/cream, plus 3-pass editorial shadows (wide ambient lift + crisp tight contact shadow + subtle color bloom), ALL baked once at `ready` (**0 `.filter` calls, `maxType = 0.20 ms`, overall `avg 0.32 ms / P50 0.20 ms / worst 3.40 ms` at `scale=1` on M4, `0` errors**).
4. **Seamless Frame-to-Frame Animation Connections (`params.js`, `w1`, `w2`, `w3`, `w5`, `w6`):**
   - Eliminated prop collisions & ghost alpha double-exposures by synchronizing shared-rail camera pans (`E.cubicInOut` + directional motion blur) on `b02 (s02→s03)`, `b05 (s05→s06 portrait→odometer)`, `b10 (s10→s11 trial→deacon)`, `b12 (s12→s13 manuscript→map)`, `b13 (s13→s14 map→law)`, and locked `s14→s15` parchment continuity.
   - Split `NIGHT` into `GRAVE`, `TIBER`, `MONK` so `b18 (s18→s19)` executes a real downward `vwhip` into the Tiber and `b19 (s19→s20)` executes a real misty `smoke` horizontal sweep onto the riverbank monk (zero hard pops). Softened `s21_collapse` fractures with painterly billowing collapse dust.

**V4 Visual QA Artifacts (`qa/v4_qa/`):** `sheet_v4_gradients_shadows.jpg`, `sheet_v4_transitions.jpg`, `sheet_v4_ending_bookend.jpg`, `sheet_v4_clean_halls_zoom.jpg`, `sheet_v4_user_plates.jpg`.

### Follow-up User Requests Completed & Verified (2026-11-26)
- **Main BGM swapped (`audio/music.wav`):** User-selected *Oak Hill* by LVKEHOUSE (`https://www.youtube.com/watch?v=hEJNlA2J1SI`, `audio/bgm/yt_hEJNlA2J1SI.wav`, 48 kHz stereo, `-22.6 LUFS`, `-13.8 LUFS` full mix, gentle dynamic contour + `-3 dB` VO ducking, releasing cleanly inside its `60.0 s` hushed piano breath at `60.40 s` into the dry CTA).
- **Clean transition caption exits & upright captions (`type.js`, `compose.js`):** Clamped every beat's `exitStart` before inter-set transitions (`rotwhip`, `smoke`, `portal`, `vwhip`, `blurpull`, `darkzoom`, `lightmatch`, `boxcollapse`) so captions like `"were CUT OFF."` (`s17→s18`, `33.27–33.52 s`) dissolve cleanly out BEFORE transition motion starts; removed `activeRot * 0.55` caption tilting in `compose.js`; centered `s13_porto` map card (`my = 975`, captions `y = 470`).
- **Separated `s21_collapse` Sky + 6-Piece Architectural Collapse, 6 Foreground Props, HD Cinema Micro-Grain & Larger `s03` Priests:**
  - Replaced `plate_lateran_exterior_night.jpg` with `plate_lateran_sky_night.jpg` + 6 jagged masonry slices of `cut_lateran_basilica.png` (`assets/cutouts/basilica/`) in `w5_river.js` (zero ghost tower; moon reveals cleanly behind toppling bell tower).
  - Keyed & wired `fg_candelabra`, `fg_incense_censer`, `fg_stone_pillar`, `fg_quill_inkwell`, `fg_tallow_candle`, and `fg_bystanders_reburial` (`s24`, 0:49–0:52) via pre-baked shallow-DOF `K.fgProp()` (`common.js`, zero runtime `ctx.filter`).
  - Removed murky wrinkled `tex_fibre_signed.png` & coarse baked cutout halftones (`texture.js`, `params.js`), replacing with ultra-fine 1 px cinema micro-grain (`< 0.4 ms`), lowered `fogSoft` haze (`0.10→0.03`), and scaled `s03_judges` priests up (`h: 940→1360`, `y: 1740→2020`) with `they DID.` shifted cleanly below their faces (`y = 1215 / 1445`).
- **Final Typography, Rack-Focus & Map Legibility Polish (`type.js`, `w3_trial_desk.js`):**
  - Redesigned `s04_year` (`JANUARY / 897 / THE CADAVER SYNOD`) with upright `Cormorant SC` lining numerals, flanking tapered gold hairlines, crimson+gold diamond divider (`>= 38 px` gap below `897`), and `ROME · LATERAN PALACE` provenance.
  - Added automatic `actualBoundingBoxDescent`-aware `ruleY` spacing in `type.js` so underlines never overlap descenders (`g, p, j, y, q`, commas) anywhere in the short.
  - Upgraded `s10_trial` to rack-focus depth (blurred dark background Formosus `K.fgProp('formosusBg', 10, 0.42)` behind large unobstructed foreground priests `h = 1360`).
  - Centered all documentary context tags (`x = 540, y = 214`), removed the gold bar, and switched them to sleek modern uppercase sans-serif for typographic contrast against italic serif captions.
  - Added dark espresso outline (`8 px`), drop shadow, and illuminated cream-to-gold gradient to `ROMA` & `PORTO` map labels on `s13_porto`.
- **Master Repeatable Workflow Saved:** Full blueprint & decision log saved to `03 Production/PRODUCTION_WORKFLOW.md` (and linked from `CLAUDE.md`) for all future *Wicked Ages* Shorts.
- **User-generated flat-floor Basilica & Trial Chamber plates wired live (`assets/plates/plate_lateran_clean.jpg` & `assets/plates/plate_trial_chamber_clean.jpg`) & smooth opening zoom-in:** Upscaled user's two new Flow stills to 2K (`1536×2752`), locked animated warm torch flicker onto the exact flame coordinates, tuned exposure overlays (`dark: 0.04–0.12`), and wired `plate_lateran_clean.jpg` into `s01–03`, `s07`, `s09` and `plate_trial_chamber_clean.jpg` into `s10–11` (`w1_hall_board.js`, `w2_record.js`, `w3_trial_desk.js`; zero live references to `plate_basilica_A.jpg` or `plate_trial_hero.jpg`). Replaced the `s01→s02` two-pope snap swap with a single continuous dolly zoom-in on the articulated `formosus` rig (`f12..38`). Also removed foreground silhouettes (`s01–03, s07, s09–11, s24`), fixed `f800`/`f1600` (`26.67 s`/`53.33 s`) modulo background jumps, replaced `b22 crowdwipe` (`0:44.92–0:45.52`) with seamless push-through `smoke`, moved `s25b_legacy` onto plain `BG1` with close-up Formosus, and removed the stray wax seal on `s04_year`.

---

# Earlier state — Cadaver Synod Short V3 POLISH PASS (2026-11-26)

**Status:** COMPLETE & visually/performance verified by Gemini 4 Neon (XHigh). Live in motlab viewer at `http://127.0.0.1:4173/p/01-cadaver-synod-short/`.

### All 5 User V3 Observations Resolved & Verified
1. **OpenMotion Unified Kinetic Typography & Caption Engine (`scenes/lib/type.js`):**
   - Complete rewrite faithfully implementing the user's installed `open-motion` templates (`blurReveal + slide`, `textReveal` soft-feathered horizontal clip wipe, `spring`, `anticipation/slam`, `fromL`, and `dissolveOut + slideUpExit`) with exact curves from `/Volumes/External/DesignDough-Reel-Studio/pipeline/captions/smooth.py` + `open-motion/library.json`.
   - Pre-bakes a 3-level optical blur pyramid (`sharp / mid / soft`) per word sprite ONCE in `ready` — **ZERO `ctx.filter` calls**, **maxType = 0.50 ms/frame**, overall **avg 0.30 ms / P50 0.20 ms / P95 0.90 ms / worst 2.20 ms** at `scale=1` (1080×1920) on Apple M4 Metal (`0` console/page errors).
2. **Eliminated ALL scattered multi-line caption piles & split columns:**
   - Enforced ONE strict centered editorial axis (`x = 540`) and ONE active phrase beat at a time across all 55 spoken chunks (`#0–#54`, driven directly by `TL.captions` word timings). Each beat exits cleanly via `omDissolveUp` BEFORE the next beat arrives (zero overlap/ghosting).
   - Replaced competing floating duplicate titles with one quiet, uniform Vox-inspired top-left documentary context tag style (`(72, 236)`, gold left accent bar, `omFromL → omDissolveUp`) on documentary context shots only.
3. **Gravediggers wrist joint + hood seam fixed (`assets/cutouts/rig/gravediggers_*.png`, `rig_meta.json`, `sets/common.js`, `sets/w2_record.js`):**
   - Protected wrist overlap zones (52 px / 46 px), updated exact wrist pivots (`shovel: [0.452, 0.282]`, `crowbar: [0.638, 0.355]`), cleaned hood inpaint using nearest-neighbor opaque fill + Navier-Stokes inpaint, and tuned swing amplitudes (`±3.6°` / `±4.2°`). Also fixed a minor monk lantern grip/sleeve seam (`monk_body.png`, `monk_lantern.png`).
4. **Close-to-camera heavily blurred foreground silhouettes (`sets/common.js`, `w1`, `w2`, `w3`, `w5`, `w6`):**
   - Upgraded `K.darkSil(key, sigma, bright)` for heavy optical shallow-DOF bokeh (`σ = 24`, `brightness = 0.07`, ample `3.2×` blur pad). Scaled `fg_cleric_row` to true lens-foreground scale (`h = 1480`, `y = 2450–2470`, `d = 1.48`, sweeping `11–16 px/f`) across `s01–03, s07, s09–11, s24` and upgraded `fgCrowd`/`torches` bokeh in `s22`.
5. **Fixed premature `s25 → s26` ending cutoff (`params.js`, `compose.js`, `w6_fall.js`, `type.js`):**
   - Moved `b25 boxcollapse` cut from `f1657` (`pre: 9`, which started collapsing at `f1648` while *"dead."* was still speaking) to **`f1670` (`pre: 6, N: 6`)** so *"of the dead."* finishes cleanly at `f1657`, holds, exits right before `f1664`, and collapses straight into the **`f1671` SFX implosion + sub drop** (`audio/sfx.wav`) and `f1676` *"Follow Wicked Ages for more."* VO!
   - **Note on VO script:** The approved 142-word `audio/vo.wav` goes directly from *"John the Ninth banned trials of the dead."* (`p20`) to *"Follow Wicked Ages for more."* (`p21`); adding a spoken closing narrative line requires user approval for paid TTS credits.

**V3 Visual QA Artifacts (`qa/v3_qa/`):** `sheet_shots_1_13_v3.jpg`, `sheet_shots_14_26_v3.jpg`, `sheet_v3_gravediggers_closeup.jpg`, `sheet_v3_fg_bokeh.jpg`, `sheet_v3_openmotion.jpg`, `sheet_v3_ending.jpg`.

---

# Earlier state — Cadaver Synod Short V2 POLISH & CONTINUITY PASS (2026-11-26)

**Status:** COMPLETE & visually/performance verified by Gemini 4 Neon (XHigh) per `SHOT_DESIGN_V2.md` (planned by Sonnet 5.5, executed & QA'd by Gemini 4 Neon per user approval). Live in motlab viewer at `http://127.0.0.1:4173/p/01-cadaver-synod-short/`.

### All 8 User V2 Notes Resolved & Verified
1. **Zero laggy transitions in motlab viewer:** `project.json` now loads ONE continuous master scene (`scenes/cadaver_synod.html`, exposing all 26 `EVENTS` markers + `?shot=` & `?perf=1`), eliminating 100% of `KEEP=3` iframe reload hitches. Seamless `190×190` 45° halftone tile pattern (`createPattern`), `0.25×` blur / `0.35×` 4-sample `smearM` (deleted `accumulate()`), zero per-frame `ctx.filter` in `type.js` or sets, and upfront `window.ready` preload + GPU warmup (`window.ready` = 807 ms; **avg 0.62 ms/frame, P50 0.30 ms, worst 10.7 ms ≤ 12 ms gate at scale=1 on M4**). Individual `s01..s26.html` stubs remain working for per-shot `motlab stills`.
2. **Real photographic Resource Boy fog overlays:** 6 black-floor-calibrated photographic fog plates (`assets/fx/fog_{billow,veil,ground,horizon,wisps,soft}.jpg`) running on one global continuous timeline (`K.fogAt`) with pre-feathered tinted canvases (never resets at cuts).
3. **Only 2 cohesive dark textured backgrounds (`assets/surfaces/`):** `bg_dark_umber.jpg` (BG1 from user's attached church backdrop: s04, s05, s06, s16, s17 cold, s22 cold, s26) & `bg_dark_church_wood.jpg` (BG2 stained church oak: s12–s15, s25). All bright plaster, grey paper, light oak, and charcoal full-frame surfaces retired.
4. **Static blurred FG vegetation & near-black passing silhouettes:** `fg_grass_bank` (d=1.20) & `fg_weeds_edge` (d=1.12) pre-baked σ9 + brightness 0.55 with camera parallax only (zero independent scrolling). Only passing people silhouettes (`fg_cleric_row`, `fg_crowd_backs`, `fg_torch_arms`) move independently, baked near-black (`brightness(0.10)` + σ5) strictly in bottom 22–28% / edges, never smearing over faces or chests.
5. **Hand-designed per-frame visual hierarchy, uniform vignette & crisp editorial captions:** Complete rewrite of `scenes/lib/type.js` (pre-baked sprite engine, ZERO `ctx.filter`, ZERO `c.n % 6` random jumping, ZERO RGB split on captions) implementing all 25 active title lockups (`T1–T27`, dropping duplicate `T6/T11`) & all 55 hand-placed captions (`#0–#54` in 16 sentence groups `G1–G16`) drawn AFTER uniform elliptical vignette + 45° halftone.
6. **6 articulated 12-fps character rigs (`assets/cutouts/rig/`, `rig_meta.json`):** `formosus` (progressive head slump across s02/s09/s10), `stephen` (pointing arm jabs in s07; bowed/stiff cold rig in s23), `gravediggers` (shovel + crowbar in s08), `deacon` (nodding head + trembling/clenching hands in s11), `monk` (swinging lantern with light cone locked to tip in s20), and `hand` (`hand_base`, `hand_base_cut`, `hand_fingers`, `hand_fingers_dark`).
7. **Zero cropped light leaks & redesigned `s16_hand → s17_cut`:** Legacy rect-clip `K.glint` deleted (`grep` gate clean). Replaced by alpha-masked `K.glintSprite()`, pre-baked `K.pinGlint()`, and wide radial `K.lightWash()` / `K.lightShaft()`. `s16` has crisp box + gold `fingers` + fingertip stars + zero red over cuff; `s17` has crisp 4-frame crimson sever flash + pre-baked darkening severed 3 fingers falling cleanly with gravity while folded ring & pinky stay intact.
8. **Unified monotonic velocity-matched boundary law (`WA.P.BND` b00–b25):** Every exit velocity matches incoming entry velocity (`v_c`, same sign & magnitude) and decays monotonically to 0 without ever reversing direction (all rotational whips stay CCW across the cut).

**Visual QA Artifacts:** `qa/v2_rig_qa/hand_rig_qa_v2.jpg`, `qa/v2_stills/sheet_shots_1_13_v2.jpg`, `qa/v2_stills/sheet_shots_14_26_v2.jpg`, `qa/v2_stills/sheet_hand_glints_v2.jpg`, `qa/v2_stills/sheet_transitions_v2.jpg`.
**Audio:** Untouched (`audio/vo.wav`, `audio/music.wav`, `audio/sfx.wav` remain from approved v1 audio rework). Do NOT run `motlab render` or `motlab video` — user exports from viewer.

---

# Earlier state — Cadaver Synod Short REWORK V1 (2026-11-25)

The user watched the video and wants a rework. Their notes, verbatim:

> This is my own notes from watching the video.
> 1. The video lacks the paper texture and half-tone texture style.
> 2. The transitions were not seamless, they feel like separate stories unlike the reference which has a continuous transition from the beginning to end.
> 3. The video lacks depth. Maybe you should also generate more creative still assets like the grass, people's silhouette, iron bars, papers, smokes, clouds, etc.
> 4. It lacks the frame smooth zoom ins and pannings.
> 5. The sound effects are generic, the sfx should be sourced out from openverse or pixabay instead.
> 6. It lacks map texture.
> 7. It lacks caption animations.
> 8. The text titles are not properly design and has no blur effects or whatsoever.
> Overall note, I want you to be keen on the details from the reference videos so that you can perfectly mimic the editing style used in it.

**User's added observation (verbatim):**

> Also add this important observation, some frames in the references just uses an image of a wall, paper, or any textured background as a background and not a visual scenery about the place or something, maybe you could apply that idea as well to the video rework

How to apply it: about 40–50% of the shots get a surface background instead of location scenery. The surfaces are parchment, stone wall, crumpled paper, oak desk, slate and plaster. Props, cut-outs, maps and type are laid on them with contact shadows, and the camera slides across one surface between elements. Details are in `REWORK_STUDY.md` §0.

**Diagnosis (from reading `scenes/lib/engine.js`):**
1. The halftone is soft-light at amp 20 with a 6.7 px pitch, so it is barely visible. There is no paper or grain layer.
2. Each shot is its own page, joined by hard cuts. The per-shot camera restarts each time, so no motion or elements carry across the cuts.
3. Shots have few depth planes and no foreground layers.
4. The camera uses short arrive and exit moves, with no long, smooth push-ins or pans.
5. The SFX are numpy-synthesised. The only exceptions are three earshot sounds.
6. The s13 map is flat vector art.
7. `drawCaption` only pops from 0.9 to 1.
8. The title helpers have no blur-in, glow or layered design.

**Plan:**
1. Do a frame-level study of the references (transitions, caption and title animation, textures) with Neon, and verify it myself.
2. Write the plan with Sonnet 5.5.
3. Generate new Flow stills, x1 each: grass, silhouettes, iron bars, papers, smoke, clouds, and a parchment map. This needs browser access to the user's Chrome.
4. Rewrite the engine and shots with continuous transitions.
5. Source SFX from Openverse (`get_sfx.py`) or Pixabay.
6. Apply the Neon QA fixes from `qa/QA_REPORT_NEON.md`.
7. Ask before any paid TTS, such as re-recording "Lateran".

Back up `scenes/` to `backup/1/` before rewriting.

**Progress (2026-11-25 10:28 — REWORK COMPLETE, ready in motlab viewer)**
- **Orchestrator:** completed by Gemini 4 Neon (High) after Claude hit its 5-hour limit.
- **Done (Assets & QA fixes):** All 20 rework Flow stills wired in (`assets/surfaces/`, `assets/fx/`, `assets/cutouts/fg_*`, `assets/props/*`). Fixed all cutout QA issues: `cut_deacon` (holes healed, QA 8), `cut_hand_blessing` (wrist healed, QA 11), `cut_pallbearers` (re-keyed & defringed, QA 22), `prop_charge_manuscript` & `cut_clerics_row` (defringed, QA 26), `cut_gravediggers` (second crowbar erased, QA 35), `cut_tiber_bundle` (painted bundle extracted from `plate_tiber_night.jpg`, QA 1).
- **Done (Engine & All 6 Worlds / 16 Sets / 26 Scenes):**
  - Core compositor & texture engine in `scenes/lib/` (`params.js`, `core.js`, `texture.js`, `camera.js`, `type.js`, `compose.js`), verified at 1080×1920 (`--scale 1`) with FFT check confirming **45.0° diamond halftone at 6.73 px diagonal pitch**.
  - All 6 world files written and wired in `scenes/lib/sets/`: `common.js`, `w1_hall_board.js` (s01–s04), `w2_record.js` (s05–s08), `w3_trial_desk.js` (s09–s15, shared `WA.DESK`, Ref 2 crimson loupe pill, real engraved Lazio map with animated Tiber route Porto→Roma, 6-stage stop-motion crumple + burn + embers), `w4_verdict.js` (s16–s17, subject-locked warm→cold mood flip, 3-finger-only severing mask leaving folded ring/pinky intact), `w5_river.js` (s18–s22, painted bundle arc + organic splash, monk grounded on muddy bank, Lateran 3rd visit with painted falling rubble, crumpled paper with 15 fps boil + vortex captions), `w6_fall.js` (s23–s26, blurred rusted iron bars & chain, safe-area triad, St Peter's pallbearers, lantern→candle lightmatch onto oak desk with single painted wax seal, 17 f boxcollapse baking s25 type inside the shrinking square into charcoal board end card).
  - All 26 stub pages regenerated via `make_pages.py`.
- **Done (Visual QA by Neon):** Rendered 88 verification stills across all 26 scenes (`qa/rework_sheet_1..3.jpg`) + v2 polish check (`qa/rework_v2_check.jpg`). Fixed caption-overlap exits, s05 tag/caption spacing, s06 parchment card contrast, s07 left margin clamp, s14/s15/s25 title sizing, s23 caption/title separation, and s25→s26 boxcollapse type baking.
- **Done (Sound Rework & Ear QA by Neon):** Downloaded 37 CC0 Openverse SFX + dark drone (`audio/sfx/ov_*.mp3`, credits copied to `assets/SOURCES.md`) + 14 CC0 earshot Foley/percussion WAVs (`es_*.wav`). Rewrote `audio/sound.py` (backup in `backup/1/sound.py`) with 100% recorded CC0 Foley (3 house whooshes pre-lapped B-8f/B-1f, one identical dry unpitched hollow wood/UI label tick, real courtroom murmur & angry crowd notched around voice, real sword draw, real heavy splash, real fire crackle, offset candle puff, low-passed bronze bells, zero synth risers/beeps) + organic dark documentary score (unlooped CC0 drone + humanized 120 BPM orchestral drum pulse + sparse low-passed bell/organ hits, **zero fade-in at frame 0**, **hard stop at 55.233 s / tg 1657**). Listened in full via `qa/fullmix_preview.wav` (-16.6 LUFS at 0.8 sum, peak -1.00 dBFS, 0.11% limiter activity).
- **Viewer live:** `http://127.0.0.1:4173/p/01-cadaver-synod-short/` (`motlab edit`). Do not run `motlab render` or `motlab video` — the user exports from the viewer.
- **Deferred (requires user approval for paid TTS):** QA 18 ("Lateran" pronunciation in `audio/vo.wav` — VO untouched).

# Earlier state — 2026-11-25 08:50 (superseded by the rework task above)

**Video 1, the Cadaver Synod Short, is built and in the motlab viewer for the user's review.**
- Folder: `03 Production/01 Cadaver Synod Short/`.
- Viewer: run `motlab edit "<folder>"`. The address is http://127.0.0.1:4173/p/01-cadaver-synod-short/
- The user exports from the viewer. Never run `motlab render` or `motlab video`.

**What's in it**
- 26 scenes, 59.6 s, 1080x1920 at 30 fps.
- **Code:**
  - `scenes/lib/engine.js` is the `WA` engine.
  - `scenes/lib/shots.js` holds all 26 shots. Backups are in the scratchpad: shots_v1.js, shots_v3.js.
  - `make_pages.py` writes the scene stubs and project.json.
  - `build_timeline.py` writes scenes/lib/timeline.json from audio/vo_timing.json.
- **Audio:** `audio/vo.wav` (FameSpeak voice tZssYepgGaQmegsMEXjK, 826 credits spent), plus `audio/music.wav` and `audio/sfx.wav`.
  - music.wav and sfx.wav are built by `audio/sound.py`: everything is synthesised in numpy, except three recorded-part sounds from earshot in `audio/sfx/` (paper_ball, paper_rip, gate_metal).
  - project.json sets all three tracks to volume 0.8. motlab sums them with amix normalize=0.
  - earshot measures the full mix at −13.7 LUFS, −1.5 dBTP, and every critique metric passes except two minor ones (mono mix, a little hot at 1–3 kHz).
- **After a VO rebuild:** run `build_timeline.py`, then `make_pages.py`, then `audio/sound.py`.
- **Records:** `assets/SOURCES.md` lists all 21 Flow stills, the fonts, the voice and the sound.

**Checked:** stills of every shot, plus transitions (s09 portal → s10, s23 → s24 rotation, s26 box collapse and end card, s21 collapse).
- Fixed in the last round:
  - The portal square now fills the frame 3 f before the cut.
  - s23 no longer shows the "that summer." caption.
  - s21's rubble is drawn over the dust, so it reads dark.
  - The crumple, rips and bars are swapped for earshot's recorded-part sounds.

**Not checked:** playback at speed, and the sound by ear. Neon review was not done (no T3 tool in that session).

**Listen-by-ear moments (global s):**
| Time | Moment |
|---|---|
| 26.17 | GUILTY hit and bell |
| 27.15 | Crumple |
| 27.5 | Fire |
| 32.40 | Blade shing |
| 35.67 | Splash |
| 41.77 | Lateran collapse, crash and bell |
| 46.53 | Bars slam |
| 55.73 | Box implosion |

Also listen for the overall music bed level and the voice quality.

**Neon QA (prepared 2026-11-25 09:00):**
- Brief: `QA_HANDOFF_NEON.md`. Prompt: `qa/PROMPT_FOR_NEON.md`.
- QA pack: `qa/sheet_1.jpg`, `qa/sheet_2.jpg`, `qa/stills/` and `qa/fullmix_preview.wav`.
- Neon writes `qa/QA_REPORT_NEON.md`. Opus then applies its issues, together with any viewer notes in selection.json.

**Next:** export 1080p (the user) → Neon QA → Opus fixes → long-form version.

# Earlier state — 2026-11-25 07:10 (superseded by the block above)

**Task:** Video 1 = 60 s vertical Short, "The Cadaver Synod" (1080x1920, 30 fps), Vox/EarnEdits style per
`03 Production/Style study - Vox/STYLE_PLAYBOOK.md`. Folder: `03 Production/01 Cadaver Synod Short/`.
User rules: Flow output **x1 only**; AI = stills only; everything else in motlab code; never run motlab render/video;
never print the FameSpeak key; paid TTS only after the user approves script + voice; never touch other files in ~/Downloads.

## LATEST — 2026-11-25 10:00: rework stills DONE
All 20 stills from FLOW_PROMPTS_REWORK.md generated (x1) and downloaded at 2K (1536x2752). Surfaces in assets/surfaces/, fx plates in assets/fx/, depth stills in assets/flow_raw/ (need keying to assets/cutouts/). Logged in assets/SOURCES.md. Another session copies Flow stills over fallbacks automatically; only the charcoal procedural fallback is kept (surfaces/_procedural/). Next: key the depth stills, build per REWORK_PLAN.md.

## Update 2026-11-25 08:05
- On disk: plate_tiber_night.jpg and cut_stephen_vi.jpg, both 2K.
- User approved the script as written (PLAN.md §1). The voice is FameSpeak **tZssYepgGaQmegsMEXjK**.
- `audio/vo_build.py` builds the voiceover: one take per sentence, cached, using the §6.1 chain. Outputs:
  - audio/vo.wav at −15 LUFS
  - audio/vo_timing.json
  - scenes/lib/vo_timing.js
- 17 more stills are queued in Flow (x1 each): 7 plates, 8 cut-outs and 2 props (list in assets/SOURCES.md once downloaded).
- **To download at 2K:** open any tile → in the edit view use the thumbnail strip at the top to switch images → Download media → `find "2K Upscaled"` → click it.
- Run grab.sh mark once, download them all, then rename by Flow title.

**Done**
- `PLAN.md` (project folder) = full Sonnet plan: 142-word script, 24-shot list with frames, 20 Flow prompts
  (STYLE + CUT prefix lines), music/SFX plan. NOT yet reviewed by Opus, NOT yet approved by the user.
  Review notes to apply: plan says "tenebrist oil / Byzantine gilt" — matches the chosen Caravaggio look, keep using
  the existing prompt style; check dates (Formosus d. 4 Apr 896; synod Jan 897; Stephen strangled Jul/Aug 897;
  Theodore II Dec 897; John IX 898).
- Stills in `assets/flow_raw/`: plate_basilica_A.jpg (2K, empty hall, throne right), plate_trial_hero.jpg (2K, dead
  pope enthroned + clerics from behind). `flow_raw/1k/plate_tiber_A_1k.jpg` (768x1376 only — re-download as 2K).
- In Flow (project URL https://flow.google.com/project/53b73e96-338a-452d-a104-9570d0443fad), generated but NOT
  downloaded at 2K: "Bundle drifting on Tiber river" (Tiber plate) and Stephen VI accusing figure on grey (cut_stephen_vi).
  Also a throne-centred basilica variant.
- Voice auditions (free previews) in `audio/voice_auditions/` (6 files; IDs listed earlier in this handoff).

**Download gotcha:** the small download icon in Flow's LIST view gives only 1K (768x1376). Use: open tile → edit view
→ download icon top-right (~1402,24) → "2K Upscaled" (~1422,90). Run `assets/grab.sh mark` before, then
`assets/grab.sh <asset_id>` after (only touches files newer than the mark).

**Next steps (in order)**
1. Download Tiber + Stephen VI at 2K → `plate_tiber_night.jpg`, `cut_stephen_vi.jpg`.
2. Review PLAN.md; ask user to approve the script and pick a voice (6 auditions, or their reel voice JsrIJzhkegmrtozsL1wV).
3. Generate the remaining Flow assets from PLAN.md §3, one at a time, x1; key cut-outs with motlab `scripts/key.py`;
   log in `assets/SOURCES.md`.
4. TTS (FameSpeak, after approval) → VO chain → words.json → re-snap shot frames.
5. Build motlab scenes (shared lib: camera, halftone, vignette, captions, labels, smoke) + project.json + end card
   (Hourglass Eye vector from `refs/wicked-ages-avatar-800.png`).
6. SFX + music bed (D minor, licence logged), mix; stills + contact sheets; `motlab edit` → give the viewer URL.

# Handoff — CURRENT WORK: Video 1, Cadaver Synod Short (started 2026-11-25 07:00)

- User asked: "do the first video", chose a **60 s vertical Short** first (long-form later). Stills may come from **Google Flow** in the user's Chrome (Claude in Chrome extension). **User rule: Flow output count x1 only.**
- Project folder: `03 Production/01 Cadaver Synod Short/` (motlab layout: refs/ assets/{plates,cutouts,props,textures,art,flow_raw} audio/ scenes/ backup/ out/).
- Flow project: https://flow.google.com/project/53b73e96-338a-452d-a104-9570d0443fad . Image mode, Nano Banana 2.1, 9:16, 0 credits. Download per image: open it → download icon → "2K Upscaled" (free; 4K is paid) → lands in ~/Downloads as `<Title>_<id>_2K.jpg` (1536x2752) → move to `assets/flow_raw/`.
- Look chosen: dark baroque oil painting, Caravaggio chiaroscuro, candle/torch light, crypt black + tarnished gold (test plate `assets/flow_raw/plate_basilica_A.jpg` = good).
- Brand mark reference: `refs/wicked-ages-avatar-800.png` (Hourglass Eye: bone almond eye, gold iris, black hourglass) — redraw as vector for the end card.
- Script + shot list + asset prompts: being planned by a Sonnet Plan agent → will be saved to `01 Cadaver Synod Short/PLAN.md`.
- Steps: plan → script (user approves + voice pick) → Flow stills → key cut-outs → motlab scenes → VO/captions → music/SFX/mix → Neon review → `motlab edit`.

---

# Handoff — Vox-style study (Wicked Ages)

Last updated: 2026-11-25 (resumed on the new account; all 6 missing agents relaunched; ref2 review merged; people-motion correction written). Updated at every checkpoint, so if the session dies, resume from here. If Claude quota is out, run agents on Antigravity `claude-opus-5-5`. Read this first if you are picking the work up in a new session.

## Goal
Recreate the exact style of the three reference shorts in `Vox references/` (1.mp4 Hedy Lamarr, 2.mp4 The Scream, 3.mp4 Nolan's Odyssey; all earnedits.com After Effects promos) for Wicked Ages dark-history shorts.

Hard rules from the user:
- **No AI-generated video clips.** Every shot is rebuilt by keyframe animation / compositing from stills.
- **AI only for still creative assets** (images, cut-outs, textures, backgrounds).
- **Opus 5.5 high builds everything**: animation in code, captions, voiceover (TTS), SFX, music edit, mix.
- Models: plan on Sonnet 5.5, execute on Opus 5.5 high, **Gemini 4 Neon** (`gemini-4-neon`, provider `antigravity`, via T3 `delegate_task`) is the eyes and ears (all looking and listening). Compact at 250k.
- The user wants accuracy over speed.

## Where things are
All study output: `03 Production/Style study - Vox/`
- `ref1/ ref2/ ref3/` — rea-video breakdowns (`VIDEO.md` first, `video/*.md`, `report.html`, `shots/`, `stems/`, `sfx/`, `packaging/`, `review_tasks.json`, `review_answers.json` (empty template)).
- `ref<N>/review_answers_neon.json` + `neon_shots_ref<N>.md` — Neon shot reviews.
- `neon_ref<N>.md`, `neon_common.md` — Neon watch-and-listen reports.
- `look/` — Opus look measurement (`look_spec.md/.json`, `crops/`).
- `motion/` — Opus motion measurement (`motion_spec.md/.json`, `plots/`).
- `sound/` — Opus sound measurement (`sound_spec.md/.json`) + Neon listening (`neon_listen_ref<N>.md`, `neon_listen_common.md`).
- 0.2 s frame grids (scratch, may be gone): `/private/tmp/claude-501/-Volumes-External-Wicked-Ages/6ec6ec5a-45f6-463c-811d-e27cd7d2deb4/scratchpad/tiles/r<N>_<k>_<1|2>.jpg`. Regenerate with `rea-video tiles "<video>" --start S --end E --every 0.2 --cols 10 --cell 240 -o <file>`.

## Agent status (as of 2026-11-25, resumed after account switch)
All relaunched agents are children of T3 parent thread `cfa80afc-81cb-4d1a-8fd6-3dd67ef31fc1`. Task ids are prefixed `node:delegated-task:command%3Amcp%3A...`. Use `task_status` only after a completion arrives.
| Agent | Model | Output | Status | Task id suffix |
|---|---|---|---|---|
| Watch & listen, all 3 | Neon | `neon_ref1-3.md`, `neon_common.md` | **done** | - |
| Shot review ref2 | Neon | `ref2/review_answers_neon.json`, `neon_shots_ref2.md` | **done** | - |
| Shot review ref1 | Neon | `ref1/review_answers_neon.json`, `neon_shots_ref1.md` | **done**; Claude-verified (#2, #16, #26 = stills/stop-motion), merged + applied (77% AE, 19% real film, 0% AI video in truth; the tool's residual 3% 'AI' on #2/#26 is a halftone artefact) | `5203426a-...%3Adelegate-task%3Acadaee70-e8e6-476d-8066-4c3f8c217e8c` |
| Shot review ref3 | Neon | `ref3/review_answers_neon.json`, `neon_shots_ref3.md` | **done**; Claude verified the people shots (all static cut-outs: Neon was right, Claude's earlier read was wrong), merged + applied; the tool's residual 11% 'AI' on #14-15 is a talking-head false positive | `5203426a-...%3Adelegate-task%3A387354fa-fb18-450b-90b4-d2807a511fa0` |
| Deep listen | Neon | `sound/neon_listen_*.md` | running: ref1 + ref2 written 03:46, ref3 + common pending | `5203426a-...%3Adelegate-task%3Afe55626d-a4c8-4f66-9932-2c4cf8c38525` |
| Look (resume; reuse json+crops, write .md) | Opus claudeAgent high | `look/look_spec.md` | **done** 2026-11-25: look_spec.md written, json checked + extended (resume_2026_11_25), green-mat value fixed | `524cc947-...%3Adelegate-task%3A2ac08b03-f0ab-4742-9929-60bcc3865630` |
| Motion & edit (resume; reuse plots) | Opus claudeAgent high | `motion/motion_spec.md/.json` | **done** 2026-11-25: spec md+json written, `plots/house_curves.png` + `camera_phases_v1-3.png` added, measuring scripts copied to `motion/tools/`. Key: expoOut(.16,1,.3,1) arrivals t50≈6f/t90≈20-26f, ease-in 10-14f exits into hard cuts, mostly pull-outs, v1 posterised to 10 fps, cuts sit in speech gaps | `524cc947-...%3Adelegate-task%3A91156d2d-dc5c-49b3-b57a-e3815dab76bf` |
| Sound measurement (from scratch) | Opus claudeAgent high | `sound/sound_spec.md/.json` | **done** 2026-11-25: spec + plots + recipe §8; ref2/ref3 at 120.0 BPM, no ducking, VO about -15 LUFS, master -14 LUFS (cross-check against Neon deep listen pending) | `524cc947-...%3Adelegate-task%3A818218e1-a592-47a9-ada4-e4147350271c` |

If any of these is gone after a reset, check whether its output file exists. If it doesn't, relaunch the agent (see the resume procedure below).

**Full original briefs for the three Opus agents:** `03 Production/Style study - Vox/briefs/opus_briefs.md` (with the per-agent state and relaunch notes). The Neon briefs live in the T3 delegate threads (parent thread `cfa80afc-81cb-4d1a-8fd6-3dd67ef31fc1`). Read them with `t3_thread_read` (afterPosition -1, limit 1) if a Neon agent needs relaunching.

### Resume procedure
1. Check which output files exist (the table above). Neon agents run on Antigravity, so they may have finished after the pause.
2. Relaunch only the missing ones, writing to the same paths. Opus agents: `delegate_task` with Opus 5.5 high (claudeAgent if that account has quota, otherwise Antigravity's claude-opus-5-5). Use the brief from `briefs/opus_briefs.md` and tell each agent to reuse its partial output (look: json + crops; motion: plots).

## Fallback and shutdown (user instructions, 2026-11-25)
- **On any Claude limit error, Antigravity Gemini 4 Neon becomes the main orchestrator** so the work still finishes.
- **Watchdog = a detached shell daemon** `03 Production/Style study - Vox/briefs/watchdog_daemon.sh` (pid in `briefs/watchdog.pid`, log `briefs/watchdog.log`), started 2026-11-25 03:43. It runs no model.
  - It loops `briefs/watch.sh`.
  - On TAKEOVER it starts ONE Antigravity `gemini-4-neon` orchestrator thread via `t3 thread start --provider antigravity --model gemini-4-neon`.
  - On SHUTDOWN it shuts the Mac down.
  - The completion marker must be an exact line `STATUS: COMPLETE`.
  - Neon-as-delegate watchdogs did not work: Antigravity agents end their turn instead of looping.
  - It takes over if `03 Production/Style study - Vox/.claude_heartbeat` is older than 45 minutes and the deep listen is done (or the heartbeat is older than 3 hours).
  - Claude touches the heartbeat after every step.
  - Claude cancels the watchdog when it finishes itself.
- **When everything is done, shut down the computer** (user request): `osascript -e 'tell application "System Events" to shut down'`.
- Remaining steps:
  1. Neon deep listen: **DONE** (all four files).
  2. Sound cross-check → `sound/crosscheck.md`: **DONE** (Opus right on 120 BPM, no ducking, ref3 cut thumps; Neon right on ref2 breaths and the music stopping at the CTA). Playbook §6 amended.
  3. `STYLE_PLAYBOOK.md`: **DONE** 2026-11-25 (Sonnet 5.5 plan, saved + corrected by Claude). Sound section amended from `sound/crosscheck.md`.
  4. `SUMMARY.md` + report to the user: **DONE** (`03 Production/Style study - Vox/SUMMARY.md`; report sent).
  5. Watchdog daemon killed; STATUS complete; shutdown issued by Claude (user request).

## Findings so far (verified by Claude on frames)
- All three are **After Effects compositions**, not AI video: still images (AI-generated period plates, archival photos, painting reproductions) as cut-outs and 2.5D layers, with camera pushes, parallax slides, collage pops, smoke wipes, halftone overlay, vignettes, spotlights.
- ref2: 0–2.5 s is one shot: smoke wipe reveal onto a still AI image of Munch at an easel, slow push; kinetic type builds word by word ("What if" small white serif, "Fear" big red condensed bold serif, "could be turned into a" small, "Painting?" bold white). 4.0–5.8 s: "1892" on a lit wall with red underline → parallax slide to a cut-out Munch on sepia sky; flag, mountains, red house cut-outs pop in; yellow torn-paper label "EDVARD MUNCH" pops.
- **CORRECTION, REVISED (see the file; final: ref2 Munch #1–2/#3b = AI video, ref1 = real archival film, ref3 = NO moving footage, all static cut-outs), (Claude, frame-verified, see `03 Production/Style study - Vox/verification_people_motion.md`):** the references are NOT pure stills. Moments where a **living person moves** use moving footage: **AI image-to-video in ref2 (#1–2 Munch painting, #3b Munch gesturing) and ref3 (man at poster, Nolan with Oscar, theatre crowd, Odysseus)**, and **real archival film in ref1** (Hedy Lamarr clips, colourised WWII soldiers). Everything else is AE compositing of stills. Neon wrongly called ref2 #2 a static still, so check Neon's ref1/ref3 people-shot calls the same way. Wicked Ages substitutes: public-domain archival film, a 2.5D layered still with puppet micro-motion, or period art.
- ref2 review merged into `ref2/review_answers.json` (template backed up as `review_answers.template.json`) and applied with `apply-review --lang en`; shots 1–3 corrected by Claude.
- ref2 (Neon): signature transitions are motion-motivated (glowing white square portal expand 9.2 s / collapse 33.8 s, whip zooms across a shared canvas, rotational match cut to a green cutting mat 28.7 s, focus-blur match cut 31.8 s); a global 45° halftone overlay unifies assets.
- ref1: ~1.1 s shots; archival photos on paper, halftone, colourised WWII footage, hand-written annotations with arrows, Wi-Fi/Bluetooth UI chips, radio tower with red wave rings.
- ref3: ~0.9 s shots; cinematic stills (theatre marquee "The Galaxy", Odysseus, Nolan), italic serif captions in mid-frame, big gradient "story." word, ends on a tablet mockup on a wooden desk (earnedits page).
- Neon watch & listen (done, `neon_common.md`): all three are EarnEdits After Effects template showcases narrated by the **same crisp American female AI voice at about 152–162 WPM**. They get their polish from sub-second visual changes, physical surfaces (paper, museum walls, shadows, stop-motion), 2.5D camera moves (whip-pans, blurred foreground silhouettes, background flips), editorial italic serif captions rather than karaoke captions, and dense micro-Foley on every visual beat. **ref2 (The Scream) is the closest blueprint for Wicked Ages**: chiaroscuro gallery light, smoke reveals, crimson accents, a magnifier loupe over sources, and a tense minor-key string and piano ostinato. Add ref1's archival documents and odometer counters, and ref3's blurred foreground silhouettes, warm-to-cold mood flips and phrase-by-phrase serif captions.
- Script/timing per video: `ref<N>/video/content.md` (speech recognition, unchecked; names misspelled).

## Tools available on this machine
- `rea-video` CLI (skill `rea-video`), Python with OpenCV at `/Users/jhunlytapaya/rea-video/.venv/bin/python`.
- `motlab` 0.4.1 (video as code, no AI pictures; skill `motlab`, assets skill `motlab-assets`), Node 26, Chrome, ffmpeg.
- TTS: ElevenLabs via FameSpeak API (see skill `dark-psychology-video` → `references/narrated-reels.md`; key in `~/.config/famespeak/key`, never print it).
- EffectCraft (After Effects-style app, skill `effectcraft`) — not checked whether installed.
- Open question: **which tool generates the AI still images** (Higgsfield connector here cannot generate media). Ask the user.

## Next steps
1. Wait for / collect all agent outputs (table above).
2. ref2 + ref1 done. Claude verifies the ref3 Neon shot reviews against frames (especially people shots, see the correction), merges into `ref<N>/review_answers.json` (by "claude-opus+neon"), runs `rea-video apply-review "03 Production/Style study - Vox/ref<N>" --by claude-opus` and `rea-video summary`.
3. Cross-check Opus sound vs Neon listening; note disagreements.
4. Sonnet 5.5 Plan agent: turn all specs into one **build spec / playbook** (`03 Production/Style study - Vox/STYLE_PLAYBOOK.md`): look, motion vocabulary, type, captions, VO, SFX, music, mix, per-shot rebuild recipes without AI video, asset list, pipeline (motlab), and the dark-history brand adaptation (crypt black #16120F, bone #ECE4D4, tarnished gold #B08A3E, Cormorant Bold).
5. Deliver summary to the user; then proof-of-concept: rebuild one reference (likely ref2 or a 10 s slice) in motlab and compare side by side with `rea-video compare`.

## Sound study (research sub-agent) — DONE 2026-11-25
- Deliverables in `03 Production/Style study - Vox/sound/`: sound_spec.md, sound_spec.json, levels_timeline.png, music_tempo_acf.png, voice_spectrum_pitch.png, av_sync.png, spectrograms/.
- Scratch scripts: /private/tmp/opus-sound/v2/ (final.py, plots.py, build_json.py, recipe.json).
- Key facts: -14.3 LUFS refs, no ducking, ref2/ref3 120.0 BPM, ref2 tonal centre D, ref3 E minor, ref1 A minor ~94 BPM (weak). Recipe in sound_spec.md §8.

## Vox style study: COMPLETE (2026-11-25)
- All deliverables are written: `STYLE_PLAYBOOK.md`, `SUMMARY.md`, `sound/crosscheck.md`, the specs and the verification.
- Open questions for the user (in `SUMMARY.md` §8):
  - AI stills tool.
  - TTS voice.
  - Music source.
  - Proof-of-concept rebuild of a 10 s ref2 slice in motlab.
- Next session: start from the user's answers. Nothing is running.
STATUS: COMPLETE

## Cadaver Synod Short: Neon QA (2026-11-25)
- Neon QA is **DONE**: verdict "needs another pass", overall 5/10 (music 4, SFX 4, type 5). Report at `qa/QA_REPORT_NEON.md`. Ran on Antigravity gemini-4-neon (thought_level high). Brief: `03 Production/01 Cadaver Synod Short/QA_HANDOFF_NEON.md`.
- Output: `qa/QA_REPORT_NEON.md`.
- Task id suffix: `877eb161-6d98-4a4c-8a11-c69d6a1cf935`.
- `out/` is empty, so Neon watches the live viewer at http://127.0.0.1:4173/p/01-cadaver-synod-short/. The stills and sheets are the fallback.
- Next: Opus fixes the issues in the report.

---
## 2026-11-27 — Content slate: Shorts ideas added
`Content Plan.html` now has 40 topics (19 Shorts). Added 15 new Shorts (tagged "New" in the ledger): 13 standalone (Mummy Brown, King's Drops, mortsafes, safety coffins, cruentation, Mary Toft, Tanganyika laughter epidemic, Krakatoa, War of the Bucket, Emu War, Molasses Flood, horned helmets myth, Pope Joan) plus 2 cuts (536 AD, rats of Autun). New 4th series: "MYTH? (Shorts)". Scores are judgment estimates.

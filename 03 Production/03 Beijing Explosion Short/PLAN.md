# THE 1626 EXPLOSION THAT FLATTENED BEIJING (Wanggongchang, 1626) — Wicked Ages Short #3

**Specs:** 1080×1920, 30 fps, ~1950 f (~65.0 s), 24 shots across 19 sets.  
**Series:** *The Year the World Broke*  
**Status:** **PLAN & PROMPT SHEET READY — AWAITING USER APPROVAL** of script, TTS voice (`tZssYepgGaQmegsMEXjK`), music choice, and generated Flow 2K stills in `assets/flow_raw/`. Zero paid TTS credits spent. Zero AI video.

Read and locked against `03 Production/PRODUCTION_WORKFLOW.md` (all V1/V2 aesthetic, typography, texture, keying/slicing, C¹ transition, SenseVoice alignment, and stereo audio rules upheld). Frame numbers below are estimates at ~148 WPM overall (with documentary beat pauses) and will be re-snapped to local `sherpa-onnx` SenseVoice `words.json` / `timeline.json` once VO is approved and synthesized.

---

## 0. Core Creative & Technical Decisions

### 0.1 Visual Identity (Brand Continuity + Authentic Ming Beijing)
- **Channel continuity:** Same Caravaggio chiaroscuro oil-on-aged-panel look, crypt-black shadows (`#16120F`), bone ivory (`#ECE4D4`), tarnished gold (`#B08A3E` / `#E8C164`), and archival crimson (`#DC2E26`) accents as Videos 1 & 2.
- **Texture standard (§3.2 locked):** Zero wrinkled paper (`fibreA: 0`), zero halftone on cutouts (`cutA: 0`), ultra-fine 1 px signed cinema micro-grain (`grainA: 0.055`), ONE uniform elliptical multiply vignette, low ambient full-screen fog (`fogSoft <= 0.03`).
- **2 Cohesive Dark Surfaces only (reused from Video 1):**
  - `BG1` (`bg_dark_umber.jpg`): Year card, unburned crater, cradle cloth, meteor/gas cold beats, bookend, dry CTA.
  - `BG2` (`bg_dark_church_wood.jpg` — reads naturally as aged dark Ming rosewood desk): Beijing map card, *Ming Shilu* ledger, *Tianbian Dichao* gazette, imperial seal slam.
- **Zero European props recycled into Ming China:** European quill, iron candelabra, Byzantine censer, Gothic pillar, tallow candle, and European hooded bystanders are **not** used here. Replaced with bespoke Ming Dynasty foreground props (`fg_ming_lantern`, `fg_ming_roof_eave`, `fg_ming_pillar`, `fg_ming_oil_lamp`, `fg_ming_brush_inkstone`, `fg_pine_branch`, `fg_ming_bystanders`).

### 0.2 Reserved Crimson Discipline
- **Gold** is the default hero-word, hairline, odometer, map route, and magnifier color.
- **Crimson (`#DC2E26`)** is strictly reserved for **4 dramatic anchors** (+ the workflow-locked crimson half of the Year Card divider):
  1. `[[capital]]` (S1 hook: *"Could one unknown blast shatter an imperial capital?"*)
  2. `[[air.]]` (S6 blast flash & shockwave flare)
  3. Vermilion cinnabar imperial seal stamp (S18 public apology edict)
  4. `[[did.]]` (S22 bookend: *"The cause never did."*)
- **Zero blood, zero gore, zero corpses.** The tragedy is conveyed through shattering architecture, daylight plunging into darkness, empty silk garments drifting into mountain pines, an empty yellow silk infant swaddling cloth, and primary-source court records.

### 0.3 Signature Code-Built Set-Pieces (Zero AI Video)
1. **Single-rig continuous dolly zoom (S1→S2):** One articulated `scholar` rig smoothly scales `h: 620 → 1540` on `E.cubicInOut` in `plate_beijing_street` while `cut_mushroom_cloud` subtly looms in the distant smoke haze behind a lifting `K.inkPool` veil.
2. **Separate Sky + 7-Piece Destructible Armory Blast (S6, §7.3 pattern):** `plate_beijing_sky_morning` (pure sky, zero buildings) behind `cut_wanggongchang_armory` sliced along real roof/masonry seams into 7 mutually exclusive pieces (`roof_center`, `gate_tower`, `wing_l`, `wing_r`, `wall_l`, `wall_r`, `base_plinth`). On `"split the air"`, a radial `K.lightWash` flash + expanding shockwave ring blasts all 7 pieces outward with physics rotation, `fx_rubble`, and billowing `fog_billow` revealing pure sky behind them.
3. **Daylight → Pitch-Black Cross-Grade (S7) & Rising *Lingzhi* Mushroom Plume (S8):** Sky plate cross-grades from pale amber morning to crypt black under rolling dark smoke; `cut_mushroom_cloud` rises over `fg_ming_roof_eave` + `cut_crowd_ming_far` + `fg_ming_bystanders` (spectators at bottom edge, `sigma: 6–9`, `bright: 0.48–0.65`).
4. **Animated Beijing Blast Map (S9):** `surf_map_beijing` centered at `y = 975` (`625–1325`) with expanding gold blast radius (`~2 KM²`), dashed gold arcs to `XUANWUMEN` and `FORBIDDEN CITY`, and outlined+shadowed+gradient map labels.
5. **Flying Stone Lion over Xuanwumen (S10):** `cut_stone_lion` tumbles along a parabolic 12-fps arc over `cut_city_gate_wall` with trailing dust puffs.
6. **Shockwave-Stripped Floating Garments (S12→S13):** `prop_floating_robes` sliced into 3 independent unburned Ming garments tumbling upward through smoky sky (S12), then hanging and swaying gently on the pine boughs of `plate_xishan_hills` + `fg_pine_branch` (S13).
7. **Documentary Desk Toll Contrast & Seal Slam (S16→S18):** Shared-rail `BG2` desk glide from *Ming Shilu* (`537` brass odometer + gold magnifier loupe) to *Tianbian Dichao* (`20,000` odometer snap) to `prop_imperial_jade_seal` slamming down a vermilion cinnabar stamp.
8. **Bookend Echo (S23→S24):** `cut_mushroom_cloud` slowly thins and clears on `BG1` above a steady `fg_ming_oil_lamp` — *"Four centuries later, the smoke has cleared. The cause never did."* — then 18 f `boxcollapse` into the 100% dry CTA.

### 0.4 Inter-Set Transitions (V2 C¹ Continuous Coasting Law)
Every inter-set boundary gets a motivated, velocity-matched transition with automatic caption clearance (5–7 f lead):
- `b00` open: `fogreveal` → S1 (`street_hook`)
- `b03` S2→S3: `darkzoom` → Year Card (`year`)
- `b04` S3→S4: `smoke` push-through → S4 (`street_calm`)
- `b05` S4→S5: `pushblur` → S5 (`armory_int`)
- `b06` S5→S6: `rotwhip` (CCW) → S6 (`blast_ext`, sky + destructible armory)
- `b09` S8→S9: `blurpull` → S9 (`map_beijing` on BG2)
- `b10` S9→S10: `vwhip` (dirX) → S10 (`lion_gate`)
- `b11` S10→S11: `darkzoom` → S11 (`crater_nofire` on BG1)
- `b12` S11→S12: `vwhip` (upward wind) → S12 (`sky_robes`)
- `b13` S12→S13: `smoke` drift → S13 (`xishan_trees`)
- `b14` S13→S14: `rotwhip` (CCW) → S14 (`palace_flee`)
- `b15` S14→S15: `darkzoom` → S15 (`heir_cloth` on BG1)
- `b16` S15→S16: `blurpull` → S16–S18 (`desk_records` shared-rail on BG2)
- `b19` S18→S19: `smoke` → S19 (`theory_powder`)
- `b20` S19→S20: `vwhip` (dirX) → S20 (`theory_meteor`)
- `b21` S20→S21: `pushblur` → S21 (`theory_gas`)
- `b22` S21→S22: `darkzoom` → S22 (`bookend` on BG1)
- `b23` S22→S23: `boxcollapse` (pre 18, N 6) → S23 (`cta_end`, dry)

*(Within-set shots share continuous camera rails: S1↔S2, S6↔S7↔S8, S16↔S17↔S18.)*

### 0.5 Articulated 12-fps Rigs
| Rig | Sliced Parts | Motion / Use |
|---|---|---|
| `scholar` | `head`, `arm_l`, `arm_r`, `body` | S1–S2 hero dolly zoom (subtle head look-up + sleeves shifting in wind), S4 calm stance → sudden recoil at rumble |
| `emperor` | `head`, `arm_l`, `arm_r`, `body` | S14 Qianqing Palace hurried recoil/turn as hall shakes; S18 upper-body silhouette/shadow presence optional |
| `armory_worker` | `head`, `arm_l`, `arm_r`, `body` | S5 armory interior checking gunpowder kegs, startled glance up on rumble |
| `palace_guard` | `head`, `arm_l`, `arm_r`, `body` | S14 bracing pillar / shielding emperor |

---

## 1. SCRIPT (155 words; ~62.8 s spoken + 2.2 s CTA tail ≈ 65.0 s / 1950 f)

Convention: `/` = caption chunk break, `**word**` = gold hero, `[[word]]` = crimson hero. Cached per sentence (`p01`–`p21`) in `audio/vo/cache/`.

| ID | Words | VO & Caption Chunks | Est. Frames |
|---|---:|---|---|
| p01 | 8 | Could one **unknown blast** / shatter an imperial [[capital]]? | 3–92 |
| p02 | 2 | It / **did.** | 100–126 |
| p03 | 4 | May thirtieth, / 1626. / Beijing. *(year card carries it, captions suppressed)* | 142–196 |
| p04 | 6 | The sky was / bright and **calm.** | 210–268 |
| p05 | 9 | Then a **roar** / rolled toward / the imperial **gunpowder armory.** | 278–374 |
| p06 | 6 | A blinding flash / split the [[air.]] | 384–444 |
| p07 | 5 | Daylight / turned **pitch black.** | 456–510 |
| p08 | 10 | A court gazette / described a towering **black cloud** / above the **ruins.** | 520–620 |
| p09 | 6 | Two square kilometers / were **flattened.** | 630–695 |
| p10 | 10 | Accounts say / a **stone lion** / flew past / the **city gate.** | 706–804 |
| p11 | 7 | Stranger still, / accounts note / almost no **fire.** | 818–892 |
| p12 | 7 | The **shockwave** / left victims / **stripped** of clothes. | 904–978 |
| p13 | 10 | Miles away, / robes hung / from trees / in the **Western Hills.** | 988–1086 |
| p14 | 9 | Inside the Forbidden City, / the **emperor** / fled his **hall.** | 1100–1192 |
| p15 | 6 | His infant **heir** / did not **survive.** | 1204–1266 |
| p16 | 9 | Court records / listed **five hundred.** / Later accounts / said **twenty thousand.** | 1280–1392 |
| p17 | 7 | Emperor **Tianqi** / issued a / **public apology.** | 1404–1478 |
| p18 | 7 | Most historians / blame a / **gunpowder** accident. | 1494–1566 |
| p19 | 11 | Yet the eerie **blast** / still fuels theories: / a **meteor**, / or **gas.** | 1576–1688 |
| p20 | 11 | Four centuries later, / the smoke has cleared. / The **cause** / never [[did.]] *(bookend)* | 1706–1824 |
| p21 | 5 | Follow / Wicked Ages / for more. | 1848–1904 |

*(End card holds to ~f1950 / 65.0 s.)*

**TTS pronunciation auditions to run FIRST (before full script spend):**
- `p03`: "May thirtieth, 1626. Beijing." (verify "sixteen twenty-six" & "Beijing")
- `p17`: "Emperor Tianqi issued a public apology." (verify "Tianqi" ≈ *Tyen-chee*; use phonetic TTS text if needed while keeping `Tianqi` on screen)
- **Estimated TTS spend:** ~895 characters (~900 FameSpeak credits; requires your explicit approval before running).

### Primary-Source Verification & Firm vs. Disputed Claims
| Claim | Source & Status | How the Script Handles It |
|---|---|---|
| May 30, 1626 (~9 AM, 6th day of 5th lunar month, Tianqi year 6); bright clear morning | Firm (*Ming Xizong Shilu* & *Tianbian Dichao*) | Stated as fact; Year Card `MAY 30 · 1626 · BEIJING` |
| Underground roar, blinding flash, daylight plunged pitch black at Wanggongchang Imperial Armory | Firm (*Tianbian Dichao* & *Ming Shilu*) | Stated as fact |
| Black cloud shaped like a mushroom (*lingzhi* 靈芝) | Contemporary eyewitness gazette (*Tianbian Dichao*) | Attributed: *"A court gazette described..."* · Tag: `TIANBIAN DICHAO · 1626` |
| ~2+ km² leveled (`10,930+` collapsed rooms in *Ming Shilu*; 3–4 *li* wide in *Tianbian Dichao*) | Firm across both official & unofficial records | *"Two square kilometers were flattened."* · Tag: `10,930+ ROOMS COLLAPSED` |
| ~3,000-*jin* (~1.8 ton) stone lion from Shipuma St hurled outside Xuanwumen (Shuncheng Gate) | Contemporary gazette (*Tianbian Dichao*) | Attributed: *"Accounts say..."* · Tag: `~1.8 TON LION · XUANWUMEN` |
| Almost no fire / unburned victims stripped of clothing; robes hanging in Western Hills (*Xishan*) & Changping | Contemporary gazette (*Tianbian Dichao*, *Guoque*) | Attributed: *"accounts note..."* · Tag: `XISHAN · WESTERN HILLS` |
| Emperor Tianqi fled Qianqing Palace toward Jiaotai Palace; 7-month-old Crown Prince Zhu Cijiong died | Firm (*Ming Shilu* & court chronicles) | Stated as fact, dignified non-graphic visual |
| Death toll: **537** (*Ming Xizong Shilu*) vs. **~20,000** (later/unofficial accounts & modern estimates) | Disputed — official record likely undercounted; 20,000 likely rounded/elevated | Contrasted directly in VO + ledger odometer (`537` vs `20,000`) · Tag: `MING SHILU: 537 · ACCOUNTS: ~20,000` |
| Emperor Tianqi issued a formal imperial self-reproach edict (*zuijizhao*) and relief funds | Firm (*Ming Shilu*) | *"Emperor Tianqi issued a public apology."* · Tag: `IMPERIAL EDICT · ZUIJIZHAO` |
| Cause: accidental black-powder ignition (historical consensus) vs. meteorite airburst / natural gas (modern hypotheses) | Consensus vs. open theories | Framed clearly as consensus first, alternative theories second |

**Pinned-comment draft:** *"Official Ming court records (Ming Shilu) listed 537 dead and 10,930+ collapsed rooms, while unofficial accounts (including the contemporary Tianbian Dichao gazette) put the toll near 20,000. Most historians point to a catastrophic black-powder ignition at the Wanggongchang Armory, though the bizarre shockwave reports still spark debate."*

---

## 2. SHOT LIST (23 Shots across 18 Sets, ~1950 f)

1. **S01 (f0–100) `street_hook`:** *VO: "Could one unknown blast shatter an imperial capital?"* — `plate_beijing_street`, single live `scholar` rig (`h: 620→1010`), distant `cut_mushroom_cloud` subtly looming behind smoke veil, `fg_ming_lantern` pendulum, `fg_ming_roof_eave`. Fog reveal `b00`. R1 dolly zoom starts.
2. **S02 (f100–138) `street_hook`:** *VO: "It did."* — Same `scholar` rig continues seamlessly (`h: 1010→1540` `E.cubicInOut`), sky light darkens behind him. `darkzoom` `b03` → Year Card.
3. **S03 (f138–206) `year`:** *VO: "May thirtieth, 1626. Beijing."* — `BG1`, `fg_ming_oil_lamp`, `fg_ming_brush_inkstone`. Year Card (`─── MAY 30 ───` / `1626` / crimson+gold diamond divider / `BEIJING` / `MING DYNASTY · CHINA`). Captions suppressed. `smoke` push-through `b04`.
4. **S04 (f206–275) `street_calm`:** *VO: "The sky was bright and calm."* — `plate_beijing_street` (warm clear-morning grade), `scholar` walking calmly, `fg_ming_roof_eave`. Tag: `9:00 AM · SOUTHWEST BEIJING`. `pushblur` `b05`.
5. **S05 (f275–382) `armory_int`:** *VO: "Then a roar rolled toward the imperial gunpowder armory."* — `plate_armory_interior`, `armory_worker` rig beside `prop_gunpowder_kegs`, `fg_ming_pillar`, rising low-frequency camera shake + falling dust motes. Tag: `WANGGONGCHANG ARMORY`. `rotwhip` `b06`.
6. **S06 (f382–452) `blast_ext`:** *VO: "A blinding flash split the air."* — `plate_beijing_sky_morning` + `cut_wanggongchang_armory` (7 masonry/roof slices). On *"split the air"*, blinding radial `K.lightWash` + expanding shockwave ring + all 7 armory slices blast outward with `fx_rubble`! Camera shock jolt.
7. **S07 (f452–518) `blast_ext`:** *VO: "Daylight turned pitch black."* — Same `plate_beijing_sky_morning` rapidly cross-grades from pale gold morning to crypt black as dense `fog_billow` rolls across frame.
8. **S08 (f518–626) `blast_ext`:** *VO: "A court gazette described a towering black cloud above the ruins."* — `cut_mushroom_cloud` towers over dark sky, `cut_crowd_ming_far` (blurred midground), `fg_ming_bystanders` (heavily bokeh-blurred spectators at lower edge), `fg_ming_roof_eave`. Tag: `TIANBIAN DICHAO · 1626`. `blurpull` `b09`.
9. **S09 (f626–702) `map_beijing`:** *VO: "Two square kilometers were flattened."* — `BG2` desk, `surf_map_beijing` card centered at `y = 975` (`625–1325`), animated gold expanding blast ring on `WANGGONGCHANG`, dashed line to `FORBIDDEN CITY` & `XUANWUMEN`, `fg_ming_brush_inkstone`. Captions at `y = 470`. Tag: `10,930+ ROOMS COLLAPSED`. `vwhip` `b10`.
10. **S10 (f702–812) `lion_gate`:** *VO: "Accounts say a stone lion flew past the city gate."* — Smoky `plate_beijing_sky_morning` + `cut_city_gate_wall` (Xuanwumen lower midground) + `cut_stone_lion` tumbling in a dramatic 12-fps parabolic arc clear over the gatehouse with dust trails. Tag: `~1.8 TON LION · XUANWUMEN`. `darkzoom` `b11`.
11. **S11 (f812–898) `crater_nofire`:** *VO: "Stranger still, accounts note almost no fire."* — `BG1` (cold slate grade), `prop_charred_crater_earth`, drifting cool pale ash motes (strictly zero fire/orange glow), cold-graded `fg_ming_oil_lamp`. Tag: `UNBURNED DEBRIS`. `vwhip` upward `b12`.
12. **S12 (f898–984) `sky_robes`:** *VO: "The shockwave left victims stripped of clothes."* — Smoky dark sky + 3 independently sliced unburned Ming garments from `prop_floating_robes` swirling upward on wind arcs. Tag: `EYEWITNESS ACCOUNTS`. `smoke` `b13`.
13. **S13 (f984–1094) `xishan_trees`:** *VO: "Miles away, robes hung from trees in the Western Hills."* — `plate_xishan_hills` + `fg_pine_branch` + two sliced garments from `prop_floating_robes` draped and swaying gently from pine limbs in misty twilight. Tag: `XISHAN · WESTERN HILLS`. `rotwhip` `b14`.
14. **S14 (f1094–1198) `palace_flee`:** *VO: "Inside the Forbidden City, the emperor fled his hall."* — `plate_palace_hall`, `emperor` rig recoiling/rushing across flat floor + `palace_guard` rig bracing, `fg_ming_pillar`, swinging `fg_ming_lantern`, falling plaster dust, camera tremor. Tag: `QIANQING PALACE · 3 KM AWAY`. `darkzoom` `b15`.
15. **S15 (f1198–1274) `heir_cloth`:** *VO: "His infant heir did not survive."* — `BG1` dim cold grade, `prop_imperial_cradle_cloth` completely still, `fg_ming_oil_lamp` flickering low. Tag: `CROWN PRINCE ZHU CIJIONG · 7 MONTHS`. `blurpull` `b16`.
16. **S16 (f1274–1336) `desk_records`:** *VO: "Court records listed five hundred."* — `BG2` desk, `prop_ming_shilu_scroll`, gold magnifier loupe scanning columns, brass odometer stopping at `537`, `fg_ming_brush_inkstone`. Tag: `MING SHILU · OFFICIAL RECORD`. Shared-rail slide to S17.
17. **S17 (f1336–1398) `desk_records`:** *VO: "Later accounts said twenty thousand."* — Shared-rail pan right on `BG2` to `prop_tianbian_gazette`, brass odometer rolling sharply up to `20,000`. Tag: `UNOFFICIAL ESTIMATES · ~20,000`. Shared-rail slide to S18.
18. **S18 (f1398–1488) `desk_records`:** *VO: "Emperor Tianqi issued a public apology."* — Shared-rail glide on `BG2` to imperial decree section; `prop_imperial_jade_seal` slams down on `"public apology"`, leaving a vermilion cinnabar stamp! Tag: `IMPERIAL EDICT · ZUIJIZHAO`. `smoke` `b19`.
19. **S19 (f1488–1572) `theory_powder`:** *VO: "Most historians blame a gunpowder accident."* — `plate_armory_interior` (dim focus), `prop_gunpowder_kegs` + `prop_sulfur_saltpeter`, single warm golden spark glint, `fg_ming_oil_lamp`. Tag: `HISTORICAL CONSENSUS`. `vwhip` `b20`.
20. **S20 (f1572–1634) `theory_meteor`:** *VO: "Yet the eerie blast still fuels theories: a meteor,"* — `plate_beijing_sky_morning` (cold midnight grade), `prop_meteor_stone` streaking diagonally across frame with luminous atmospheric tail. Tag: `AIRBURST HYPOTHESIS`. `pushblur` `b21`.
21. **S21 (f1634–1698) `theory_gas`:** *VO: "or gas."* — `BG1` cold deep-earth grade, `prop_charred_crater_earth` with rising ghostly `fog_wisps` venting upward. Tag: `SUBTERRANEAN GAS THEORY`. `darkzoom` `b22`.
22. **S22 (f1698–1842) `bookend`:** *VO: "Four centuries later, the smoke has cleared. The cause never did."* — `BG1`, `cut_mushroom_cloud` gently thinning/dissolving over a faint pale horizon halo while `fg_ming_oil_lamp` burns steadily below. No tag. Captions clear 5 f before `boxcollapse` `b23` (starts f1824, 18 f).
23. **S23 (f1842–1950) `cta_end`:** *VO: "Follow Wicked Ages for more."* — `BG1`, Hourglass Eye crest, `WICKED AGES` / `FOLLOW`, 100% dry audio.

---

## 3. ASSETS SUMMARY

### 3(a). Reused Directly from Videos 1 & 2 (Zero Generation Needed)
- **Engine:** Upgraded V2 motlab engine (`scenes/lib/compose.js`, `core.js`, `camera.js`, `texture.js`, `type.js`, `rig.js`, `sets/common.js`, `tools/key.py`, `align_vo.py`, `audio/vo_build.py`, `audio/sound.py`).
- **Surfaces:** `bg_dark_umber.jpg` (`BG1`), `bg_dark_church_wood.jpg` (`BG2`).
- **FX & Universal Debris:** `fog_billow.jpg`, `fog_veil.jpg`, `fog_ground.jpg`, `fog_horizon.jpg`, `fog_wisps.jpg`, `fog_soft.jpg`, `fx_smoke_black.jpg`, `fx_rubble.png`.
- **Fonts:** `Cormorant`, `Cormorant SC`, `Cormorant Garamond`, `Playfair Display`.
- **Audio:** Reused CC0 SFX pool (`audio/sfx/` + `CREDITS.md`) + house BGM *Oak Hill* (`audio/bgm/yt_hEJNlA2J1SI.wav`, or user-chosen alternative).

### 3(b). 31 New Google Flow Stills (See `PROMPT_SHEET.md` & `assets/prompts.json`)
- **P0 — Core Hook & Blast (6):** `plate_beijing_street`, `cut_scholar_witness`, `plate_beijing_sky_morning`, `cut_wanggongchang_armory`, `cut_mushroom_cloud`, `fg_ming_lantern`
- **P1 — Plates, Map, Landmarks & Rigs (10):** `plate_armory_interior`, `plate_palace_hall`, `plate_xishan_hills`, `surf_map_beijing`, `cut_emperor_tianqi`, `cut_armory_worker`, `cut_palace_guard`, `cut_crowd_ming_far`, `cut_stone_lion`, `cut_city_gate_wall`
- **P2 — Story Props & Ming Foreground Depth (15):** `prop_gunpowder_kegs`, `prop_sulfur_saltpeter`, `prop_charred_crater_earth`, `prop_floating_robes`, `prop_imperial_cradle_cloth`, `prop_ming_shilu_scroll`, `prop_tianbian_gazette`, `prop_imperial_jade_seal`, `prop_meteor_stone`, `fg_ming_roof_eave`, `fg_ming_pillar`, `fg_ming_oil_lamp`, `fg_ming_brush_inkstone`, `fg_pine_branch`, `fg_ming_bystanders`

---

## 4. AUDIO PLAN (`audio/vo_build.py`, `audio/sound.py`)
- **VO (`-15.3 LUFS`):** FameSpeak voice `tZssYepgGaQmegsMEXjK`, cached per sentence (`p01`–`p21`), SenseVoice forced-aligned.
- **BGM (`-22.6 LUFS` post-duck):** Default option is reusing *Oak Hill* by LVKEHOUSE (consistent with Shorts #1 and #2, hushed piano breath aligned to S22→S23 `boxcollapse` into dry CTA) **OR** a user-selected CC0 / YouTube Audio Library dark atmospheric track. Dynamic dip/breath pocket right before the S6 blast (`f380–386`) and on the S15 infant-heir hush (`f1198–1274`).
- **SFX (`-24.5 LUFS`, 100% recorded CC0):** Deep subterranean rumble (S5), massive sub-bass blast + shattering masonry/timber crash (S6), eerie howling high-altitude wind (S7, S12, S13), distant thunder/bell toll (S3, S8, S15, S22), parchment/brush/odometer clicks + heavy jade seal stamp thud (S16–S18), meteor whoosh (S20), gas hiss (S21), and house pre-lapped whooshes + identical dry wood tag tick across all transitions.

---

## 5. Open Approvals Needed Before Build Starts
1. **Script & Voice approval:** Approve the 155-word script above and confirm FameSpeak voice `tZssYepgGaQmegsMEXjK` (auditioning `p03` & `p17` first) before any paid TTS credits are spent.
2. **BGM choice:** Keep house track *Oak Hill* (same as Shorts #1 & #2) or supply another track?
3. **Flow 2K Stills:** Generate the 31 stills using `PROMPT_SHEET.md` (Free 2K Upscaled, 9:16, x1) and drop them into `03 Production/03 Beijing Explosion Short/assets/flow_raw/` (or tell me when they're in `~/Downloads` / ready to ingest).

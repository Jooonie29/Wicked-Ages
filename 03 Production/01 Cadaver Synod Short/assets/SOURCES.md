# Asset sources — Cadaver Synod Short

All stills are generated in Google Flow (flow.google.com) with the Nano Banana 2.1 image model on the user's account, project "Nov 25 - 07:01". Settings: x1 output, 9:16, downloaded as "2K Upscaled" (1536x2752). The prompts are in PLAN.md §3 and the Opus review, using the Caravaggio prefix.
AI is used for these stills only. All motion, type, effects, transitions and sound are built in code (motlab).

| File (assets/flow_raw/) | Flow title | Used as |
|---|---|---|
| plate_basilica_A.jpg | Basilica interior at night | plate_lateran_hall_warm |
| plate_trial_hero.jpg | Dead pope on stone throne | Trial composite (shots 2, 9) |
| plate_tiber_night.jpg | Bundle drifting on Tiber river | Shots 17b, 18 |
| cut_stephen_vi.jpg | Pope pointing accusing finger | Shots 7, 21 (key off grey) |
| cut_formosus_enthroned.jpg | Seated pope on stone throne | Shots 2, 10 (cut-out) |
| prop_charge_manuscript.jpg | Manuscript page with wax seal | Shots 12, 25 |
| prop_portrait_frame.jpg | Framed portrait of elderly pope | Shot 5 (pendulum portrait) |
| cut_gravediggers.jpg | Two gravediggers holding tools | Shot 8 |
| cut_pallbearers.jpg | Monks carrying wooden bier | Shot 24 |
| cut_monk_bundle.jpg | Monk hauling shrouded bundle | Shot 20 |
| cut_torch_crowd.jpg | Townspeople raising fists | Shots 10, 22 |
| cut_deacon.jpg | Frightened deacon clasping hands | Shot 11 |
| cut_clerics_row.jpg | Clerics standing in a row | Shots 9, 10 (foreground) |
| cut_hand_blessing.jpg | Elderly man giving Latin blessing | Shots 16, 17 (the hand) |
| plate_peters_nave.jpg | Interior of old Saint Peter's | Shot 24 |
| plate_prison_cell.jpg | Empty medieval stone prison cell | Shot 23 |
| plate_common_grave.jpg | Open grave outside Roman walls | Shot 18 |
| plate_lateran_exterior_night.jpg | Medieval Rome night skyline | Shot 22 |
| plate_wall_portrait.jpg | Candlelit stone wall with nail | Shot 5 |
| plate_scriptorium_desk.jpg | Lit candle on writing desk | Shots 12, 14, 25 |
| plate_crypt_tomb.jpg | Empty stone crypt in moonlight | Shot 8 |

Fonts: Cormorant, Cormorant SC and Cormorant Garamond (SIL Open Font License), in assets/fonts/.
Voice: FameSpeak / ElevenLabs voice tZssYepgGaQmegsMEXjK, chosen by the user, generated on the user's account.

## Sound
- **Music** (audio/music.wav): composed and synthesised in code by audio/sound.py (D minor, 120 BPM: drone, Karplus-Strong pizzicato, saw pads). No samples, no licence.
- **Sound effects** (audio/sfx.wav): synthesised in code by audio/sound.py (whooshes, booms, bells, fire, water, crowd, stone, etc.), except three:
  - audio/sfx/paper_ball.wav, paper_rip.wav, gate_metal.wav
  - Rendered with earshot (MIT licence): `earshot make --sound <id> --seed 897`.
  - earshot builds these from CC0 recordings, so no attribution is required.


## Rework stills (2026-11-25, Google Flow, Nano Banana 2.1, 9:16, x1, free 2K)
Prompts: assets/FLOW_PROMPTS_REWORK.md (PREFIX/SURF-PREFIX + body + CUT/BLACK/SURF + TAIL).
- Surfaces → assets/surfaces/: surf_charcoal_board, surf_plaster_wall, surf_oak_desk, surf_crumpled_paper, surf_parchment, surf_slate_velvet (procedural fallback kept only for charcoal in surfaces/_procedural/; rebuild others with tools/make_textures.py --force).
- FX → assets/fx/ (copies) + flow_raw/: fx_smoke_black, fx_clouds_night.
- Depth stills → assets/flow_raw/ (to key into assets/cutouts/): fg_grass_bank, fg_weeds_edge, fg_crowd_backs, fg_cleric_row, fg_torch_arms, prop_iron_bars, prop_chain_shackle, prop_loose_parchment, surf_map_rome_porto (also in surfaces/), prop_wax_seal, fg_bank_mud, fx_rubble.

## Rework sound (2026-11-25, Openverse CC0 + earshot CC0)
- **Music** (`audio/music.wav`): built by `audio/sound.py` using the unlooped CC0 Openverse dark drone (`ov_drone_dark_sad.mp3`) layered with humanized 120 BPM orchestral CC0 percussion (`es_frame_drum`, `es_bass_drum`, `es_timpani`), sparse low-passed CC0 bronze bell harmonics, and CC0 organ cadence (`ov_organ_hit.mp3`). Starts at full level on frame 0; hard-stops at tg 1657 (55.233 s).
- **Sound effects** (`audio/sfx.wav`): built by `audio/sound.py` from 100% recorded CC0 Openverse samples + CC0 earshot samples (`es_tick_wood`, `es_clock_tick`, `es_wood_creak`, `es_gavel`, `es_chain_rattle`, `es_candle_puff`, `es_stamp`, `es_tubular_bell`, `es_church_bell`, `es_splash_big`, `es_rumble_quake`, `es_fire_whoosh`, `es_dirt_dig`, `es_rev_cymbal`, `es_bass_drum`, `es_boom_wide`, `es_frame_drum`, `es_kick_deep`, `es_timpani`, plus `paper_ball`, `paper_rip`, `gate_metal`).
- **Cut-out QA fixes:** `cut_deacon`, `cut_hand_blessing`, `cut_pallbearers`, `prop_charge_manuscript`, `cut_clerics_row` (hole-filled & defringed), `cut_gravediggers` (second crowbar removed), `cut_tiber_bundle` (cropped/feathered from `plate_tiber_night.jpg`).

### Openverse CC0 credits (copied from `audio/sfx/CREDITS.md`)
# Sound credits

Sounds found through Openverse. Keep this file with the project.

- `swinging-staff-whoosh-low-04-wav-7c74e5dc.mp3`: "Swinging staff whoosh (low) 04.wav" by Nightflame is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/Nightflame/sounds/422494 (id 7c74e5dc-2c08-4725-9b05-f97f3c42f312)
- `swinging-staff-whoosh-strong-01-wav-5da34ada.mp3`: "Swinging staff whoosh (strong) 01.wav" by Nightflame is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/Nightflame/sounds/422506 (id 5da34ada-db25-4437-ab21-0bf3afac2b93)
- `cardboard-slide-01-wav-670af1b2.mp3`: "Cardboard_Slide_01.wav" by BenDrain is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/BenDrain/sounds/487850 (id 670af1b2-119c-4442-9f19-dbd37d973df3)
- `swosh-08-flac-stick-cutting-air-c13b364e.mp3`: "swosh-08.flac - 'stick cutting air'" by qubodup is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/qubodup/sounds/59995 (id c13b364e-9ee9-40a5-a8f7-2ee14af565d3)
- `whip03-wav-d3884069.mp3`: "whip03.wav" by snowflakes is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/snowflakes/sounds/72191 (id d3884069-9894-4d58-90a3-2a5200c607a9)
- `swosh-swoosh-whoosh-air-sound-free-high--f1dc6045.mp3`: "Swosh swoosh whoosh air sound, free, high quality" by qubodup is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/qubodup/sounds/60026 (id f1dc6045-7965-41de-87f8-4731d2583fd2)
- `ui-series-hollow-pop-2485943f.mp3`: "UI Series: Hollow pop" by brandondelehoy is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/brandondelehoy/sounds/333428 (id 2485943f-8c26-4537-a7c1-048f21a8ef86)
- `ui-button-click-d3ab488b.mp3`: "UI Button Click" by benzix2 is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/benzix2/sounds/467951 (id d3ab488b-dee1-4c40-89ab-67837664b616)
- `sharpclick-wav-2ef31e37.mp3`: "SharpClick.wav" by TriqyStudio is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/TriqyStudio/sounds/653369 (id 2ef31e37-b8ca-46c7-9399-54edddcda289)
- `thud-wav-a2721242.mp3`: "thud.wav" by OtisJames is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/OtisJames/sounds/215162 (id a2721242-e1b3-40a3-a554-db0416da8f3c)
- `dullthud-wav-8ca01a13.mp3`: "DullThud.wav" by TriqyStudio is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/TriqyStudio/sounds/653370 (id 8ca01a13-232d-4cc9-a5d4-bc77f77418e2)
- `whump-fa3fec30.mp3`: "Whump" by DasWaff is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/DasWaff/sounds/724653 (id fa3fec30-76a3-4e26-8a7e-1aff23901805)
- `58-caida-roca-grande-wav-af691f62.mp3`: "58 Caida Roca Grande.wav" by checholio is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/checholio/sounds/443845 (id af691f62-017b-491a-b940-35e333346692)
- `single-big-impact-large-creature-jumping-7b98e27d.mp3`: "single big impact, large creature jumping down.wav" by vestibule-door is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/vestibule-door/sounds/669714 (id 7b98e27d-d0f6-4017-982f-1da3b5b233b6)
- `church-bell-wav-f6ea7db2.mp3`: "Church Bell.wav" by MVMTech is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/MVMTech/sounds/569356 (id f6ea7db2-8c9c-4677-b26d-d72e4a0370f0)
- `single-organ-hit-aif-e53ea555.mp3`: "Single Organ Hit.aif" by TicAshfield is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/TicAshfield/sounds/245705 (id e53ea555-b258-4bb4-9509-c7a12a80dc5a)
- `lightclunk1-wav-d53c7880.mp3`: "LightClunk1.wav" by BMacZero is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/BMacZero/sounds/94129 (id d53c7880-7145-4c84-9320-a813b6943567)
- `unsheath-sword-wav-7c17208f.mp3`: "unsheath_sword.wav" by Qat is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/Qat/sounds/107589 (id 7c17208f-78df-4689-be1f-fcd4bb777d5c)
- `unsheathing-sword-slow-dramatic-wav-a3a079c5.mp3`: "Unsheathing sword, slow, dramatic.wav" by mht23SD is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/mht23SD/sounds/707339 (id a3a079c5-fd12-4246-993b-a8b599ae854f)
- `scraping-stone-f358a382.mp3`: "Scraping Stone" by dslrguide is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/dslrguide/sounds/321488 (id f358a382-d602-488e-bcda-41bb95d3876c)
- `footsteps-mud-single-01-wav-c1fd1460.mp3`: "Footsteps_Mud_Single_01.wav" by BenDrain is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/BenDrain/sounds/488077 (id c1fd1460-5149-4d7f-aafc-9dadbfce368c)
- `s11-22-courtroom-pre-trial-murmuring-wav-09911904.mp3`: "S11-22 Courtroom pre-trial murmuring.wav" by craigsmith is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/craigsmith/sounds/675054 (id 09911904-abc1-4aa4-af0c-883edd149c3d)
- `r26-02-excited-agitated-crowd-approaches-ef85e3a7.mp3`: "R26-02-Excited Agitated Crowd Approaches.wav" by craigsmith is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/craigsmith/sounds/486196 (id ef85e3a7-df44-49b9-8270-6047ee6a227d)
- `pencil-writing-on-paper-7-strokes-a72fa632.mp3`: "Pencil writing on paper (7 strokes)" by ani_music is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/ani_music/sounds/632476 (id a72fa632-2128-4d08-a606-80d91c0dc10d)
- `pencil-writing-on-paper-1-stroke-take-a-775f0f32.mp3`: "Pencil writing on paper (1 stroke, Take A)" by ani_music is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/ani_music/sounds/632473 (id 775f0f32-0373-4cec-86d5-9feabfdb186e)
- `unfold-a-map-c8b2f4e5.mp3`: "Unfold a map" by Breviceps is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/Breviceps/sounds/447931 (id c8b2f4e5-3f6b-4f89-b9f9-54dd48f2d303)
- `fire-crackling-3c5c59e2.mp3`: "Fire Crackling" by AntumDeluge is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/AntumDeluge/sounds/188038 (id 3c5c59e2-5bc8-4431-be4a-800a3a5a872b)
- `cig-extinguish-wav-75e910b5.mp3`: "cig_extinguish.wav" by the_semen_incident is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/the_semen_incident/sounds/155660 (id 75e910b5-d87c-47c5-a680-85251e93c62e)
- `heavy-cloth-rustle-wav-bac8be74.mp3`: "heavy cloth rustle.wav" by jacobzeier is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/jacobzeier/sounds/163164 (id bac8be74-4443-4bfe-8bd5-57ee577629ea)
- `rock-in-water-splash-plop-3-aif-195a9550.mp3`: "Rock In Water Splash-Plop 3.aif" by jc144940 is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/jc144940/sounds/178732 (id 195a9550-3571-44c2-91e8-32a491f2a405)
- `water-splash-1-01a02943.mp3`: "water splash 1" by swordofkings128 is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/swordofkings128/sounds/398038 (id 01a02943-cfac-45a4-9126-0c6d7e1f2488)
- `river-flow-afe33079.mp3`: "River flow" by Duasun is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/Duasun/sounds/462666 (id afe33079-485a-4ecf-ac4e-051b8a9011c4)
- `windynight-wav-73e77bcc.mp3`: "windynight.wav" by j1987 is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/j1987/sounds/106134 (id 73e77bcc-f563-4ef9-9b3f-f929d0051145)
- `barcelona-cathedral-del-mar-indoor-ambia-fafd6bd1.mp3`: "Barcelona Cathedral del Mar indoor ambiance" by Nimlos is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/Nimlos/sounds/524630 (id fafd6bd1-660b-44a8-b463-bfc676adf9aa)
- `deep-ambient-rumble-90781347.mp3`: "Deep Ambient Rumble" by IanStarGem is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/IanStarGem/sounds/269592 (id 90781347-6e98-4721-9ca1-2beac85d51d7)
- `dark-sad-mood-fantasy-sounds-drones-atmo-9b9211ab.mp3`: "Dark Sad Mood Fantasy Sounds Drones Atmo Amb Soundscape Cinematic Surround.wav" by szegvari is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/szegvari/sounds/638159 (id 9b9211ab-6253-43b8-b446-9d565ee6abef)
- `creepy-sadness-749d8bad.mp3`: "creepy sadness" by burning-mir is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/. Source: https://freesound.org/people/burning-mir/sounds/181222 (id 749d8bad-1ff9-43b2-bcb4-015ebe5988c7)

## V2 Polish & Continuity Pass Assets (2026-11-26)
- **Two cohesive dark textured backgrounds (`assets/surfaces/`):**
  - `bg_dark_umber.jpg` (1536×2752): upscaled & canvas-tooth graded from the user-supplied dark umber church backdrop (`016df881a4b4a6c7376efddbc573e22d.jpg`).
  - `bg_dark_church_wood.jpg` (1536×2752): deep espresso-walnut church oak graded from `surf_oak_desk.jpg` to harmonize with `bg_dark_umber.jpg`.
  - Retired from full-frame role: `surf_plaster_wall`, `surf_charcoal_board`, `surf_parchment`, `surf_slate_velvet`, `surf_crumpled_paper`, `surf_oak_desk`.
- **Six photographic fog overlays (`assets/fx/`):** extracted and black-floor calibrated (1600 px wide) from user-supplied `/Users/jhunlytapaya/Downloads/Resource-Boy-Fog-Textures.zip` (`fog_billow.jpg` ← 179.jpg, `fog_veil.jpg` ← 13.jpg, `fog_ground.jpg` ← 151.jpg, `fog_horizon.jpg` ← 135.jpg, `fog_wisps.jpg` ← 162.jpg, `fog_soft.jpg` ← 01.jpg).
- **Six articulated multi-part 12-fps cut-out rigs (`assets/cutouts/rig/`, metadata in `rig_meta.json`):** sliced with inpainted joints and feathered edges from the existing Flow cut-outs (`deacon`, `stephen`, `formosus`, `gravediggers`, `monk`, `hand` including `hand_base.png`, `hand_base_cut.png`, `hand_fingers.png`, `hand_fingers_dark.png`).

## V4 Closing Ending & Sync Pass (2026-11-26)
- **Additional VO closing line (`p20b`, 67 FameSpeak credits, voice `tZssYepgGaQmegsMEXjK`):** *"The verdict was erased, yet history never forgot the Cadaver Synod."* (all 21 existing lines reused from `audio/vo/cache/` at 0 credits; `audio/vo.wav` rebuilt to 63.27 s, total video 64.47 s / 1934 frames).
- **Acoustic forced alignment:** Local `sherpa-onnx` SenseVoice model (`build_timeline.py`) used for true per-word timestamps on all 22 isolated VO clips (`p01..p20b, p21`), re-snapping all 58 captions and 128 SFX/music cues (`audio/sound.py`).
- **Main BGM (`audio/music.wav`):** User-supplied track `Mystery & Crime Background Music For Films and Videos | Oak Hill | LVKEHOUSE` (`https://www.youtube.com/watch?v=hEJNlA2J1SI`, downloaded to `audio/bgm/yt_hEJNlA2J1SI.wav`, 48 kHz stereo, leveled to `-22.6 LUFS` with gentle musical contour, `-2.5 dB` vocal pocket & `-3 dB` sidechain ducking under VO, releasing smoothly over `0.80 s` at `60.40 s` inside the track's own hushed `60.0 s` piano stillness).
- **User-generated clean flat-floor basilica & trial chamber plates (2026-11-26, 2× Lanczos-upscaled to 1536×2752, raw copies in `assets/flow_raw/`):**
  - `assets/plates/plate_lateran_clean.jpg` (from `flow_raw/plate_lateran_clean_user.png`): Symmetrical stair-free Lateran Basilica nave with Cosmatesque mosaic floor & candlelit colonnade; used in `HALL1` (`s01–s03`), `STEPHEN` (`s07`), and `HALL2_EN` (`s09`).
  - `assets/plates/plate_trial_chamber_clean.jpg` (from `flow_raw/plate_trial_chamber_clean_user.png`): Empty vaulted Romanesque trial chamber with flat flagstone floor & twin iron wall torches; used in `HALL2_TR` (`s10_trial`, `s11_deacon`), fully retiring `plate_basilica_A.jpg` and `plate_trial_hero.jpg`.
- **Separated `s21_collapse` Sky + 6-Piece Collapsing Basilica & 6 Foreground Depth Props (2026-11-26, user Flow 2K renders archived in `assets/flow_raw/`):**
  - `assets/plates/plate_lateran_sky_night.jpg`: Pure moonlit stormy Roman sky & distant hills (`s21_collapse`).
  - `assets/cutouts/cut_lateran_basilica.png` + 6 jagged masonry collapse slices in `assets/cutouts/basilica/bas_{tower_top,tower_mid,pediment_l,pediment_r,left_wing,portico}.png` (`basilica_meta.json`): Independent architectural collapse over pure night sky in `s21_collapse`.
  - Keyed shallow-DOF foreground props in `assets/cutouts/`: `fg_candelabra.png` (`s01–03, s07, s09, s11`), `fg_incense_censer.png` (`s01–02, s09, s24`), `fg_stone_pillar.png` (`s01–03, s07, s09–11, s24`), `fg_quill_inkwell.png` (`s12–15, s25`), `fg_tallow_candle.png` (`s04–06, s12–17, s25`), and `fg_bystanders_reburial.png` (`s24_reburial`, 0:49–0:52).

# Asset sources — The Town That Couldn't Stop Dancing (Short #2)

All 36 stills were generated in Google Flow (flow.google.com) with the Nano Banana 2.1 image model on the user's account, project https://flow.google.com/project/b6b0d941-4cae-4c01-b204-4790e4bc9b37, on 2026-11-27. Settings: x1 output, 9:16, downloaded as the free "2K Upscaled" size (1536x2752). Full prompts are in `assets/prompts.json`.
AI is used for these stills only. All motion, rigs, type, transitions and sound are built in code (motlab). Grey-studio stills were keyed with `tools/key.py`.

| Raw (assets/flow_raw/) | Used file | Used in |
|---|---|---|
| plate_lane_dusk.jpg | plates/plate_lane_dusk.jpg | S1-2, S4-5, S7-8, S16, S20 (lane plate) |
| plate_market_square.jpg | plates/plate_market_square.jpg | S11-13, S14, S23 (market square) |
| plate_guildhall_interior.jpg | plates/plate_guildhall_interior.jpg | S10 (council hall) |
| plate_shrine_chapel.jpg | plates/plate_shrine_chapel.jpg | S18, S25 (Saverne shrine) |
| surf_map_alsace.jpg | surfaces/surf_map_alsace.jpg | S17 (route map) |
| cut_troffea.jpg | cutouts/cut_troffea.png | S1-6, S21 (hero rig) |
| cut_dancer_a.jpg | cutouts/cut_dancer_a.png | crowd rig (baked) |
| cut_dancer_b.jpg | cutouts/cut_dancer_b.png | crowd rig (baked) |
| cut_dancer_c.jpg | cutouts/cut_dancer_c.png | crowd rig (baked) |
| cut_drummer.jpg | cutouts/cut_drummer.png | S11-13 (rig) |
| cut_piper.jpg | cutouts/cut_piper.png | S11-13 (rig) |
| cut_physician.jpg | cutouts/cut_physician.png | S9 (rig) |
| cut_council_pair.jpg | cutouts/cut_council_pair.png | S10 |
| cut_wagon.jpg | cutouts/cut_wagon.png | S16 (rig) |
| prop_wooden_stage.jpg | props/prop_wooden_stage.png | prop on BG1/BG2 or plate |
| prop_vitus_statue.jpg | props/prop_vitus_statue.png | prop on BG1/BG2 or plate |
| prop_red_shoes_pair.jpg | props/prop_red_shoes_pair.png | prop on BG1/BG2 or plate |
| prop_red_shoe_single.jpg | props/prop_red_shoe_single.png | prop on BG1/BG2 or plate |
| prop_wheat_sheaf.jpg | props/prop_wheat_sheaf.png | prop on BG1/BG2 or plate |
| prop_handbell.jpg | props/prop_handbell.png | prop on BG1/BG2 or plate |
| prop_rye_ergot.jpg | props/prop_rye_ergot.png | prop on BG1/BG2 or plate |
| fg_hanging_lantern.jpg | cutouts/fg_hanging_lantern.png | foreground depth prop |
| fg_barrel_crates.jpg | cutouts/fg_barrel_crates.png | foreground depth prop |
| fg_timber_eave.jpg | cutouts/fg_timber_eave.png | foreground depth prop |
| fg_iron_shop_sign.jpg | cutouts/fg_iron_shop_sign.png | foreground depth prop |
| fg_cobble_straw_edge.jpg | cutouts/fg_cobble_straw_edge.png | foreground depth prop |
| fg_broken_cart_wheel.jpg | cutouts/fg_broken_cart_wheel.png | foreground depth prop |
| fg_empty_baskets.jpg | cutouts/fg_empty_baskets.png | foreground depth prop |
| fg_guild_banner.jpg | cutouts/fg_guild_banner.png | foreground depth prop |
| fg_votive_candles.jpg | cutouts/fg_votive_candles.png | foreground depth prop |
| fg_cave_rock_edge.jpg | cutouts/fg_cave_rock_edge.png | foreground depth prop |
| cut_crowd_far_row.jpg | cutouts/cut_crowd_far_row.png | S7-8, S13 (back row) |
| prop_city_wax_seal.jpg | props/prop_city_wax_seal.png | prop on BG1/BG2 or plate |
| prop_council_ledger.jpg | props/prop_council_ledger.png | prop on BG1/BG2 or plate |
| prop_aspergillum.jpg | props/prop_aspergillum.png | prop on BG1/BG2 or plate |
| prop_wooden_crosses.jpg | props/prop_wooden_crosses.png | prop on BG1/BG2 or plate |

## Reused from Video 1 (01 Cadaver Synod Short, same sources as listed there)
- Surfaces: `bg_dark_umber.jpg` (BG1), `bg_dark_church_wood.jpg` (BG2).
- Cut-outs: `fg_bystanders_reburial`, `fg_candelabra`, `fg_incense_censer`, `fg_quill_inkwell`, `fg_stone_pillar`, `fg_tallow_candle`, `prop_charge_manuscript`; props `prop_loose_parchment`, `prop_wax_seal`.
- FX: `fx/fog_*.jpg`, `fx/fx_smoke_black.jpg`.

Fonts: Cormorant, Cormorant SC, Cormorant Garamond and Playfair Display (SIL Open Font License), in assets/fonts/.
Voice: FameSpeak / ElevenLabs voice tZssYepgGaQmegsMEXjK, chosen by the user, generated on the user's account.

## Sound
All audio tracks are 48 kHz 16-bit WAV built by `audio/sound.py` (calibrated to `project.json`'s 0.8 + 0.8 + 0.8 amix sum):

- **Voiceover (`audio/vo.wav`):** −15.4 LUFS, FameSpeak voice `tZssYepgGaQmegsMEXjK`, cached per sentence in `audio/vo/cache/`, aligned with local `sherpa-onnx` SenseVoice (`align_vo.py` → `audio/words.json`, `tools/build_timeline.py` → `scenes/lib/timeline.json`).
- **Main BGM (`audio/music.wav`, stereo, −22.6 LUFS post-duck):** Same track as Video 1 — *Oak Hill* by LVKEHOUSE (`https://www.youtube.com/watch?v=hEJNlA2J1SI`, `audio/bgm/yt_hEJNlA2J1SI.wav`, 48 kHz stereo). Processed in `audio/sound.py` with `hp 35 Hz`, `-2.5 dB` vocal presence pocket, smooth musical contour (including a `-3 dB` dramatic breath pocket across the S14 freeze/plank crash), `-3.2 dB` VO sidechain ducking, and a `0.80 s` release finishing cleanly inside its `61.0–61.9 s` hushed piano breath right into `b28 boxcollapse` and the 100% dry CTA (`f1864` / `62.13 s`). *(Note: verify channel monetisation licence for Oak Hill as flagged in `PLAN.md` §4.2.)*
- **SFX (`audio/sfx.wav`, −24.6 LUFS, 164 cues):** 100% recorded CC0 Openverse (Freesound) + `earshot` CC0 Foley recordings reused from Video 1's kit in `audio/sfx/`. Full per-file creator names, titles, CC0 1.0 licences, and source URLs are preserved in `audio/sfx/CREDITS.md`.
- **Full mix preview (`qa/fullmix_preview.wav` / `.mp3`):** −13.7 LUFS, true sample peak −1.08 dBFS (`0.20%` soft lookahead limiter activity, deepest −2.8 dB), ear-checked end-to-end.

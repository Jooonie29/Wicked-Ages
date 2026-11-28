# Sources & Attribution — Short #3: The 1626 Explosion That Flattened Beijing (Wanggongchang, 1626)

## 1. Visual Assets (31 Google Flow 2K Stills + Reusable V1/V2 Kit)
- **Generator:** Google Flow (Nano Banana 2.1, 9:16, x1, Free 2K Upscaled `1536×2752`), provided by user via `/Users/jhunlytapaya/Downloads/Archive.zip`, extracted & mapped into `assets/flow_raw/`. **Zero AI video.**
- **Plates (`assets/plates/`):** `plate_beijing_street.jpg`, `plate_beijing_sky_morning.jpg`, `plate_armory_interior.jpg`, `plate_palace_hall.jpg`, `plate_xishan_hills.jpg`.
- **Map (`assets/surfaces/`):** `surf_map_beijing.png` (cropped & margin-cleaned from Flow 2K still).
- **Articulated 12-fps Rigs (`assets/cutouts/rig/`, `rig_meta.json`):** `scholar` (`cut_scholar_witness`), `emperor` (`cut_emperor_tianqi`), `armory_worker` (`cut_armory_worker`), `palace_guard` (`cut_palace_guard`).
- **Destructible 7-Piece Armory (`assets/cutouts/armory/`, `armory_meta.json`):** `cut_wanggongchang_armory` partitioned along jagged masonry & tile seams into `tower_top`, `tower_mid`, `roof_l`, `roof_r`, `wing_l`, `wing_r`, `gate_arch`.
- **Landmarks, Blast & Story Props (`assets/cutouts/`, `assets/props/`):** `cut_mushroom_cloud`, `cut_stone_lion`, `cut_city_gate_wall`, `cut_crowd_ming_far`, `prop_gunpowder_kegs`, `prop_sulfur_saltpeter`, `prop_charred_crater_earth`, `prop_floating_robes` (sliced into `prop_robe_indigo`, `prop_robe_tunic`, `prop_robe_cap`), `prop_imperial_cradle_cloth`, `prop_ming_shilu_scroll`, `prop_tianbian_gazette`, `prop_imperial_jade_seal`, `prop_meteor_stone`.
- **Authentic Ming Foreground Depth Props (`assets/cutouts/`):** `fg_ming_lantern`, `fg_ming_roof_eave`, `fg_ming_pillar`, `fg_ming_oil_lamp`, `fg_ming_brush_inkstone`, `fg_pine_branch`, `fg_ming_bystanders`.
- **Reused from V1/V2 kit:** `bg_dark_umber.jpg` (`BG1`), `bg_dark_church_wood.jpg` (`BG2`), 6 photographic Resource Boy fog plates (`fog_billow/veil/ground/horizon/wisps/soft.jpg`) + `fx_smoke_black.jpg` + `halftone_paper.jpg`, `fx_rubble.png`.

## 2. Fonts (`assets/fonts/`, SIL OFL)
- `Cormorant`, `Cormorant SC` (lining numerals), `Instrument Serif`, `Instrument Sans`, `Playfair Display` (local WOFF2).

## 3. Audio
- **Voiceover (`audio/vo.wav`, `-15.3 LUFS`):** ElevenLabs via FameSpeak API, voice ID `tZssYepgGaQmegsMEXjK`, per-sentence cached in `audio/vo/cache/` (976 total credits including `p03` & `p17` pronunciation auditions; 0 credits on pacing tighten), aligned via local `sherpa-onnx` SenseVoice (`align_vo.py` → `audio/words.json`).
- **BGM (`audio/music.wav`, `-22.6 LUFS` stereo post-duck):** *Oak Hill* by LVKEHOUSE (`audio/bgm/yt_hEJNlA2J1SI.wav`, same stereo track as Shorts #1 & #2; verify channel monetization license before publishing). Releases smoothly over `0.80 s` inside its `61.0–61.95 s` hushed piano breath before the 100% dry CTA (`62.67 s`).
- **SFX (`audio/sfx.wav`, `-24.5 LUFS`, 100 cues):** 100% recorded CC0 Openverse + `earshot` CC0 Foley recordings copied from V2 kit; full track-level CC0 attribution lives in `audio/sfx/CREDITS.md`.
- **Full 0.8-sum Mix (`qa/fullmix_preview.wav` / `.mp3`):** `-13.6 LUFS`, peak `-1.08 dBFS` (`0.17%` limiter activity, deepest `-4.0 dB`). Ear-checked end-to-end.

## 4. Historical Primary Sources Referenced
- *Ming Xizong Shilu* (明熹宗實錄, *Veritable Records of the Ming*): official tally (`10,930+` rooms collapsed, `537` official deaths), Tianqi Emperor's escape from Qianqing Palace, death of infant Crown Prince Zhu Cijiong, imperial self-reproach edict (*zuijizhao*).
- *Tianbian Dichao* (天變邸抄, *Official Gazette of the Heavenly Calamity*, 1626): clear morning sky, underground roar, blinding flash, pitch-black daylight, towering dark cloud, ~2+ km² devastation, ~3,000-*jin* (~1.8 ton) stone lion hurled past Xuanwumen, lack of widespread fire, shockwave-stripped garments found in the Western Hills (*Xishan*).

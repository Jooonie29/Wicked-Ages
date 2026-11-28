# Sound cross-check: Opus measurements vs Neon listening

Claude Opus 5.5, 2026-11-25.

**Sources**
- Opus: `sound_spec.md` / `.json` (measured).
- Neon: `neon_listen_ref1.md`, `neon_listen_ref2.md`, `neon_listen_ref3.md`, `neon_listen_common.md` (by ear, every stem and every candidate clip).

**Method.** Where the two disagreed, Claude re-measured independently with numpy-only scripts. The scripts used spectral-flux autocorrelation for tempo and 20 ms RMS plus a high-frequency ratio for breaths. They used sub-band envelopes against the kick grid for the thumps, and per-second stem levels for the music ending. Measured values outrank impressions unless the re-measurement backs the ear.

## Verdict table

| # | Claim | Opus (measured) | Neon (ear) | Verdict | Evidence (independent re-check) |
|---|---|---|---|---|---|
| 1 | ref2 tempo | **120.0 BPM** | 90–92 BPM, with a "doubled 16th synth-bass motor" | **Opus right** | Flux ACF on `ref2/stems/music.wav`: **0.232 at 120 BPM** against 0.110 at 90 and 0.089 at 180. A comb search over 60–200 BPM peaks at 119.5–120.5. |
| 2 | ref3 tempo | 120.0 BPM | 120–122 BPM | **Agree: 120** | ACF 0.273 at 120, comb peak at 60/120 (half/whole) |
| 3 | ref1 tempo | no stable grid, ~94 BPM | ~85–92 BPM, rubato, no percussion | **Agree: no grid** | ACF flat (0.10–0.15 everywhere); a weak 92–96 candidate |
| 4 | Ducking | none; the bed is static | "subtle dynamic control"; the bed "blooms" in pauses | **Opus right**; Neon's "no harsh pumping" agrees | Opus gap test: no consistent rise in the gaps, and every bloom lines up with an SFX |
| 5 | Breaths in the VO | none (no breaths in −38 dB pauses) | ref1 removed, **ref2 clearly kept**, ref3 mixed | **Neon right** | Vocals stems, pauses ≥0.2 s containing HF-rich noise 20–45 dB under speech: **ref2 10 of 14 pauses (peaks −25 to −27 dB re speech)**, ref3 1 of 5, ref1 none (it has no pauses ≥0.2 s at all) |
| 6 | Music under the CTA (ref2) | drops 10–20 dB under the CTA | stops cleanly at ~36.5 s; the CTA plays dry | **Agree; Neon's wording is more exact** | Music stem: −15.7 dBFS at 36 s, **−35.6 at 37 s**, then −40 to −59 by 42 s |
| 7 | Music end (ref1) | not stated | fades early at ~27.5–29 s | **Partly** | Music stem −27 to −32 through 22–27 s, a spike at 28 s (an SFX in the stem), −29 to −30 at 29–30 s, **−42.6 at 31 s**. Possibly CTA SFX left in the stem. A fade before the last second is certain. |
| 8 | Music end (ref3) | ends on the last word, final 0.3 s at −25 LUFS | continues through the CTA | **Agree** | none needed |
| 9 | ref3 "sub thumps" (13 events) | real SFX on cuts | `sfx_01` ×7 are **music kick-drum leaks** | **Opus right** | On the kick grid (phase 0.28 s, 0.5 s period) the listed thumps sit **60–220 ms off the beat** and are **6–15 dB louder** than typical kicks (median −22 dBFS sub). They also land 0–5 f before cuts. Effects-stem sub energy at ordinary beats has a median of −66 dBFS. These are cut hits, not leaks. |
| 10 | SFX density | 41–49 per minute (26 / 29 / 19 events) | ref2 has the densest Foley; ref3 is sparse | **Agree** (Opus counts are lower bounds, see the spec) | none needed |
| 11 | Same TTS voice in all three | yes | yes | **Agree** | Spectra overlap and f0 medians match (Opus) |
| 12 | Pace | 156.8 / 151.6 / 154.4 WPM overall | ~155–165 / 150–155 / 155–160 | **Agree** | none needed |
| 13 | ref2 music genre | tense chamber/trailer ostinato (piano/strings), anchored on D | dark electronic noir: pulsing synth-bass, pads, crystalline arp, sub-drop | **Unresolved; no effect on the build** | Both hear a D-centred minor ostinato with swells and a climax hit at ~34 s. The timbre is a matter of taste. Wicked Ages uses an organic dark variant either way. |
| 14 | Climax riser + sub drop (ref2 ~31.8–34.0 s) | swells into transitions; implosion on the box collapse | riser 31.8–33.9, sub drop at 34.0 | **Agree** | Box collapse f1014–1032 (33.8–34.4 s) |
| 15 | ref2 label ticks | one reused 2 kHz tick | one reused hollow wooden/UI pop-click, also at 7.6 s and 15.8 s (missed by the detector) | **Agree**; Neon adds the 2 missing first hits | none needed |
| 16 | Key | ref2 D (mode unresolved), ref3 E minor | ref2 D minor, ref3 F major / D minor pentatonic | **ref2 D: agree.** ref3: keep the measured E minor | Chroma plus CQT bass (Opus). Neon's key is an impression. |

## What changes in the build (applied to STYLE_PLAYBOOK.md §6)

1. **Tempo stays 120 BPM** (15 f per beat at 30 fps). Cuts follow words, not beats, so a slower 88–95 BPM dark bed (Neon's preference) is acceptable if a track fits better. 120 is the reference value.
2. **Breath policy:** the ref2 blueprint keeps soft TTS inhales about 25 dB under speech. Keep breaths at −25 to −30 dB re speech, or gate them for a tighter ref1 feel. Never leave them at full level.
3. **Music ends with the story.** The bed stops, or drops about 20 dB within 0.5–1 s, when the payoff line ends. The end card or CTA plays dry, or on a drone tail. ref3 (the comedy reference) is the exception.
4. **No ducking**, as before.
5. **Count the ref3 cut thumps as SFX.** A sub thump on cuts is part of the house sound.
6. **Neon's three-tier SFX layering** adds to the palette:
   - Movement glue: whooshes and parchment slides.
   - Text punctuation: one dry tick per label list, typewriter or quill ticks, a clockwork ratchet for year jumps.
   - 1–3 hero Foley moments per short.

   Dark-history swaps: quill on parchment, a parchment slide on oak, a brass clockwork ratchet, a wax-seal thud, a church bell, fire and chains. **Avoid the playful bubble-pop.**

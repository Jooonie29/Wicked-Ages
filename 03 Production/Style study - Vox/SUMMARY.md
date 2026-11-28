# Vox-style study: summary

Wicked Ages, 2026-11-25.

**What was studied.** Three reference shorts in `Vox references/`:
- 1.mp4 Hedy Lamarr, 32 s.
- 2.mp4 The Scream, 42 s.
- 3.mp4 Nolan's Odyssey, 27 s.

**How.** The rea-video breakdown, plus several specialists:
- **Look:** Opus 5.5 high.
- **Motion:** Opus 5.5 high.
- **Sound:** Opus 5.5 high, plus Gemini 4 Neon listening to every stem.
- **Shot reviews:** Neon watched, then Claude verified against the frames.
- **Playbook:** planned by Sonnet 5.5, then checked and corrected by Claude.

## 1. Verdict

All three are **After Effects template promos** (EarnEdits). They are almost entirely **2D/2.5D compositing of still images**:
- cut-outs on textured plates
- a print-halftone look
- a camera that never rests: fast arrival, slow drift, accelerating exit with a counter-clockwise twist
- smoke wipes and portal zooms
- kinetic italic-serif type and pop-in labels
- a dry female TTS narrator, a steady music bed with no ducking, and a tick or thump on almost every visual change

Moving footage, checked frame by frame:

| Ref | Moving people come from | Can we copy it without AI video? |
|---|---|---|
| ref1 Hedy | **real archival film** (Hedy clips, colourised WWII newsreel) | Yes. Use public-domain archival film, or stills with micro-motion. |
| ref2 Scream | **AI video for the Munch figure only** (0–2.5 s and 4.2–6.0 s). Everything else is stills. | Yes. Replace with a period painting or a layered still with puppet micro-motion. |
| ref3 Nolan | **nothing moves.** Every person is a static cut-out in a 2.5D rig. | Yes, directly. ref3 proves the style works with stills only. |

**So the style can be rebuilt fully in code from AI-made stills, with no AI video.** That matches your rule.

## 2. Content and narrative line

Each is a 30–45 s micro-documentary on one historical object or person. The shape is the same every time:
1. **Hook question** (0–3 s): "What if fear could be turned into a painting?"
2. **Year stamp** and setup.
3. **Three facts**, as pop-in labels.
4. **A turn** ("But…", "And here's a strange fact…").
5. **Evidence.**
6. **Payoff line.**
7. **CTA.** The music stops, and the CTA plays dry.

Shot lengths average 1.3 / 2.6 / 1.5 s. The first 10 s is about twice as dense as the rest. Cuts land on words, not on music beats.

**ref2 (The Scream) is the main blueprint** for Wicked Ages. Its museum-brown look maps onto your crypt-black and gold palette.

## 3. Remake plan

AI-video routes such as Seedance or capsule-cinema video units are **excluded** by your rule.

| Route | Use | Fit |
|---|---|---|
| **DIY in code (motlab), built by Opus 5.5 high** | Everything: scenes, camera, halftone, captions, transitions, SFX placement, mix | **Chosen.** STYLE_PLAYBOOK.md is written for this. |
| capsule-cinema | Only for AI **stills** (plates, cut-outs, props). Its video units are not used. | Optional, if you choose it as the stills tool. |
| ChatCut | A finishing or editing pass on exported footage | Not needed. motlab covers it. |

**Pipeline** (playbook §10):
1. Script, 80–95 words.
2. TTS voiceover.
3. Word timings.
4. Shot list, with cuts on word onsets.
5. AI stills.
6. Code a motlab scene per beat.
7. Phrase captions.
8. SFX cues.
9. A 120 BPM D-minor bed.
10. Mix to −14 LUFS.
11. QA with `rea-video compare` and a Neon review.

## 4. Shot list highlights worth stealing

- **ref2:**
  - the smoke-wipe open
  - the year stamp with an underline wipe
  - the swinging painting on a nail (pendulum +28 / −14 / +6 / −2 / 0°)
  - three labels popping at 0.5 s spacing with the same tick
  - the **portal zoom-through** at 9.17 s
  - the magnifier on the inscription
  - "four versions" flying in from the corners
  - the rotational match cut
  - the **box-collapse** ending
- **ref1:**
  - archival documents
  - the year **odometer** 1940 → 1990
  - the stop-motion paper crumple into a bin
  - the blur-match into a gold frame
- **ref3:**
  - the heavily blurred foreground silhouette crossing the shot
  - the **warm-to-cold match cut** on the same framing
  - jump-cut reframes ×1.2–1.5
  - phrase captions

Full per-shot rebuild recipes are in the playbook, §8.

## 5. Packaging (captions, type, overlays)

- **Captions:** 1–3-word phrase swaps, with no karaoke and no word highlight. They move around the frame to avoid faces, within the zone y 37–73%.
- **Keyword labels:** pop in from 68–81% scale and settle in 9–12 frames, with a tick.
- **Type:** italic serif plus heavy labels. For Wicked Ages, use Cormorant Bold for titles, Cormorant Garamond Medium Italic for captions in bone #ECE4D4, and Cormorant SC Bold labels in tarnished gold #B08A3E.
- **Drop:** the EarnEdits CTA, the blue UI pills and ref3's comedy bubbles. Replace the CTA with a Wicked Ages crest or subscribe end card.

## 6. Audio

- **Voice:** the same TTS American female voice in all three, at 156–163 WPM. It is dry, with a high-pass at about 135 Hz, about −15 LUFS while speaking. Pauses are trimmed tight, with 0.7–1.0 s only before the twist and before the CTA. ref2 keeps soft breaths about 25 dB under the voice.
- **Music:**
  - ref2 and ref3 are at **120.0 BPM**. The cross-check confirmed this; Neon's 90 BPM read was wrong. ref1 has no beat.
  - The bed sits 10–16.5 LU under the voice, with **no ducking**.
  - It starts at full level on frame 0 and **stops when the story ends**.
  - Wicked Ages: a dark D-minor ostinato with a cello drone, a sub boom on dates, and a church bell on the twist.
- **SFX:** 41–49 per minute, landing 1–2 frames before the visual. There are three tiers:
  - movement whooshes
  - one house tick for labels
  - 1–3 hero Foley moments

  Dark-history swaps: quill, parchment, clockwork, wax seal, bell, fire, chains.
- **Master:** −14 LUFS integrated, −1 dBTP, LRA ≤ 3.

## 7. Materials needed

1. **AI stills only:**
   - period plates (corridors, halls, studies, streets)
   - full-figure cut-outs on flat grey
   - props: quill, seal, key, ledger, dagger, framed portrait

   Prompt list is in playbook §9.1.
2. **Public-domain material:** paintings, engravings and maps from museum open-access collections and Wikimedia, and archival film from Prelinger, NARA and the Library of Congress. Log each licence.
3. **TTS voice:** ElevenLabs through FameSpeak. It costs credits, so it runs only when you ask.
4. **Music bed:** library (Pixabay, YouTube Audio Library, FMA) or generated. Log the licence.
5. **SFX:** synthesised in code, or CC0 (Freesound, Pixabay).
6. **Code-made textures:** halftone, paper, smoke, light cones, torn edges, dust. No AI needed.

## 8. Open questions for you

1. **Which tool should generate the AI still images?** The Higgsfield connector here can't generate media. Options include capsule-cinema stills, Midjourney, Flux, Imagen, or another you prefer.
2. **Which TTS voice for Wicked Ages?** I'd audition 3–4 voices against the reference voice. Your reels voice `JsrIJzhkegmrtozsL1wV` is a candidate, but it isn't confirmed for this channel.
3. **Music:** library track or generated?
4. **Next step:** a proof-of-concept rebuild of one reference, likely a 10 s slice of ref2, in motlab, compared side by side with `rea-video compare`.

## 9. Report paths

All of these are in `/Volumes/External/Wicked Ages/03 Production/Style study - Vox/`:

| File | What |
|---|---|
| `STYLE_PLAYBOOK.md` | **The build playbook**: look, motion, type, captions, sound, people without AI video, per-shot recipes, assets, pipeline, brand adaptation, and a 35 s sample short |
| `SUMMARY.md` | this file |
| `verification_people_motion.md` | where the references use moving footage, and the no-AI substitutes |
| `look/look_spec.md` (+ `.json`, `crops/`) | grade, halftone, scan lines, vignette, surfaces, 16 text styles |
| `motion/motion_spec.md` (+ `.json`, `plots/`) | camera curves, cadence, transitions, cut rhythm (read its Erratum) |
| `sound/sound_spec.md` (+ `.json`, plots, `spectrograms/`) | measured loudness, voice, tempo, SFX lists, recipe |
| `sound/neon_listen_ref1-3.md`, `sound/neon_listen_common.md` | Neon's listening reports and the 13-type SFX palette |
| `sound/crosscheck.md` | Opus vs Neon sound verdicts |
| `neon_ref1-3.md`, `neon_common.md`, `neon_shots_ref1-3.md` | Neon's watch notes and shot reviews |
| `ref1/`, `ref2/`, `ref3/` | rea-video breakdowns (`VIDEO.md`, `report.html`, stems, frames, packaging) with the merged reviews applied |

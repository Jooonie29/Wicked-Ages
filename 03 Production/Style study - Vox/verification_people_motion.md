# Verification: where the references use moving footage (Claude Opus, 2026-11-25, revised)

**Revision:** my first ref3 read (AI video for the people) was WRONG. It came from comparing crops across blur pulses and different scales. Scale-matched face crops, checked against a moving control (ref2 Munch), show every ref3 person is a static cut-out. Neon's ref3 review was right. ref2 #1–2 and #3b are re-confirmed as moving (AI video) with the same method.

Neon's ref2 shot review said shot 2 (Munch at the easel) was a static still with a pull-out. The frames show that is wrong. Below is what Claude found by checking frames (crops in the scratchpad `verify/` folder).

## Verdict
The references are **mostly After Effects compositing of stills**, but the moments where **a living person moves** come from moving footage:

| Ref | Shot (time) | What moves | Source |
|---|---|---|---|
| ref2 | #1–2 (0.0–2.53 s) Munch painting at easel | head turns profile → ¾ → profile; brush arm moves independently of the camera; 35–45 % of tracked points fit neither the camera move nor the static overlay | **AI image-to-video** (the smoke wipe in #1 sits over the same clip) |
| ref2 | #3b (4.2–6.0 s) Munch gesturing on sepia sky | head tilts and turns, raised hand changes gesture | **AI video keyed as a cut-out** over a 2.5D still collage |
| ref2 | #10 brush hand, #13 CTA hands | finger shape constant; #13 hands are mirrored copies | still cut-outs, keyframed (no AI video) |
| ref1 | #9–11 Hedy B&W, #21–23 Hedy Technicolor | real head turns and gaze | **real period film footage** (studio/publicity clips) |
| ref1 | #7–8, #13–14 WWII soldiers | real motion | **real archival WWII film, colourised** |
| ref1 | #26 person in headphones (silhouette) | none: rigid fit 67–76 %, residual 2.6/255 | **still** + fast pull-out (scale 0.85 over 0.55 s) |
| ref1 | #2–3 pin-up woman, #16 radio-tower page | pose constant; page crumples into a bin | still cut-out (2.5D); stop-motion/stock paper crumple |

| ref3 | #1 man at poster | none: hand-on-head pose identical 0.5–2.9 s (scale-matched crops); the foreground hat silhouette is a blurred cut-out sliding across | **still cut-out** + 2.5D camera |
| ref3 | #4–5 Nolan with Oscar | none: face/tie identical 4.6–6.5 s; fists and sparkles are separate cut-out layers | **still cut-outs** |
| ref3 | #6–10 Galaxy Theatre crowd | none: the girl's frown and gaze are identical 9.3–12.0 s while the background shifts (parallax) | **still cut-outs in a 2.5D rig** + flying plane PNG |
| ref3 | #11–13 Odysseus | none: gaze identical 13.85–16.0 s; only focus-blur pulses | **still cut-out** + blur pulses |
| ref3 | #14–15 Nolan with cards | none: face identical 18.1–19.9 s | **still** + crop/zoom-out |

Final: **ref2 uses AI video only for the Munch figure (#1–2, #3b); ref1 uses real archival film; ref3 uses NO moving footage at all.** ref3 is therefore the proof that the style works with stills only. rea-video's residual 'AI' percentages on ref1 #2/#26 and ref3 #14–15 are halftone/talking-head false positives that the tool keeps despite the review. Its `ai_video` calls on the graphic shots (museum walls, collages, grids, CTA) were wrong; those are code_render/AE.

## What this means for Wicked Ages (no AI video allowed)
Every "living person" beat needs one of these substitutes, best first:
1. **Real public-domain archival film** (ref1's approach): newsreels, silent film, early documentary. This fits dark history best, isn't AI and is the most authentic. Grade and halftone it to match.
2. **2.5D still with micro-motion**: split an AI still into 3–4 depth layers; animate camera parallax, add puppet-pin or mesh-warp motion on one limb (±2–4°), a 1–2° head tilt, a breathing scale of 1.000→1.008, and a foreground silhouette cut-out sliding across, plus smoke/dust/light flicker. This reads as alive at 0.5–2 s shot lengths.
3. **Paintings, engravings and woodcuts** (period art) instead of photoreal people. These look intentional when they don't move, which suits dark history.
Avoid holding a photoreal AI person on screen for more than about 1.5 s without micro-motion, because it reads as a frozen frame.

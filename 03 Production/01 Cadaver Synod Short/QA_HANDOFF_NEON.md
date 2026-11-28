# QA handoff for Gemini 4 Neon: Cadaver Synod Short (Video 1)

You are the **eyes and ears** of this project. Watch the video, listen to it, and write down what is wrong or weak.
Opus 5.5 then makes the fixes in code from your report. Your report is the input; you do not edit anything.

**Rules**
- Do not edit any file except your report (below).
- Do not render or export the video. Do not run `motlab render` or `motlab video`; the user exports from the viewer.
- Do not generate voice, music or images on a paid service. Do not open or print API keys (for example `~/.config/famespeak/key`).
- Report what you actually see and hear, with times. If you are unsure, say so. Do not guess.

---

## 1. What you are reviewing

| Spec | Value |
|---|---|
| Format | Vertical Short, 1080x1920, 30 fps, 59.6 s, 26 shots |
| Channel | **Wicked Ages**: dark history |
| Topic | The Cadaver Synod (Rome, January 897): Pope Stephen VI put the corpse of Pope Formosus on trial |
| Style target | The "Vox / EarnEdits" vertical explainer look, adapted to dark history (see §2) |
| Pictures | AI stills from Google Flow (Nano Banana 2.1), used only as still images. All motion, type, transitions and effects are code (motlab canvas). There is no AI video. |
| Voice | FameSpeak / ElevenLabs voice `tZssYepgGaQmegsMEXjK` |
| Music | D minor, 120 BPM, composed and synthesised in code: drone, pizzicato ostinato, string-like pads |
| SFX | About 100 cues synthesised in code, plus three recorded-part sounds from earshot (paper crumple, paper rip, iron gate) |
| Mix | −13.7 LUFS integrated, −1.5 dBTP true peak (measured by earshot); mono |

Project folder: `/Volumes/External/Wicked Ages/03 Production/01 Cadaver Synod Short/`. All paths below are relative to it.

## 2. Files to use

**Watch, in order of preference:**
1. **The exported MP4**: the newest `.mp4` in `out/`. The user exports it from the viewer (1080p) before handing over.
2. **The live viewer**, if no export exists: http://127.0.0.1:4173/p/01-cadaver-synod-short/. It plays in the browser, and you can step through frames with the arrow keys.
3. **The stills pack**, if you cannot play video:
   - Contact sheets: `qa/sheet_1.jpg` (shots 1–13) and `qa/sheet_2.jpg` (shots 14–26).
   - Single frames: `qa/stills/<shot>/<t>.png`, where `<t>` is the time inside that shot.
   - Each shot has 4 frames: the first, at 35%, at 70% and the last.

**Listen to:**
- `qa/fullmix_preview.wav`: the full mix, exactly as the export sums it.
- The separate tracks: `audio/vo.wav` (voice), `audio/music.wav` and `audio/sfx.wav`.

**Compare against:**
- Style references (videos): `/Volumes/External/Wicked Ages/Vox references/1.mp4`, `2.mp4` and `3.mp4`. Ref 2 is the closest match for this channel.
- The style rules: `/Volumes/External/Wicked Ages/03 Production/Style study - Vox/STYLE_PLAYBOOK.md`. Your earlier analysis is in `neon_common.md` in the same folder.
- The brand: palette crypt black `#16120F`, bone `#ECE4D4`, tarnished gold `#B08A3E` (highlight `#DDBF73`), crimson `#7A1C1A`.
  - Logo: the "Hourglass Eye" (bone almond-shaped eye, gold iris, black hourglass pupil). Reference file: `refs/wicked-ages-avatar-800.png`.
  - Fonts: Cormorant, Cormorant SC and Cormorant Garamond (italic serif captions, small-caps labels).
- The script and plan: `PLAN.md`.

## 3. Shot list: what should be on screen

Times are global seconds in the full video. "Label" means the graphic word or tag that appears on screen.

| # | Shot | Time (s) | Voice line | Intended picture and motion |
|---|---|---|---|---|
| 1 | s01_hall | 0.00–0.87 | "Could you put" | Empty throne in a torch-lit hall. A smoke wipe reveals it. |
| 2 | s02_corpse | 0.87–2.13 | "a dead pope / on trial?" | Tight on the robed corpse on the throne; push-in. |
| 3 | s03_judges | 2.13–3.30 | (THEY DID.) | Row of clerics. "THEY DID." slams in, tilted. Pull-out, exits with a −10° rotation. |
| 4 | s04_year | 3.30–5.93 | "January, 897" | Moonlit Rome skyline. JANUARY / 897 stamp with gold underline. THE CADAVER SYNOD title. |
| 5 | s05_portrait | 5.93–7.40 | "Pope Formosus / had been dead" | A gilt portrait swings on its nail like a pendulum. Tag FORMOSUS / POPE, 891–896. |
| 6 | s06_odometer | 7.40–8.33 | "nine months." | A month odometer rolls back JAN 897 → APR 896 over a dim crypt, landing on DIED. |
| 7 | s07_stephen | 8.33–9.53 | "Pope Stephen / the Sixth" | A gaunt pope pointing an accusing finger slides in. Torn gold tag STEPHEN VI. |
| 8 | s08_exhume | 9.53–10.87 | "ordered him / dug up." | Gravediggers at an open sarcophagus, cold light, dust. EXHUMED. Exits with a −10° rotation. |
| 9 | s09_enthroned | 10.87–14.77 | "Chroniclers say / the corpse was robed / and enthroned / in the Lateran." | Pull-out from the robed hands to the enthroned corpse among clerics. Tag CHRONICLE ACCOUNT, label THE LATERAN. Ends in a **portal** zoom: a black square grows from the arch while a white glow peaks. |
| 10 | s10_trial | 14.77–16.53 | "Then the trial / began." | Starts from the portal glow and comes into focus. Clerics in the foreground, the corpse on the throne beyond, a torch crowd crossing. |
| 11 | s11_deacon | 16.53–18.47 | "A deacon / spoke for / the corpse." | A trembling deacon beside the corpse. A DEACON ANSWERS. |
| 12 | s12_charges | 18.47–20.70 | "The charges: / perjury," | Charge sheet on a desk. A gold magnifier pill slides along the lines. PERJURY tag. |
| 13 | s13_porto | 20.70–23.70 | "and ruling Rome / while still / bishop of Porto." | Engraved map: Rome, the Tiber, Porto. ROME pops, a dashed route draws, BISHOP OF PORTO. |
| 14 | s14_law | 23.70–26.20 | "Church law / forbade / switching sees." | Manuscript tilted by a candle. TRANSLATION FORBIDDEN. |
| 15 | s15_guilty | 26.20–29.93 | (GUILTY.) "His acts / and ordinations / were annulled." | GUILTY. slams in with a crimson underline. The decree crumples in stop-motion (on 3s) and burns. ANNULLED. |
| 16 | s16_hand | 29.93–32.37 | "The three blessing / fingers / of his right hand" | Pale hand raised in blessing under a gold light cone. A glint sweeps the three fingers. THREE FINGERS tag. |
| 17 | s17_cut | 32.37–33.50 | "were cut off." | A bone-coloured blade glint sweeps diagonally. The fingers fall into darkness above a thin crimson hairline. CUT OFF. **Implied only, nothing graphic.** |
| 18 | s18_grave | 33.50–35.03 | "Buried in / a common grave," | Misty common grave by the walls, lantern. COMMON GRAVE. Whip-zoom out. |
| 19 | s19_tiber | 35.03–36.90 | "then thrown / into the Tiber." | River at night. A shrouded bundle arcs in, splashes, ripple rings. THE TIBER. |
| 20 | s20_monk | 36.90–39.73 | "Legend says / a monk / pulled him / from the river." | Hooded monk with a lantern hauls the bundle along the bank; reeds cross the frame. TRADITION, NOT RECORD. |
| 21 | s21_collapse | 39.73–43.50 | "Some accounts say / the Lateran / itself / then collapsed." | The warm hall. DISPUTED tag. At "collapsed": cracks open, the frame shakes for 12 f, rubble falls, dust fills the frame and settles. |
| 22 | s22_outrage | 43.50–45.20 | "But Rome / was outraged." | The same hall regraded cold. A torch crowd rises into the foreground. OUTRAGE. |
| 23 | s23_prison | 45.20–48.93 | "Stephen was / deposed, jailed, / and strangled / that summer." | Cold-lit Stephen in a cell. DEPOSED, then JAILED as iron bars slam down. STRANGLED crimson stamp as the candle snuffs out. SUMMER 897. Exits with a −30° rotation. **Nothing graphic.** |
| 24 | s24_reburial | 48.93–52.73 | "Theodore the Second / reburied Formosus / in Saint Peter's." | Old St Peter's in warm gold. Pallbearers carry the bier. The −30° rotation unwinds. THEODORE II. |
| 25 | s25_banned | 52.73–55.23 | "John the Ninth / banned trials / of the dead." | The clean decree. The year ticks 897 → 898. A wax seal presses down. BANNED. |
| 26 | s26_end | 55.23–59.60 | "Follow / Wicked Ages / for more." | The last frame collapses into a box, then to a point of light. End card: Hourglass Eye crest, WICKED AGES, "Follow", "for more." The music has stopped by here. |

**Intentional choices; do not flag these as bugs:**
- "Follow" deliberately bleeds off the left edge of the end card (the T15 end-card template from the references).
- The box collapse in s26 has bone-coloured bars closing in from the top and bottom (from the references).
- The rubble in s21 is flat, dark, cut-paper stone. That is the collage look.
- Some captions are replaced by a big stamp or label on purpose: "January,"/897, GUILTY., THEY DID., "were cut off.", "that summer.", and the end card.
- The violence (fingers, strangling) is implied only. That is the channel's policy.
- The mix is mono.
- The s14 label TRANSLATION FORBIDDEN goes with the voice line "switching sees". "Translation" is the church-law term for moving a bishop from one see to another, so the label is correct. Flag it only if you think viewers will not understand it.

## 4. What to check

### Picture (every shot)
1. **First impression and hook:** do the first 3 s stop a scroll? Is the question clear?
2. **Image quality:**
   - AI artefacts: extra fingers, melted faces, garbled text in the plates, wrong period details (anachronisms).
   - Cut-out edges: halos, grey fringes, hard jaggies.
   - Upscale softness at the zoom levels used.
3. **Composition for vertical:** is the subject placed for 9:16?
   - Text inside the safe zones: nothing important in the top ~250 px or the bottom ~350 px, where TikTok, Reels and Shorts put their buttons, or under the right-hand action rail.
4. **Type:**
   - Readability: contrast against the background, size on a phone, how long it stays on screen.
   - Collisions: a caption overlapping a label, text over a face.
   - Spelling, kerning, and orphaned words.
5. **Motion and transitions:**
   - Every shot should keep moving, with no dead frames.
   - Cuts should land on the words.
   - Look for stutters, jumps, pops, flashes, a black or white frame, a hard edge in a glow, or something changing between the last frame of one shot and the first of the next.
   - Check s09→s10 (portal), s18→s19 (whip-zoom), s23→s24 (rotation match) and s25→s26 (box collapse) closely.
6. **Look:**
   - Does the palette stay crypt black, bone, gold and crimson?
   - Grade continuity between shots (warm shots vs the deliberately cold s22–s23).
   - Halftone and vignette: present but not dirty.
7. **Style match:** compare with Ref 2 and Ref 3. What feels cheaper, slower or more "template-like" than the references?

### Sound
1. **Voice:**
   - Clarity, pacing and tone for dark history.
   - Mispronunciations to check: Formosus, Lateran, Porto, Tiber, Theodore, ordinations.
   - Clicks, breaths or audible joins between takes (the voice was built one sentence at a time).
2. **Music:**
   - Level under the voice: too loud, or too quiet to feel?
   - Mood fit; does the loop repetition become annoying?
   - The stop at ~55.2 s should be clean, with the end card dry.
3. **SFX sync:** each hit should land on or 1–2 frames before its picture event. Flag anything early, late, missing, or covering a word.
4. **Listen to these moments closely** (global seconds):

| Time | Sound you should hear |
|---|---|
| 2.1 | THEY DID. sub boom and thump |
| 4.6 | 897 stamp and low bell |
| 14.4 → 14.8 | Portal riser into a door boom, then the assembly murmur |
| 26.2 | GUILTY: sub, slam and bell |
| 27.2 | Paper crumple |
| 27.5 | Fire |
| 32.4 | Blade glint ("shing"), then a darkness thud |
| 35.7 | Splash into the river |
| 41.8 | Lateran collapse: rumble, crash, rubble, bell |
| 43.5 | Crowd roar |
| 46.5 | Iron bars slam |
| 46.9 | STRANGLED stamp and candle snuff |
| 53.6 | BANNED: seal press, final music hit |
| 55.7 | Box implosion |
| 56.4 | WICKED AGES chime |

5. **Synthesised feel:** does any sound effect or the music sound cheap, synthetic, harsh or buzzy? Name the time.
6. **Overall balance:** is the voice always on top? Does anything feel too loud or fatiguing on phone speakers?

### Facts on screen
Check the dates and claims against standard sources:
- Formosus died 4 April 896.
- The synod was in January 897.
- Stephen VI was deposed and strangled in summer 897.
- Theodore II reburied Formosus in December 897.
- John IX banned trials of the dead in 898.
- The Tiber and monk story is a tradition (labelled TRADITION, NOT RECORD).
- The Lateran collapse is disputed (labelled DISPUTED).

Flag anything stated more strongly than the sources allow.

## 5. Your report

Write it to **`qa/QA_REPORT_NEON.md`** in this format, so Opus can act on each line without asking:

```markdown
# Neon QA: Cadaver Synod Short
Reviewed: <which file you watched: export / viewer / stills>; audio: <file>
Scores (1–10): hook _, picture quality _, type _, motion _, style match to refs _, voice _, music _, sfx _, overall _
Verdict: ship / ship after fixes / needs another pass

## Issues
| id | time (s) | shot | area | severity | what you see / hear | what it should be | suggested fix |
|----|----------|------|------|----------|---------------------|-------------------|---------------|
| 1 | 27.20 | s15_guilty | sfx | major | crumple is masked by the bell tail | crumple clearly audible | duck bell tail 3 dB under crumple |

## Top 5 fixes (in order)
1. ...

## What works (keep)
- ...

## Not checked / unsure
- ...
```

**Field values**
- **Severity:**
  - `blocker`: broken, wrong fact, offensive, unwatchable.
  - `major`: clearly hurts quality or retention.
  - `minor`: noticeable on a careful watch.
  - `nit`: taste.
- **Area:** one of `picture`, `ai-artifact`, `type`, `motion`, `transition`, `grade`, `voice`, `music`, `sfx`, `mix`, `fact`, `style`.
- **Time:** global seconds in the full video, to 0.1 s (use the frame number if you have it). Use the shot table in §3 to name the shot.

## 6. Already checked by Opus (so you can focus elsewhere)
- **Stills** of every shot (first, 35%, 70%, last) and of the transitions above. These were fixed in the last round:
  - The portal glow edge.
  - The s23 caption collision.
  - The washed-out s21 rubble.
- **Audio measurements with earshot:** loudness, peak, hit density, no dead air.
- **A/B swaps:** paper and iron sounds were replaced after a test ranked them better.

**Not checked by Opus:** playback at real speed, and hearing the sound. Those are your job.

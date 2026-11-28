# Sound spec: Vox-style references → Wicked Ages

Measured with code from the original MP4s and the rea-video stems (`ref<N>/stems/`), then checked by eye against stem spectrograms (`sound/spectrograms/`). Machine-readable data, including every number below, is in `sound_spec.json`.

Each section separates **Measured** (numbers from code) from **Judgement** (my reading of them). Neon's listening notes (`neon_ref*.md`) were treated as claims to check, and the verdicts are listed in §7.

Plots in this folder:
- `levels_timeline.png`: voice, music and effects stem loudness over time, with cuts and verified SFX onsets.
- `music_tempo_acf.png`: onset autocorrelation, with the tool's, Neon's and the measured tempo marked.
- `voice_spectrum_pitch.png`: long-term voice spectrum and pitch distribution.
- `av_sync.png`: how far SFX onsets sit from cuts, and how far cuts sit from word onsets.
- `spectrograms/ref<N>_page<k>.png`: 10 s pages showing voice, instrumental and effects stems, cuts in cyan, rea-video SFX guesses in green and frame difference at the bottom.

---

## 0. Ten-line summary

1. All three masters are loud, dense and nearly flat: about **-14.3 LUFS integrated** (-14.2, -14.4, -14.3), **LRA 1.7–1.9 LU**, and peaks at 0 dBFS. After AAC decoding they overshoot to +0.2 and +0.9 dBTP. The audio is 64 kbps AAC.
2. The voice drives the loudness: its momentary level while speaking is about **-15 LUFS**. The music bed sits **10 LU under the voice in ref2**, 14.6 LU under in ref3 and 16.5 LU under in ref1, and **none of them ducks**. The bed stays flat, and the level bumps in gaps come from SFX.
3. The voice is the same **TTS female American narrator** in all three. Narration runs at **156–163 WPM** with no gaps between words. Sentence pauses have a median of 0.22–0.36 s. Pitch has a median of 195–203 Hz and covers 11–13.5 semitones (p5–p95).
4. The voice post is dry and bright-thin. It has a steep high-pass (-6 dB at 135 Hz), a tilt of -3 dB per octave above 500 Hz, about 15 dB crest factor, a 3.5 LU momentary spread, and **no reverb**.
5. **Tempo: ref2 and ref3 run at exactly 120.0 BPM** (0.499 s beat, 2.0 s bar). ref1 has no stable pulse; ~94 BPM is the best candidate. The tool's 89.1/90.7/121.6 are wrong or imprecise, and Neon's 114 and 102 are wrong.
6. **Key: ref1 is A minor / C major, ref2 has a tonal centre on G then D in open fifths (mode unclear), and ref3 is E minor.** The tool's F major is wrong twice. Its D minor gets the tonic right, but the mode is unconfirmed.
7. **Cuts are not cut to the beat** (14%, 17% and 39% of cuts land on a beat, against 26–27% by chance). Cuts follow speech and SFX. Where a cut is tied to a word, it lands about **1 frame before the word onset**.
8. SFX are dense: **41–49 events per minute**, one every 1.2–1.5 s, and 63–79% of them start **under speech**. SFX onsets come **1–2 frames before the visual change**, and pre-lap swells start 7–9 frames before it.
9. Each video has a **house sound**. ref2 reuses a single 2 kHz tick sample for every label and pairs a sub swell with a crack on transitions. ref3 puts a 55 Hz sub thump on every cut. ref1 uses typing trains and clicks. Literal Foley appears where the picture shows a physical action (paper rip, crumple, shutters, plane, crowd).
10. Recipe for Wicked Ages (§8): ElevenLabs at stability 0.40–0.50, a dry VO chain at -15 LUFS momentary, a **120 BPM D-minor ostinato bed at -25 LUFS** with no ducking, a palette of 15 SFX (synthesised or CC0), and a master at **-14 LUFS / -1 dBTP**.

---

## 1. Loudness and mix

### Measured

ffmpeg `ebur128=peak=true` on the original MP4s, plus BS.1770 K-weighted measurements on the stems.

| | ref1 Hedy | ref2 Scream | ref3 Odyssey |
|---|---|---|---|
| Integrated | **-14.2 LUFS** | **-14.4 LUFS** | **-14.3 LUFS** |
| LRA | 1.9 LU | 1.9 LU | 1.7 LU |
| True peak (ffmpeg, decoded AAC) | -0.4 dBTP | +0.2 dBTP | +0.9 dBTP |
| Sample peak | -0.4 dBFS | 0.0 dBFS | 0.0 dBFS |
| Short-term 3 s, p10 / p95 / max | -15.0 / -13.2 / -12.7 | -15.4 / -13.6 / -12.9 | -15.1 / -13.4 / -13.1 |
| Voice momentary median while speaking | -14.6 LUFS | -15.0 | -15.1 |
| Music momentary median while speaking | -31.1 LUFS | -25.1 | -29.7 |
| **Voice minus music** | **16.5 LU** | **10.1 LU** | **14.6 LU** |
| Correlation of music level with voice level | -0.07 | -0.22 | -0.10 |
| SFX peak (100 ms) relative to voice median, median [p10, p90] | -12 [-23, -8] LU | -2.5 [-16, +1] LU | +2.7 [-14, +3.5] LU |
| First 0.3 s of the mix | -11.8 LUFS | -13.2 | -13.0 |
| Last 0.3 s of the mix | -18.7 LUFS | -16.5 | -24.7 |
| L/R correlation | 0.93 | 0.70 | 0.90 |
| Side minus mid: whole mix / voice / music | -14 / -24 / -3 dB | -7.5 / -25 / -2 dB | -13 / -36 / -7.5 dB |
| Codec | AAC 44.1 kHz stereo 64 kbps (all three) | | |

Ducking test: I measured the music stem level in pauses of 0.3 s or more that contain no verified SFX, against the speech either side. ref1 has no such pause. ref2 has three, at +4.9, -4.6 and -6.1 dB. ref3 has one, at -0.8 dB. There is no consistent rise in the gaps. `levels_timeline.png` shows the bed holding flat through the pauses in ref3, at -30 to -33 LUFS.

### Judgement

- **There is no sidechain ducking.** The music is a static bed set low, and its level moves with the arrangement (swells and drops) rather than with the voice. Every rise in the gaps lines up with an SFX in the instrumental stem: the separation model keeps SFX with the music, as the overlaid curves in `levels_timeline.png` show. Attack and release times therefore cannot be measured, because nothing is pumping.
- The master was limited hard to about 0 dBFS, and the low-bitrate AAC encode then overshot. That is a flaw to fix, not to copy: our target is -1 dBTP.
- The audio starts at full level on frame 0 with no fade-in. The end tails off: in ref2 the music drops 10–20 dB under the CTA, and ref3 ends on the last word, with the final 0.3 s at -25 LUFS.
- Stereo: the voice is mono in the centre, the music is wide, and the SFX image is unknown (see §9).

---

## 2. Voiceover

### Measured

Whisper large-v3-turbo word timestamps, refined against the vocal envelope; pitch tracked on the voice stem.

| | ref1 | ref2 | ref3 |
|---|---|---|---|
| Words | 83 | 106 | 69 |
| WPM overall / narration / CTA | 156.8 / **163.2** / 118.4 | 151.6 / **158.0** / 137.2 | 154.4 / **156.2** / 156.8 |
| Articulation rate (syllables/s) | 5.4 | 4.8 | 5.2 |
| Gaps between words | 0 (connected speech) | 0 | 0 |
| Phrase (comma) pause, median [min–max] | 0.23 [0.18–0.38] s | 0.32 [0.02–0.54] s | 0.39 [0.24–0.67] s |
| Sentence pause, median [max] | 0.22 [0.52] s | 0.34 [1.01, before the CTA] s | 0.36 [0.55] s |
| f0 median / p5 / p95 | 195 / 147 / 284 Hz | 203 / 145 / 311 Hz | 194 / 151 / 329 Hz |
| Range p5–p95 / standard deviation | 11.4 / 3.4 semitones | 13.2 / 4.7 semitones | 13.5 / 3.9 semitones |
| High-pass corner (-6 dB / -20 dB) | 135 / 118 Hz | 135 / 118 Hz | 140 / 113 Hz |
| Tilt, 500 Hz–8 kHz | -3.2 dB/oct | -2.7 dB/oct | -3.4 dB/oct |
| Bands relative to 300 Hz–3 kHz: 100–200 / 500–1k / 2–4k / 6–10k | -1 / -5 / -9 / -18 dB | -1 / -5 / -9 / -16 dB | -1 / -5 / -10 / -20 dB |
| Crest factor (speech) | 14.6 dB | 16.1 dB | 15.3 dB |
| Momentary p10–p90 | -15.4 to -11.9 | -15.9 to -12.9 | -16.1 to -12.6 |
| Word peak standard deviation | 1.6 dB | 1.4 dB | 1.6 dB |
| Sibilant frames relative to vowel frames | -11 dB | -10 dB | -11 dB |
| Tail decay to -20 dB after a sentence | 0.15 s | 0.17 s | 0.08 s |
| Pause floor relative to speech | -20 dB (music bleed) | -39 dB | -37 dB |

The most emphasised words, scored on pitch peak, level and length:
- ref1: *wasn't*, *world*, *brain*, *history*, *no (one)*, *Years*, *Bluetooth*.
- ref2: *That's*, *Munch*, *One*, *1892*, *if*, *famous*, *haunting*.
- ref3: *or (betray)*, *want*, *film*, *Fans*, *claiming*, *many*, *watch*.

### Judgement

- **It is TTS, and the same voice in all three.** The evidence: identical timbre and spectrum (the three spectrum curves overlap in `voice_spectrum_pitch.png`), no breaths in -38 dB pauses, near-identical f0 medians, very even word peaks (1.4–1.6 dB SD), and zero gaps between words. The cadence sounds like ElevenLabs, with wide expressive pitch and upward hooks on questions and key nouns. I agree with Neon here.
- **Style:** crisp, bright, young-adult American female explainer, on the newsy side of documentary. Emphasis comes from pitch peaks (up to 350–445 Hz on stressed words), not from loudness: word levels barely move. Questions rise at the end ("painting?", "betray it?"), and contrast pairs get stress on both halves ("beauty … brain", "reinvent … betray").
- **Post:** a steep high-pass at about 125–135 Hz, a mild low-mid scoop (500 Hz–2 kHz at -5 to -6 dB against the 200–500 Hz body), moderate compression and limiting, and completely dry. The very top end is shaped by the 64 kbps AAC, not by EQ.
- Pauses are trimmed tight. The longest pauses are reserved for the twist or the CTA: 0.7 s before "One even contains…" and 1.0 s before "Editors…".

### Corrected word-level transcripts

Times are word onsets in seconds, accurate to about ±0.05 s. Onsets marked with a fix were moved where Whisper had absorbed a pause into the word ("Editors" 27.40, "and" 17.25, "One" 25.80, "It" 33.70, "and" 25.85). Names are checked against the on-screen text and the ASR. The script says "oil and pastel **on paper**" even though the real work is on cardboard, and the voiceover is transcribed as spoken.

**ref1: Hedy Lamarr (32.0 s)**
- Everyone `0.00` remembered `0.30` her `0.86` beauty. `1.06`
- Almost `1.62` no `1.88` one `2.22` realized `2.42` she `2.82` helped `3.12` create `3.36` the `3.64` technology `3.82` behind `4.40` your `4.74` Wi-Fi. `4.98`
- During `5.70` World `5.98` War `6.22` II, `6.42` actress `7.04` Hedy `7.34` Lamarr `7.60` wasn't `8.06` just `8.64` making `8.84` films. `9.12`
- She `9.82` designed `10.06` a `10.46` communication `10.62` system `11.12` that `11.70` could `12.08` stop `12.26` enemy `12.62` forces `12.92` from `13.38` jamming `13.70` torpedoes. `14.18`
- The `15.13` military `15.22` ignored `15.56` her `16.08` idea. `16.28`
- Years `16.98` later, `17.20` the `17.76` same `17.86` concept `18.12` became `18.68` the `19.04` foundation `19.22` for `19.64` technologies `19.94` like `20.52` Wi-Fi, `20.90` Bluetooth, `21.64` and `22.34` GPS. `22.44`
- The `23.34` world `23.44` remembered `23.70` her `24.14` for `24.32` her `24.50` beauty, `24.62` but `25.18` history `25.30` remembers `25.72` her `26.16` for `26.42` her `26.66` brain. `26.82`
- Editors, `27.40` grab `28.18` the `28.36` After `28.56` Effects `28.82` project `29.16` file `29.62` on `30.12` earnedits.com. `30.42`

**ref2: Edvard Munch, *The Scream* (42.2 s)**
- What `0.04` if `0.18` fear `0.34` could `0.60` be `0.78` turned `0.92` into `1.20` a `1.42` painting? `1.58`
- In `2.35` 1892, `2.74` Norwegian `3.76` artist `4.20` Edvard `4.66` Munch `5.14` created `5.46` The `6.16` Scream `6.42` using `6.90` oil `7.46` and `7.82` pastel `8.04` on `8.36` paper. `8.62`
- But `9.28` it `9.68` became `9.76` famous `10.06` after `10.52` World `10.82` War `11.06` II `11.24` because `11.56` its `12.16` haunting `12.40` figure `12.74` captured `13.20` something `13.68` deeply `14.04` human. `14.58`
- Fear, `15.60` isolation, `16.41` and `17.25` anxiety. `17.60`
- And `18.53` here's `18.96` a `19.20` strange `19.28` fact. `19.58`
- Munch `20.21` created `20.72` four `21.08` versions `21.42` of `21.86` The `22.06` Scream, `22.16` two `23.06` in `23.18` paint `23.40` and `23.72` two `24.10` in `24.30` pastel. `24.46`
- One `25.80` even `26.02` contains `26.24` a `26.70` hidden `26.86` pencil `27.08` inscription. `27.48`
- Could `28.37` only `28.82` have `29.12` been `29.32` painted `29.44` by `29.74` a `29.96` madman. `30.10`
- That's `31.04` what `31.58` made `31.68` The `31.86` Scream `32.00` more `32.30` than `32.74` a `32.88` painting. `33.00`
- It `33.70` became `33.94` a `34.18` symbol `34.36` of `34.66` fear `34.96` itself. `35.26`
- Editors `36.75` learn `37.16` faster `37.44` inside `37.88` a `38.18` real `38.42` project `38.64` file. `39.06`
- Grab `39.76` yours `40.22` on `40.56` earnedits.com. `40.82`

**ref3: Christopher Nolan's *The Odyssey* (27.3 s)**
- Before `0.06` you `0.40` watch `0.60` Christopher `0.92` Nolan's `1.28` The `1.88` Odyssey, `2.04` here's `2.93` what `3.30` you `3.44` need `3.54` to `3.70` know. `3.84`
- The `4.33` film `4.48` broke `4.74` records `5.06` before `5.54` release, `5.90` but `6.74` quickly `6.86` sparked `7.24` backlash. `7.64`
- Fans `8.64` criticized `8.94` the `9.48` modern `9.84` dialogue `10.14` and `10.64` major `11.12` changes `11.46` to `11.92` Homer's `12.18` original `12.56` story, `12.88` with `13.64` many `13.74` claiming `13.92` Odysseus `14.34` no `15.16` longer `15.44` feels `15.74` like `16.08` the `16.30` legendary `16.44` mastermind. `16.92`
- Did `18.05` Nolan `18.24` reinvent `18.64` a `19.08` classic `19.30` or `19.70` betray `20.18` it? `20.52`
- If `21.14` you `21.26` want `21.36` the `21.52` project `21.66` file `22.00` for `22.30` this `22.48` video, `22.66` visit `23.71` earnedits.com `24.04` and `25.85` download `26.06` it `26.42` now. `26.64`

---

## 3. Music

### Measured

Music stem, harmonic/percussive separation. The tempo comes from onset autocorrelation plus a 0.1 BPM comb search. The key comes from weighted chroma, CQT bass notes per 0.5 s and triad matching per 1 s.

| | ref1 | ref2 | ref3 |
|---|---|---|---|
| Strongest periodicities | 0.267 s (note rate), 0.64 s; nothing at bar level | **0.499 s**, 2.00 s | **0.499 s**, 0.998 s, **1.997 s** |
| **Tempo** | no stable grid; best quarter-note candidate **~94 BPM** | **120.0 BPM** | **120.0 BPM** (grid strength 3.85× mean, the most metric) |
| Tool's claim | 89.1 BPM: not supported | 90.7 BPM: **wrong** | 121.6 BPM: close, but 120.0 measured |
| Neon's claim | 92–96: consistent | 112–116: **wrong** | 100–104: **wrong** |
| Chroma (strongest notes) | E, C, G, A, F (F natural > F#; Bb weakest) | D, G, then C#/C, A | E, C#/D#, D, G (noisy; drums) |
| Bass | moves E–G–F–A–C… | pedal **G** (0–11 s), then alternating **C–D** (12–40 s) | riff **E–G–A–E** repeating every 2.0 s |
| Chords (1 s) | Em, C, F, Am cycle, about 3–5 s per chord | G(m) → D/Dm; thirds weak | C/Am/Em/A ambiguous; riff-driven |
| **Key** | **A minor / C major** (tool's F major rejected) | **tonal centre D** (G in the intro); mode unclear, open fifths | **E minor** (tool's F major rejected) |
| Percussive minus harmonic | -8.7 dB (legato) | -5.8 dB | +1.9 dB (drum-led) |
| Bed level while speaking | -31 LUFS | -25 LUFS | -30 LUFS |
| Cuts on a beat (±2 frames) | 14% (chance 26%) | 17% (chance 26%) | 39% (chance 27%) |

### Judgement

- **ref1** is an ambient-cinematic underscore: a legato arpeggio, pads and light strings. It is reflective and warm, with chords changing every 3–5 s, and it swells at "Years later" when the bass enters at about 17.3 s. It is not usable for Wicked Ages.
- **ref2** is a tense chamber/trailer ostinato at 120 BPM: staccato 8th-note figures (the "staircase" blocks in the 15–30 s spectrograms), low drones, and swells into the transitions. It is suspenseful and anchored on D. **This is the blueprint for Wicked Ages.** Neon's description of the instruments (piano/strings ostinato, cello drone, cinematic hits) fits the spectra. Its tempo does not.
- **ref3** is a modern groove at 120 BPM: kick and snare, an E-minor pentatonic bass riff, keys. It is playful and off-brand.
- **Beat sync:** only ref3 sits slightly above chance (7 of 18 cuts on a beat). The editor cuts to the voice and the SFX, and the music is laid underneath. Neon's claim of "tight cut-to-beat sync" is not supported. The one rhythmic lock I found is in ref2: the label ticks are spaced exactly 0.50 s (one beat) apart, at 7.45, 7.95 and 8.45 s.
- Music source: probably stock/library (judgement; nothing identifies the tracks).

### Library search terms (Wicked Ages)

"dark cinematic ostinato 120 bpm", "tense documentary underscore D minor", "staccato strings suspense pulse", "true crime investigation piano pulse", "mysterious history documentary", "dark academia orchestral tension", "minimal piano ostinato thriller".

Free sources:
- Pixabay Music
- YouTube Audio Library (check attribution per track)
- Incompetech (CC-BY, credit needed)
- Free Music Archive (filter to CC0/CC-BY; avoid NC)
- Uppbeat free tier (credit required)

### Darker variant (to build or find)

- 120 BPM in D minor, with a Phrygian Eb on reveals. Two bars per chord: Dm (pedal D) → Bb → C → A.
- Layers: an 8th-note staccato piano or pizzicato ostinato D–A–F–A, and a cello or contrabass drone on D.
- Hits: a sub boom (40–50 Hz) on dates and chapter turns, and a reverse cymbal or noise riser over 2–4 beats into reveals.
- A distant bell toll on the twist.
- Strip to the drone alone under the hook question, and bring in the full ostinato on the first date stamp, as ref2 does around 2.5 s.

The in-code synthesis recipe is in §8 and in the JSON at `recipe.music.synth_in_code`.

---

## 4. Sound effects: verified lists

### How they were verified

1. Peaks were picked on the effects stem in a high band (above 1.2 kHz) and a sub band (below 120 Hz).
2. Each candidate was checked by eye on the stem spectrograms.
3. Each candidate was matched to a frame-accurate visual change (frame difference) and to Neon's notes.

"Peak re voice" is the 100 ms K-weighted peak of the event against the voice's momentary median while speaking. Trains, such as typing, are listed once with their span. The effects stem is mono at 48 kHz, which gives a level and timing precision of about ±1 frame.

**ref1: Hedy Lamarr.** 26 events, 49 per minute.
| # | onset s (frame) | type | visual event | dur s | peak re voice (LU) | onset vs cut (frames, + = early) | conf |
|---|---|---|---|---|---|---|---|
| 1 | 0.50 (15) | low whoosh / sub swell | EVERYONE type-on card, into first cut 0.67 | 0.319 | -12 | +5 (cut 0.67) | medium |
| 2 | 1.02 (31) | tick (cut click) | cut 1.07 to red-carpet cut-out | 0.06 | -14 | +2 (cut 1.07) | high |
| 3 | 1.53 (46) | tick (cut click) | whip-pan cut 1.57 to silhouette crowd | 0.05 | -26 | +1 (cut 1.57) | high |
| 4 | 2.19 (66) | soft pop | word 'realize' reveal | 0.06 | -18 | no cut within 10 f | medium |
| 5 | 3.27 (98) | typing train x6 (3.27-4.00) | typed caption 'SHE HELPED CREATE THE TECHNOLOGY' | 0.075 | -21 | no cut within 10 f | high |
| 6 | 4.42 (132) | whoosh (0.5-0.7 s, low) | Wi-Fi router slides up, cut 4.67 | 0.539 | -11 | +8 (cut 4.67) | high |
| 7 | 6.09 (183) | tick x2 (6.09, 6.24) | archival WWII footage cut 6.17 | 0.055 | -10 | +2 (cut 6.17) | medium |
| 8 | 6.80 (204) | short swish | cut 6.97 | 0.11 | -16 | +5 (cut 6.97) | medium |
| 9 | 8.35 (250) | typing/key clicks x5 (8.35-9.25) | word cards wasn't / Just / Making / Films | 0.045 | -12 | -2 (cut 8.27) | high |
| 10 | 9.70 (291) | low whoosh 0.9 s | radio tower slides in | 0.858 | -8 | no cut within 10 f | medium |
| 11 | 10.17 (305) | tick/pulse train x7 (10.17-10.96) | radio-wave rings pulsing | 0.05 | -9 | no cut within 10 f | medium |
| 12 | 13.66 (410) | tonal sweep + low thump (13.88) | torpedo / sonar rings | 0.1 | -19 | -3 (cut 13.57) | high |
| 13 | 14.46 (434) | paper crumple (6 bursts 14.46-15.72) | stop-motion drawing crumpled | 0.205 | -8 | no cut within 10 f | high |
| 14 | 16.78 (503) | tick | cut to year odometer 16.77 | 0.07 | -28 | no cut within 10 f | medium |
| 15 | 17.81 (534) | low thud | cut 17.87 to chalkboard schematic | 0.095 | -7 | +2 (cut 17.87) | medium |
| 16 | 18.88 (566) | tick train x5 (18.88-19.96) | word cards Became / the / Foundation / Technologies | 0.04 | -16 | no cut within 10 f | high |
| 17 | 20.67 (620) | low pop/thump 0.5 s | Wi-Fi pill slides in | 0.539 | -12 | -0 (cut 20.67) | high |
| 18 | 21.56 (647) | low pop/thump 0.5 s | Bluetooth pill slides in | 0.499 | -12 | +0 (cut 21.57) | high |
| 19 | 22.14 (664) | low pop/thump 0.6 s | GPS pill slides in | 0.594 | -12 | no cut within 10 f | high |
| 20 | 23.18 (695) | riser/whoosh into cut | cut 23.27 to Technicolor clip | 0.444 | -19 | +3 (cut 23.27) | medium |
| 21 | 25.21 (756) | whoosh/impact burst | cut 25.27 (zoom-out into gold frame) | 0.15 | -6 | +2 (cut 25.27) | high |
| 22 | 25.53 (766) | tick train x8 (25.53-26.40) | word-by-word text / frame move (identity unclear) | 0.185 | -17 | +4 (cut 25.67) | medium |
| 23 | 27.45 (824) | hit + tonal ding | cut 27.47 to 'Editors' | 0.07 | -9 | +0 (cut 27.47) | high |
| 24 | 27.94 (838) | low thump + tick (28.09) | cut 28.17 (.AEP file) | 0.434 | -6 | +7 (cut 28.17) | medium |
| 25 | 29.77 (893) | mouse click | cursor clicks file icon | 0.075 | -16 | no cut within 10 f | medium |
| 26 | 30.33 (910) | typing train x5 (30.33-30.91) | typing 'earnedits.com' in search pill | 0.085 | -28 | -5 (cut 30.17) | high |

**ref2: *The Scream*.** 29 events, 41 per minute.
| # | onset s (frame) | type | visual event | dur s | peak re voice (LU) | onset vs cut (frames, + = early) | conf |
|---|---|---|---|---|---|---|---|
| 1 | 0.13 (4) | sub boom 0.4 s + airy whoosh | smoke-wipe reveal of Munch studio | 0.434 | +0 | +7 (cut 0.37) | high |
| 2 | 2.50 (75) | crack + whoosh tail (2.67-3.0) | cut 2.53 to '1892' wall | 0.065 | -7 | +1 (cut 2.53) | high |
| 3 | 3.97 (119) | low whoosh 0.4 s | Munch cut-out slides in | 0.399 | +0 | no cut within 10 f | medium |
| 4 | 4.65 (139) | paper/tape rip (3 bursts 4.65-4.98) | yellow torn-tape 'EDVARD MUNCH' label | 0.18 | -16 | no cut within 10 f | high |
| 5 | 5.57 (167) | sub whoosh 0.4 s | return to gallery / frame swing | 0.399 | +0 | no cut within 10 f | medium |
| 6 | 6.49 (195) | low knock/creak | frame swinging on nail | 0.544 | +0 | no cut within 10 f | low |
| 7 | 7.45 (224) | tick (1.97 kHz, 40 ms) | label 'Oil' | 0.045 | -3 | no cut within 10 f | high |
| 8 | 7.95 (239) | tick (same sample) | label 'Pastel' | 0.045 | -2 | no cut within 10 f | high |
| 9 | 8.45 (254) | tick (same sample) | label 'Paper' | 0.045 | -2 | no cut within 10 f | high |
| 10 | 9.12 (274) | flash riser burst + low boom (9.72) | white flash into WWII collage, 9.47 | 0.215 | -9 | no cut within 10 f | high |
| 11 | 10.64 (319) | plane fly-by 1.6 s | WWII fighters cross frame | 1.606 | -11 | no cut within 10 f | high |
| 12 | 12.16 (365) | crack + whoosh 0.6 s | cut 12.23 pan back to gallery | 0.07 | -11 | +2 (cut 12.23) | high |
| 13 | 13.97 (419) | sub swell + crack (14.19) | punch-in zoom cut 14.23 | 0.394 | +1 | +8 (cut 14.23) | high |
| 14 | 15.68 (471) | tick (same sample) | label 'Fear' | 0.045 | -2 | no cut within 10 f | high |
| 15 | 16.18 (485) | tick (same sample) | label 'Isolation' | 0.045 | -2 | no cut within 10 f | high |
| 16 | 17.35 (521) | tick (same sample) | label 'Anxiety' | 0.045 | -2 | no cut within 10 f | high |
| 17 | 18.03 (541) | sub swell + crack (18.23) | whip cut 18.33 to orange grid | 0.389 | +0 | +9 (cut 18.33) | high |
| 18 | 19.90 (597) | sub swell + crack (20.12) + slides | cut 20.17, four frames fly in | 0.404 | +1 | +8 (cut 20.17) | high |
| 19 | 22.56 (677) | crack + swish | whip pan cut 22.60 to 'Paint' | 0.075 | -7 | +1 (cut 22.60) | high |
| 20 | 24.33 (730) | airy whoosh 0.36 s | pan to 'Pastel' | 0.364 | -20 | no cut within 10 f | medium |
| 21 | 25.40 (762) | sub swell + crack (25.59) + hum | cut 25.60/25.70 to inscription, red beam | 0.399 | +1 | +9 (cut 25.70) | high |
| 22 | 28.64 (859) | crack + slide (29.06-29.4) | rotational match cut 28.67 to cutting mat | 0.06 | -8 | +1 (cut 28.67) | high |
| 23 | 30.66 (920) | low swell 0.4 s | painted hand / text wipe | 0.404 | +0 | no cut within 10 f | medium |
| 24 | 31.75 (953) | crack | cut 31.80 to spotlight | 0.08 | -10 | +1 (cut 31.80) | high |
| 25 | 32.41 (972) | rising swell + shutter barrage (32.4-33.6) | camera flashes | 0.05 | -20 | no cut within 10 f | high |
| 26 | 33.74 (1012) | implosion whoosh + sub | painting collapses to point 33.90 | 0.688 | -12 | +7 (cut 33.97) | high |
| 27 | 36.23 (1087) | sub swell + crack (36.46) | cut 36.50 to 'EDITORS' | 0.374 | +1 | +8 (cut 36.50) | high |
| 28 | 36.64 (1099) | tick x4 (36.64-37.37) | title letters / hands | 0.175 | -11 | -4 (cut 36.50) | medium |
| 29 | 37.87 (1136) | card slides ~1 s | hands push .AEP cards | 0.284 | -21 | no cut within 10 f | medium |

**ref3: *The Odyssey*.** 19 events, 42 per minute.
| # | onset s (frame) | type | visual event | dur s | peak re voice (LU) | onset vs cut (frames, + = early) | conf |
|---|---|---|---|---|---|---|---|
| 1 | 0.14 (4) | sub thump 0.2 s | video start, hallway | 0.205 | +4 | no cut within 10 f | high |
| 2 | 2.93 (88) | crack + tick (3.06) | cut 3.00 to linen card | 0.06 | -11 | +2 (cut 3.00) | high |
| 3 | 4.33 (130) | crack + crowd applause & shutters (4.33-6.4) | cut 4.40 Oscar stage, flashes | 0.918 | -2 | +2 (cut 4.40) | high |
| 4 | 6.49 (195) | snap / scratch burst | grade snaps gold to blue, cut 6.63 | 0.15 | -4 | +4 (cut 6.63) | high |
| 5 | 6.73 (202) | low murmur / groan | angry fists | 0.239 | -27 | -3 (cut 6.63) | medium |
| 6 | 8.40 (252) | whoosh + fly-by | cut 8.60 Galaxy Theatre, airplane | 0.269 | -25 | +6 (cut 8.60) | high |
| 7 | 10.17 (305) | sub thump | cut 10.00-10.17, bubble 'i hate it' | 0.2 | +3 | -5 (cut 10.00) | high |
| 8 | 11.14 (334) | sub thump + tick (11.23) | pan cut 11.10, bubble | 0.2 | +4 | -1 (cut 11.10) | high |
| 9 | 12.30 (369) | sub thump + tick (12.49) | pan cut 12.33, bubble | 0.284 | +3 | +1 (cut 12.33) | high |
| 10 | 13.07 (392) | sub thump + tick (13.19) | whip back to wide 13.17, 'story.' | 0.229 | +3 | +3 (cut 13.17) | high |
| 11 | 13.59 (408) | sub thump + tick | cut 13.60 Odysseus chamber | 0.21 | -3 | +0 (cut 13.60) | high |
| 12 | 14.47 (434) | zip crack | spiral ribbon, 14.43-14.53 | 0.065 | -10 | +2 (cut 14.53) | high |
| 13 | 15.23 (457) | crack + sub thump (15.44) | cut 15.27 | 0.065 | -10 | +1 (cut 15.27) | high |
| 14 | 17.20 (516) | sub thump + tick | 'mastermind' highlighter | 0.075 | +3 | no cut within 10 f | high |
| 15 | 18.00 (540) | tick + sub thump | cut 18.03 to Nolan card | 0.06 | +2 | +1 (cut 18.03) | high |
| 16 | 19.90 (597) | sub thump + crack | zoom-out cut 20.00 | 0.205 | +4 | +3 (cut 20.00) | high |
| 17 | 21.13 (634) | low slide 0.44 s | tablet slides onto desk 21.10 | 0.444 | +4 | -1 (cut 21.10) | high |
| 18 | 23.22 (697) | sub thump + crack | punch-in cut 23.30 | 0.22 | +3 | +2 (cut 23.30) | high |
| 19 | 25.86 (776) | sub thump / pull-back | zoom-out cut 26.03 | 0.564 | +3 | +5 (cut 26.03) | high |

The rea-video `sfx/sfx_XX.wav` labels ("ding", "pop", "other") are mostly wrong about type. Their times are roughly right for about half of them, which matches the brief's estimate that about 40% are real. Examples:
- ref2 F4 "click" at 8.0, 8.4, 16.2 and 17.3 is really the reused 2 kHz label tick.
- ref2 F5 "pop" is the sub swells.
- ref3 F1 "ding" at 10.1, 11.1, 15.2, 21.1, 23.1 and 25.9 is really the 55 Hz sub thump on cuts.

### House rules (judgement drawn from the lists)

- **Every motion cut gets a transient.** A short high-frequency crack (60–90 ms, centroid 7–9 kHz) peaks on the cut frame (ref1, ref2), or a 0.2 s, 55 Hz sub thump lands on the cut (ref3, every cut from 10 s to 26 s).
- **Big transitions get a pre-lap:** a sub swell (about 0.4 s, around 45 Hz) starts 7–9 frames before the cut, with the crack on the cut (ref2: 2.5, 12.2, 14.2, 18.3, 20.2, 25.6, 28.7, 36.5 s).
- **Label pops get one tick sample, reused every time** (ref2 uses it 6×: Oil, Pastel, Paper, Fear, Isolation, Anxiety). It sits 2–3 LU under the voice, louder than you would expect.
- **Typed text gets a typing train** (ref1: 3.3–4.0, 8.3–9.3, 18.9–20.0 and 30.3–30.9 s).
- **Physical actions get literal Foley:** paper rip (ref2 4.65), crumple (ref1 14.5–15.7), shutter barrage (ref2 32.4, ref3 4.9–5.7), plane fly-by (ref2 10.6), crowd cheer and groan (ref3 4.3–6.7), sonar sweep (ref1 13.7).
- **No risers longer than about 0.4 s.** No reverb tails on SFX. SFX play over speech, not only in pauses: 63–79% start during a word.
- **Not every word card gets a sound.** ref2's "And / here's / a / strange / fact" cards are silent: Neon heard ticks there, but the stems show none.

---

## 5. A/V sync

### Measured

From `av_sync.png` and the JSON field `sync`:

- **SFX onset against the nearest cut** (events within 10 frames): the median lead is +1.7 frames in ref1, +6.9 in ref2 (the pre-lap swells pull it up) and +2.0 in ref3. The distribution peaks at **+1 to +2 frames early**, with a second cluster at **+7 to +9 frames** (the swells).
- Transient peaks sit on the cut frame or 1 frame after it. In ref3 the peak lag against the visual change is +2.5 to +3.5 frames for the thumps, because a 0.2 s thump peaks late.
- **Cuts against word onsets:** the median of (nearest word onset minus cut) is +1.6, +0.25 and +0.9 frames. 68% of ref1's cuts land within 3 frames of a word onset (chance 51%); ref2 is at 42% (chance 47%) and ref3 at 56% (chance 49%). So 67–79% of cuts fall technically "inside" a word, mostly within its first frames.
- **Cuts against beats:** see §3. There is no lock.

### Judgement and rules

- Start the SFX 1–2 frames before the visual change so the transient peaks on the change. Start swells 8 frames before the cut.
- When a cut belongs to a word ("1892", a name, a date), cut 1 frame before the word onset. Elsewhere, cut on the action.
- Lock repeated label pops to the 0.5 s grid when the narration allows it.

---

## 6. Target per ref (quick reference)

| Target | Value |
|---|---|
| Integrated / TP / LRA | -14 LUFS / -1 dBTP (reference ≈ 0) / ≤ 3 LU (reference 1.7–1.9) |
| Voice | -15 LUFS momentary median while speaking; dry; mono centre |
| Music bed | -25 LUFS (ref2 style) up to -29; static, no ducking; full level at frame 0; down 10–15 dB under the CTA |
| SFX | ticks -3 LU, cracks -8 LU, whooshes -10 to -22 LU, thumps and swells about 0 LU (100 ms peak against the voice median) |
| Density | 41–49 SFX per minute |
| WPM | 156–163 narration (reference); 145–150 for the darker Wicked Ages read |

---

## 7. Neon's claims: verdicts

| Claim | Verdict |
|---|---|
| Same AI female American narrator across all three, dry, ~152–162 WPM | **Confirmed**: same spectrum and pitch; 152–157 WPM overall, 156–163 for the narration |
| ref1 ~92–96 BPM | **Plausible**: no stable grid; 0.64 s periodicity |
| ref2 ~112–116 BPM | **Wrong**: 120.0 |
| ref3 ~100–104 BPM, beat drop at 4.4 s | Tempo **wrong** (120.0). The 4.33 s "drop" is mostly the crowd and applause SFX plus a crack on the cut |
| Tight cut-to-beat sync (ref2, ref3) | **Not supported**: at or near chance |
| Music ducks smoothly under the voice and "blooms" in breaths | **Not supported**: the bed is static; the blooms are SFX |
| ref1 typing at 3.1–4.4, 8.2–9.5 and 30.2–31.0; crumple at 15.0–15.8; Wi-Fi/Bluetooth/GPS pops at 20.6/21.6/22.2 | **Confirmed**. The pill pops are low thumps, not clicks, at 20.67, 21.56 and 22.14 |
| ref2 paper rip 4.6, three label ticks 7.6/8.0/8.6, plane 10.2–11.6, three pings 15.8/16.2/17.4, shutters 33.0–33.8, implosion 34.0 | **Confirmed**. The real times are 4.65, 7.45/7.95/8.45, 10.64, 15.68/16.18/17.35, 32.4–33.6 and 33.74 |
| ref2 ticks on "And here's a strange fact" (18.6–19.4); typing at 39.6–41.0 | **Not found** in the stems |
| ref3 crowd cheer with shutters 4.4–6.4, record-scratch snap 6.5, bubble pops, highlighter 16.8 | Crowd and snap **confirmed**. The bubbles are sub thumps with ticks on cuts. The highlighter is at 17.20 (thump) |

---

## 8. Executable audio recipe

All parameters are also in `sound_spec.json` under `recipe`. Build everything at 48 kHz in 32-bit float. The frame grid is 30 fps, so 1 frame = 33.3 ms = 1,600 samples.

### 8.1 TTS (ElevenLabs; not called in this study)

- **Voice brief:** American English female, late 20s to 30s, crisp and articulate, bright upper-mid presence, confident explainer delivery that turns intrigued on hooks, no fry, no breathiness. In the voice library, filter for American female voices tagged narration, informative or news, and described as confident or crisp. Audition 3–4 voices on the ref2 script and compare against `ref2/stems/vocals.wav`: f0 median 195–205 Hz, 11–13 semitone range, about 158 WPM after pause edits.
- **Reference-match settings:** stability **0.40**, similarity **0.78**, style **0.25**, speaker boost on, speed **1.06**.
- **Wicked Ages (darker) settings:** stability 0.50, similarity 0.80, style 0.20, speed 1.00, aiming for 145–150 WPM. Keep the same voice for brand consistency.
- Use one call per sentence or pair of sentences. Spell names phonetically if they come out wrong: "Hedy LAM-ar", "Edvard MOONK", "oh-DISS-ee-us".
- **Pause edit:** cut silences at -45 dBFS. Commas get 0.18–0.40 s and sentences 0.22–0.55 s. Leave 0.7–1.0 s only before the twist and the CTA. Never leave gaps between words.

### 8.2 VO chain

1. High-pass 125 Hz at 24 dB/oct.
2. Match EQ to the reference bands: 100–200 Hz at -1 dB, 500 Hz–1 kHz at -5 dB, 1–2 kHz at -6 dB, 2–4 kHz at -9.5 dB, 4–6 kHz at -16 dB, 6–10 kHz at -18 dB, all relative to the 300 Hz–3 kHz band. The aim is a -3 dB/oct tilt.
3. De-ess 5.5–9 kHz so sibilant frames sit about 10.5 dB under vowel frames.
4. Compress 3:1 with a 5 ms attack and 60 ms release, for 4–6 dB of gain reduction on peaks.
5. Limit to a -3 dBFS ceiling.
6. Normalise to a **-15 LUFS momentary median** while speaking.
7. No reverb. Mono, centre.

This one-liner was tested and runs:

```
ffmpeg -i vo_raw.wav -af "highpass=f=125:poles=2,highpass=f=125:poles=2,equalizer=f=700:t=q:w=1.0:g=-3,equalizer=f=3000:t=q:w=1.2:g=-1.5,deesser=i=0.4:m=0.5:f=0.5,acompressor=threshold=-24dB:ratio=3:attack=5:release=60:makeup=3,alimiter=limit=0.7:attack=2:release=50" -ar 48000 vo_proc.wav
```

Then measure the result's long-term spectrum against `refs.N.voice.spectrum` in the JSON and trim the EQ to match.

### 8.3 Music edit

- Use a 120 BPM D-minor ostinato bed (§3 darker variant): from a library, or synthesised as in `recipe.music.synth_in_code`.
- Grid: 1 beat = 0.5 s = 15 frames; 1 bar = 2.0 s = 60 frames.
- Put the arrangement changes (drone only → ostinato in, the build, the stop on the twist, the outro) on story turns, snapped to the nearest bar line. Do not snap cuts.
- Set the bed to **-25 LUFS momentary** under the voice; use -27 to -29 if the script is dense.
- Do not duck. As an option, add 2 dB of sidechain (30 ms attack, 300 ms release) only if the track has a busy 1–4 kHz band.
- Start at full level on frame 0. Drop 10–15 dB across the CTA or the last 4–5 s, or end on a downbeat hit with a 0.3–0.5 s tail.

### 8.4 SFX palette

There are 15 sounds. Levels are 100 ms peaks against the voice's momentary median.

| id | use | measured model | synthesise in code | free source | level |
|---|---|---|---|---|---|
| tick | label, tag and date pops | ref2: 2 kHz, 40 ms, one sample reused 6× | 2.0 kHz sine, 1 ms attack, 35 ms exp decay, plus a 3 ms high-passed noise click at -12 dB | Freesound CC0 "ui tick" | -3 LU |
| cut_crack | whip and motion cuts | 60–90 ms, centroid 7–9 kHz, peak on the cut | white noise, high-pass 2 kHz, 1 ms attack, 50 ms decay | Freesound "swish transient" | -8 LU |
| sub_swell | pre-lap into big transitions | 0.4 s, ~45 Hz, starts 7–9 frames early | sine rising 35→60 Hz over 0.27 s with a +15 dB ramp, ending at the cut, plus a 0.1 s band-passed noise layer | synth | 0 LU |
| sub_thump | hard cuts, bubbles, zooms | 0.2 s, ~55 Hz, starts 0–1 frame early | sine dropping 90→48 Hz in 40 ms, 180 ms decay, soft clip, plus a 3 kHz click at -15 dB so it is heard on phones | synth | -2 LU |
| air_whoosh | pans, slides, push-ins | 0.3–0.6 s, centroid 1–6.5 kHz | pink noise through a resonant band-pass sweeping 400 Hz→4 kHz→1.5 kHz, with a Hann envelope peaking 60% of the way in | Freesound / Pixabay "whoosh" | -14 LU |
| typing | typed captions | 5–8 clicks, about 130 ms apart, centroid 5–9 kHz | per key: a 4 ms high-passed noise burst plus a 10 ms 1.2 kHz damped sine; random spacing 80–160 ms | Freesound "typewriter key" | -20 LU |
| paper_rip | torn labels, documents | 3 bursts of 80–180 ms, centroid 2.2–3 kHz | noise ×3 with 200 Hz random amplitude modulation, band-pass 1.5–6 kHz | Freesound "paper tear" | -14 LU |
| paper_crumple | discarded or burned edicts | 6 bursts over 1.3 s | 6–10 crackle bursts at random 100–250 ms spacing, ending in a 300 Hz thud | Freesound "paper crumple" | -9 LU |
| shutter_barrage | flashes, spotlight | transients 0.1–0.15 s apart over a swell | each shutter is two 6 ms clicks 40 ms apart; 8–12 of them, accelerating | Freesound "camera shutter" | -20 LU |
| flash_riser | white flash, time jump | 0.2 s burst at 14 kHz, then a 0.9 s boom | 2-beat band-pass noise riser into a 0.2 s 8–16 kHz burst, with a sub_swell tail | synth / Pixabay "riser" | -9 LU |
| implosion | image collapses to a point | 0.7 s broadband plus sub | reversed air_whoosh into a sub_thump on the collapse frame | synth | -12 LU |
| ding_hit | title or CTA hit | broadband hit with a tonal partial, centroid 3.2 kHz | bell partials at 1, 2.76 and 5.4 × 520 Hz with a 1.2 s decay, plus a crack. Dark version: a 98 Hz church bell with a 3 s decay | Freesound "church bell single" | -9 LU |
| flyby | projectiles, aircraft, arrows | 1.6 s band noise, centroid 1.6 kHz | band-passed noise plus a 90 Hz saw, Doppler glide down 3 semitones, pan L→R | Freesound "arrow whoosh", "cannonball" | -11 LU |
| crowd | cheer, murmur, groan | ref3 applause; murmur 26 LU under the voice | library only | Freesound CC0 "medieval crowd", "angry mob" | -15 LU |
| dark_foley_kit | Wicked Ages swaps | not in the references | quill scratch: 2–4 kHz noise strokes of 150 ms. Wax seal: sub_thump plus a 40 ms 800 Hz squish. Chains, creaks and fire come from the library | Freesound CC0, Sonniss GDC bundles | -14 LU |

Licences to note: Pixabay SFX needs no credit. ZapSplat's free tier needs attribution. **BBC Sound Effects (RemArc) is not cleared for a monetised YouTube channel.** Sonniss GDC bundles are royalty-free for commercial use.

### 8.5 Placement rules

1. Aim for one SFX every 1.2–1.5 s. They may overlap the voice.
2. Every motion cut gets `cut_crack`, starting 1–2 frames early so it peaks on the cut.
3. Chapter transitions get `sub_swell` starting 8 frames early, then `cut_crack` on the cut.
4. In a fast montage, every hard cut gets `sub_thump`. Use either the ref2 pattern or the ref3 pattern for a whole video, not both.
5. All label and date pops in a video use the same `tick` sample. Space a series of labels on 0.5 s if the VO allows it.
6. Typed text gets `typing`. Physical actions get literal Foley: rip, crumple, shutter, bell, crowd.
7. Pick one convention for word cards (all clicked or all silent) and keep it for the whole video.
8. Each video draws from at most 4–6 samples plus its literal Foley moments.
9. No reverb on SFX. Pan only whooshes and fly-bys.

### 8.6 Master

1. Buses: voice at -15 LUFS momentary, music at -25 LUFS momentary, SFX at the palette levels.
2. Glue compressor: 2:1, 1–2 dB of gain reduction, 10 ms attack, 100 ms release.
3. True-peak limiter: ceiling -1.0 dBTP, 4× oversampled.
4. Two-pass loudnorm to -14 LUFS:
   ```
   ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=3:print_format=json -f null -
   ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=3:measured_I=..:measured_TP=..:measured_LRA=..:measured_thresh=..:offset=..:linear=true -ar 48000 master.wav
   ```
5. Verify with `ebur128=peak=true`: I = -14 ±0.3, TP ≤ -1.0, LRA ≤ 3, short-term between -15.5 and -12.7.
6. Deliver AAC at 48 kHz, 256 kbps.

---

## 9. Uncertainties

- **The stems are model separations.** The instrumental stem contains the SFX, and the effects stem is mono, gated, and catches some music bass. SFX levels and the music-in-gap levels carry about ±3 dB of error. The SFX stereo image cannot be measured.
- **Some SFX identities are inferred** from spectra, timing and Neon's notes, because I did not listen. These are marked medium or low: the ref1 25.5–26.4 tick train, the ref1 radio pulses, the ref2 frame creak at 6.49, and the ref3 groan at 6.73.
- **Not everything was caught.** Quiet SFX under music (for example the ref2 CTA typing) may have been missed, so the counts are lower bounds.
- **Ref1 has no reliable tempo**, and its 94 BPM is a weak candidate. ref2's mode (major or minor) is unresolved because the thirds are rarely sounded. The ref3 chroma is noisy because of the drums.
- **Visual events** come from frame differences and breakdown cuts. Smooth camera moves have no sharp frame peak, so some leads were measured against the nearest cut instead.
- **Word timing** is ±0.05 s, and onsets after long pauses were corrected by hand (listed in §2).
- **TTS settings are inferred** from the prosody measurements, not known. Confirm them by A/B against `ref2/stems/vocals.wav`.
- **Loudness on the original AAC decode** depends on the decoder: the TP figures come from ffmpeg's decoder.

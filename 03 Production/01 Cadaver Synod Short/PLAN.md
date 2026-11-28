<!-- Sonnet Plan agent output, 2026-11-25. Not yet reviewed by Opus or approved by the user. -->

# THE CADAVER SYNOD (897) — Wicked Ages Short, 1080x1920, 30 fps, 1800 f (60.0 s)

Playbook read in full (§1–§11). Everything below uses it. Frames are estimates at about 148 WPM and must be re-snapped to `words.json` (cut at the first word's onset minus 1 f).

## 0. Decisions

**One look: dark tenebrist oil painting with Byzantine gilt accents.** Reasons:
- Solid painted masses key cleanly off flat grey. Engraving hatching leaves grey fringes and fights the §2.4 halftone screen.
- Gold-leaf glints and candle chiaroscuro map straight onto the #B08A3E and #16120F palette.
- Painted faces count as "period art" under §7.1(3), so the hold ceiling is 3 s instead of 1.5 s for photoreal people. Painted figures also pass image-generator filters more easily.
- Painterly shapes forgive imperfect depth splits in the 2.5D rig.

**Grade:** family A (museum brown) remapped to crypt black and gold. Global 4.5 px / 45° halftone at about 2% (×1.5 at 1080), vignette ×0.65 corners, highlights capped at about 205–215, no animated grain.

**Colour use:**
- Crimson #7A1C1A appears only on GUILTY, the severed-fingers beat, STRANGLED, and the "annulled" strike-through.
- Year-stamp underlines are gold.
- The magnifier glow is gold, not the red of ref2.

**Cut density.** The 24-shot cap and the cut targets conflict slightly. I used 24 shots with cuts per 10 s of 7 / 4 / 3 / 3 / 4 / 2 (23 cuts). Long shots are filled with in-shot events: card slides, crumple stages, odometer, water, fire, dust.

**Hard-cut share.** About 83% of cuts are hard. The named transitions are the smoke wipe (opening), portal (f449), whip (inside shot 17), warm-to-cold match cut (f1331), and box collapse (f1655).

**Fallback splits** if the contact sheet reads static (adds 3 shots): shot 9 at f394, shot 12 at f647, shot 19 at f1262.

## 1. SCRIPT (141 words; about 57.7 s spoken at about 148 WPM; "/" marks T12 caption chunks)

> **HOOK** Could you put / a dead pope / on trial? / They did.
> **YEAR** January, / 897.
> **FACTS** Pope Formosus / had been dead / nine months. Pope Stephen / the Sixth / ordered him / dug up. Chroniclers say / the corpse was robed / and enthroned / in the Lateran.
> **TURN** Then the trial / began.
> **EVIDENCE** A deacon / spoke for / the corpse. The charges: / perjury, / and ruling Rome / while still / bishop of Porto. Church law / forbade / switching sees. Guilty. His acts / and ordinations / were annulled. The three blessing / fingers / of his right hand / were cut off. Buried in / a common grave, / then thrown / into the Tiber. Legend says / a monk / pulled him / from the river. Some accounts say / the Lateran / itself / then collapsed.
> *(0.8 s silence)*
> **TWIST / PAYOFF** But Rome / was outraged. Stephen was / deposed, jailed, / and strangled / that summer. Theodore the Second / reburied Formosus / in Saint Peter's. John the Ninth / banned trials / of the dead.
> *(music stops)*
> **CTA** Follow / Wicked Ages / for more.

**Word count:** 8+2+2+7+8+11+4+6+11+5+1+6+11+10+9+8+4+8+8+8+5 = 142 by the sentence count. In the final text "ruling … while still" replaces "taking … while already" at the same length, so the total stays 142. Use whichever count `words.json` returns. The target of 140–150 is met either way.

**Structure:** hook, year stamp, three facts, turn ("Then the trial began"), evidence, twist after the 0.8 s pause, payoff, CTA.

**Pace:** 0.8 s pause before "But Rome"; 0.5–0.7 s before the CTA. Build with `GAPK=0.9` if the read runs long.

**Disputed or tradition, and how the script words it:**
- Robed and enthroned, the deacon answering, the three fingers, and the common grave come from partisan accounts written later. "Chroniclers say" covers the robed-and-enthroned line. The shot 11 sticker reads "CHRONICLE ACCOUNT" to cover the deacon.
- The monk or hermit who recovered the body is legend. The script says "Legend says" and the shot 18 tag reads "TRADITION, NOT RECORD".
- The Lateran collapse is only "some accounts" and the tag reads "DISPUTED". The script does not claim it was caused by the trial.
- Firm facts:
  - Formosus died April 896.
  - The synod met in January 897; the exact day is not firm.
  - Charges included perjury and translation (he was bishop of Porto).
  - Stephen was deposed, jailed and strangled in summer 897.
  - Theodore II reburied the body in Saint Peter's in December 897 after reigning about 20 days.
  - John IX's council in 898 banned trials of the dead.
- **Omitted for time:** Sergius III reaffirmed the Cadaver Synod in 904. Put this in the pinned comment or description.

## 2. SHOT LIST (24 shots)

**Layer codes:** P = plate, C = cut-out, R = prop, code = made in motlab.

**Caption rules:**
- **T12** (Cormorant Garamond Medium Italic, bone, soft shadow) runs on every shot at the chunk breaks above. Swap at onset minus 1 f, hold 30 f at most, jump position within band x 24–82% / y 37–73%, at least 6% apart.
- **T8** = keyword labels (Cormorant SC Bold, gold, hard-in, house tick).
- **T5** = year stamp (one only).
- **T6** = gold-foil torn tag.
- **T7** = tilted heavy caps.
- **T14** = big roman word.

**Music:** the bed runs from f0 at −25 LUFS with no fade and no ducking (details in §4). Only changes are noted per shot.

**Window 0–10 s (7 cuts)**

1. **f0–35 (0.0–1.2)** VO: "Could you put".
   - Screen: empty throne in a torch-lit hall. Smoke wipe reveals the plate.
   - Layers: P plate_lateran_hall_warm, code smoke + gold cone with flicker.
   - Text: T12.
   - Camera / transition: arrival 45 f. Smoke wipe open 20 f.
   - SFX: sub_swell (starts f0 for the first 8 f), cut_crack.
   - Music: D drone alone, full level.
2. **f35–78 (1.2–2.6)** VO: "a dead pope on".
   - Screen: tight on the shrouded corpse on that throne, face in shadow.
   - Layers: P hall (crop B), C cut_formosus_enthroned, code cone.
   - Text: T12.
   - Camera: push-in +10% (single-object emphasis). Hard cut.
   - SFX: sub_thump.
3. **f78–127 (2.6–4.2)** VO: "trial? They did."
   - Screen: row of stern judges in the same hall.
   - Layers: P hall (crop A), C cut_clerics_row, blurred C cut_torch_crowd silhouette crossing at 4×.
   - Text: T12, T7 "THEY DID." tilted −12°, word-pop at f98.
   - Camera: pull-out, exit rot −10°. Hard cut.
   - SFX: tick, thump on "did".
   - Music: drone.
4. **f127–156 (4.2–5.2)** VO: "January, 897."
   - Screen: moonlit Lateran skyline.
   - Layers: P plate_lateran_exterior_night, code.
   - Text: **T5 "JANUARY 897"** (9.9% height, gold underline wipe 7 f), T8 "THE CADAVER SYNOD" small.
   - Camera: arrival.
   - SFX: ding_hit (98 Hz bell), sub boom at f126.
   - Music: **ostinato enters f120** (bar 3 downbeat, leads by 7 f), sub swell from f118.
5. **f156–210 (5.2–7.0)** VO: "Pope Formosus had been dead".
   - Screen: gilt portrait hanging on a nail swings like a pendulum.
   - Layers: P plate_wall_portrait, R prop_portrait_frame, code swing and shadow.
   - Text: T12, T8 "POPE FORMOSUS" at f168.
   - Camera: **pendulum** +28/−14/+6/−2/0 about the nail, over about 72 f. Slow drift +3%. Hard cut.
   - SFX: creak, thump at f160, tick.
6. **f210–240 (7.0–8.0)** VO: "nine months."
   - Screen: month odometer rolls backward from JAN 897 to APR 896 (9 steps) over the dimmed crypt. It lands on T8 "DIED APRIL 896".
   - Layers: P plate_crypt_tomb (dimmed), code odometer (T3 Cormorant Bold Italic).
   - Camera: drift. Hard cut.
   - SFX: brass ratchet tick ×9.
7. **f240–282 (8.0–9.4)** VO: "Pope Stephen the Sixth".
   - Screen: gaunt accusing pope slides in.
   - Layers: P hall (crop C), C cut_stephen_vi, code cone.
   - Text: T6 gold-foil tag "STEPHEN VI" torn reveal 11 f at f251 (T8 sub-line "POPE, 896–897").
   - Camera: slide-in cut-out (x+196 to 0, scale 1.175 to 1, 22 f). Hard cut.
   - SFX: whoosh, paper_rip.
8. **f282–333 (9.4–11.1)** VO: "ordered him dug up."
   - Screen: gravediggers by the open sarcophagus, cold light shaft.
   - Layers: P plate_crypt_tomb, C cut_gravediggers, code dust motes.
   - Text: T12, T8 "EXHUMED" at f(10.15 s).
   - Camera: pull-out, exit rot −10° into the next shot. Hard cut.
   - SFX: stone drag, spade scrape, thump.

**Window 10–20 s (4 cuts)**

9. **f333–459 (11.1–15.3, 4.2 s composite)** VO: "Chroniclers say the corpse was robed and enthroned in the Lateran."
   - Screen: pull-out from the shrouded hands and vestments to the whole enthroned corpse in the hall.
   - Layers: P hall, C cut_formosus_enthroned (micro-motion 12 fps, ±2° limb pins, breathing only on cloth), blurred cleric silhouette crossing at 4× at f360, code cone flicker 4–8%.
   - Text: T12, T6 "CHRONICLE ACCOUNT" at f334, T8 "THE LATERAN" at f441.
   - Camera: pull-out 90 f to scale 0.85, then **portal** zoom-through f449–459 into the dark doorway. Black square mask expoIn, bone glow peaks at f+7.
   - SFX: crowd bed −15, flyby at f360, flash_riser f440–449, thump f452.
   - Music: reverse cymbal f419–449.
10. **f459–510 (15.3–17.0)** VO: "Then the trial began."
    - Screen: judging hall, torch glow.
    - Layers: P hall (crop D), C cut_clerics_row, blurred C cut_torch_crowd crossing at 4×.
    - Text: T12.
    - Camera: defocus-in 4 f, arrival. Hard cut.
    - SFX: crowd murmur, low door boom.
11. **f510–582 (17.0–19.4)** VO: "A deacon spoke for the corpse."
    - Screen: trembling deacon beside the enthroned corpse.
    - Layers: P hall, C cut_deacon (hands ±2° at 12 fps), C cut_formosus_enthroned (small, background).
    - Text: T12, T8 "A DEACON ANSWERS" at f521.
    - Camera: pull-out to 0.9. Hard cut.
    - SFX: cloth rustle, thump.
12. **f582–708 (19.4–23.6, 4.2 s composite)** VO: "The charges: perjury, and ruling Rome while still bishop of Porto."
    - Screen: charge sheet on the desk. Magnifier pill slides along the lines. Cards slide in at 21–27 f stagger.
    - Layers: P plate_scriptorium_desk, R prop_charge_manuscript, code magnifier (gold border and glow, cone 35–50%).
    - Text: T12, T8 "PERJURY" f603, T8 "ROME" f636, T6 "BISHOP OF PORTO" f667.
    - Camera: pan 300 px, drift. Hard cut.
    - SFX: quill scratch, tick ×3 (house tick, 0.5 s spacing).
13. **f708–770 (23.6–25.7)** VO: "Church law forbade switching sees."
    - Screen: the manuscript rotated, wax seal, candle.
    - Layers: P desk (crop B), R manuscript, code wax seal.
    - Text: T12, T6 "TRANSLATION FORBIDDEN" at f730.
    - Camera: arrival, drift. Hard cut.
    - SFX: paper_rip, thump.

**Window 20–30 s (3 cuts)**

14. **f770–868 (25.7–28.95)** VO: "Guilty. His acts and ordinations were annulled."
    - Screen: GUILTY slams in. The decree then crumples and burns.
    - Layers: P desk, R manuscript (4–6 crumple stages on 3s, code fire mask and embers), code stamp.
    - Text: **T14 "GUILTY."** with crimson underline wipe 7 f at f770. T12 "His acts / and ordinations". T8 "ANNULLED" at f851 with a crimson strike-through.
    - Camera: exit rot −10° at the end. Hard cut.
    - SFX: sub boom, paper_crumple, fire foley, thump on "annulled".
    - **Hero Foley 1.**
15. **f868–953 (28.95–31.8)** VO: "The three blessing fingers of his right hand".
    - Screen: pale hand in blessing, three fingers lit gold. Gold glint sweep over the fingers.
    - Layers: crypt black + gold cone (code), C cut_hand_blessing, code dust motes.
    - Text: T12, T8 "THREE FINGERS" at f880.
    - Camera: slow push +6% (stays on one object). Hard cut.
    - SFX: tick, quiet room tone.

**Window 30–40 s (3 cuts)**

16. **f953–994 (31.8–33.1)** VO: "were cut off."
    - Screen: a bone-coloured blade glint sweeps diagonally (17 f). The three fingers are masked away. A thin crimson hairline marks the cut. Nothing graphic.
    - Layers: same as 15, plus code glint and mask.
    - Text: T12, T8 "CUT OFF" with a crimson underline.
    - Camera: pull-out to 0.7, exit rot −12°. Hard cut.
    - SFX: blade shing (synth), sub_thump, 4 f of silence.
17. **f994–1109 (33.1–37.0, 3.8 s)** VO: "Buried in a common grave, then thrown into the Tiber."
    - Screen: 17a (f994–1046) misty common grave with a lantern. 17b (f1051–1109) river at night. A dark shrouded bundle silhouette arcs in and sinks with ripple rings.
    - Layers: 17a P plate_common_grave, blurred crowd silhouette; 17b P plate_tiber_night with code water ripples and a vector bundle silhouette.
    - Text: T12, T8 "COMMON GRAVE" at f1027, T8 "THE TIBER" at f1091.
    - Camera: whip zoom 5 f at f1046–1051 (named transition, 8-sample motion blur). Pull-out on 17b. Hard cut.
    - SFX: whoosh, muffled splash, water bed.
18. **f1109–1213 (37.0–40.4, 3.5 s)** VO: "Legend says a monk pulled him from the river."
    - Screen: hooded monk with a lantern hauls a shrouded bundle on a rope along the bank. Moving river, reeds crossing.
    - Layers: P plate_tiber_night (crop B), C cut_monk_bundle, code water, blurred reed silhouette crossing at 4×.
    - Text: T12, T6 "TRADITION, NOT RECORD" at f1110.
    - Camera: pull-out, drift. Hard cut.
    - SFX: water lap, rope creak, thump.

**Window 40–50 s (4 cuts)**

19. **f1213–1331 (40.4–44.4, 3.9 s composite)** VO: "Some accounts say the Lateran itself then collapsed." Silence f1312–1331.
    - Screen: warm Lateran hall. At "collapsed" (f1289) cracks open, 12 f camera shake, procedural rubble falls, dust fills the frame and settles. The frame is composed to match the next shot.
    - Layers: P plate_lateran_hall_warm, code crack lines, debris particles, dust.
    - Text: T12, T6 "DISPUTED" at f1214.
    - Camera: arrival, shake, hold. **Warm-to-cold match cut** at f1331.
    - SFX: low rumble, stone crash, distant bell at f1300, then silence from f1312.
    - Music: drops to drone alone for the pause.
    - **Hero Foley 2.**
20. **f1331–1382 (44.4–46.1)** VO: "But Rome was outraged."
    - Screen: same framing as shot 19, regraded cold slate (#3a4046 to #59636b). Torch crowd with raised fists fills the foreground.
    - Layers: P hall (cold regrade, code), C cut_torch_crowd, blurred crowd silhouette crossing at 4×.
    - Text: T12, T8 "OUTRAGE" at f1346 (bone, no crimson).
    - Camera: arrival, drift. Match cut in, hard cut out.
    - SFX: sub_swell from f1322 (starts 8–9 f early), crowd roar swell −15, thump on the cut.
    - Music: Phrygian Eb on the reveal. Ostinato returns at f1380 (bar 23 downbeat).
21. **f1382–1476 (46.1–49.2, 3.1 s)** VO: "Stephen was deposed, jailed, and strangled that summer."
    - Screen: cold Stephen cut-out in a cell. Bars slam in at "jailed". The candle cone snuffs out at "strangled". Nothing graphic.
    - Layers: P plate_prison_cell, C cut_stephen_vi (cold regrade), code bars (vector), code candle cone.
    - Text: T8 stagger "DEPOSED" f1404, "JAILED" f1415, "STRANGLED" f1436 (crimson stamp), small T5 "SUMMER 897" at f1457. T12.
    - Camera: drift, then act-end exit rot −30° in the last 18 f. Hard cut with **rotational match**.
    - SFX: thump on each label, iron bar slam, snuff-out hiss.
22. **f1476–1569 (49.2–52.3, 3.1 s)** VO: "Theodore the Second reburied Formosus in Saint Peter's."
    - Screen: the nave returns to warm gold. Pallbearers carry a shrouded bier. The −30° rotation unwinds to 0 over 20 f.
    - Layers: P plate_peters_nave, C cut_pallbearers, code candle bokeh.
    - Text: T12, T8 "THEODORE II" at f1477, T8 "ST PETER'S" at f1540.
    - Camera: pull-out 90 f. Hard cut.
    - SFX: low bell, footsteps on stone.
    - Music: bar resolves toward D.

**Window 50–60 s (2 cuts)**

23. **f1569–1655 (52.3–55.2)** VO: "John the Ninth banned trials of the dead."
    - Screen: clean decree with a wax seal pressing down. Year ticks 897 to 898.
    - Layers: P desk (crop C), R manuscript (clean), code seal, code odometer.
    - Text: T5 small "898" at f1570 (odometer, one step), T14 "BANNED." at f1602, T12.
    - Camera: arrival, drift.
    - SFX: tick, wax-seal stamp thump at f1602.
    - Music: **final downbeat hit at f1620** (bar 27); drone tail fades by f1665.
24. **f1655–1800 (55.2–60.0)** VO: "Follow Wicked Ages for more." (f1677–1731).
    - Screen: **box collapse** 18 f (bars top and bottom, frame shrinks to a glowing box, then a point), then the end card. Crest, "WICKED AGES" in Cormorant Bold gold, "FOLLOW" in T15 Cormorant Bold Italic bone, two lines, bleeding off the left edge. Hold 145 f.
    - Layers: all code.
    - Camera: collapse, then a settled hold.
    - SFX: implosion at f1655.
    - Music: **none** (drone tail at −30 dB only). The CTA plays dry.
    - **Hero Foley 3.**

**Safe zones:** nothing important in the top 220 px, bottom 380 px or right 120 px. Captions stay in the T12 band.

## 3. ASSET LIST (20 Google Flow stills)

**Paste before every prompt (STYLE):**
> Tenebrist oil painting on aged panel in the spirit of dark Byzantine-medieval art, single candle or torch as the only light source, deep crypt-black shadows (#16120F), tarnished gold light (#B08A3E), bone-ivory highlights (#ECE4D4), earthy muted palette, visible brushwork, fine craquelure, hints of gold leaf, 9th-century Rome. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.

**Append to every cut_ and prop_ prompt (CUT):**
> Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background.

**Order of generation:** make plate_lateran_hall_warm first, then use it as the style reference for the rest, so the set stays consistent.

### Plates (9:16)

| ID | Prompt body | Shots |
|---|---|---|
| plate_lateran_hall_warm | Interior of a vast 9th-century Roman basilica at night, tall stone columns receding into darkness, a raised empty stone throne with a worn cushion at centre on three steps, rows of stone benches at both sides, a dark arched doorway far behind the throne, two iron torches on the nearest columns casting gold light, floating dust, eye-level camera, symmetrical, large empty dark floor in the lower third for cut-outs, no people. | 1–3, 7, 9–11, 19, 20 (cold regrade) |
| plate_crypt_tomb | Stone burial crypt beneath a Roman church, low vaulted ceiling, one open stone sarcophagus at centre with its heavy lid pushed ajar and the inside in black shadow, a shaft of cold pale moonlight from a ceiling grate, torch glow at the left edge, wet flagstones, cobwebs, no people, nothing inside the sarcophagus visible. | 6, 8 |
| plate_scriptorium_desk | Three-quarter overhead view of a dark oak writing desk in a medieval scriptorium, bare wood surface, a candle in a bronze holder at upper left, an inkwell and quill at the edge, an empty clear centre for a document, soft gold pool of candlelight, black corners, no writing, no people. | 12, 13, 14, 23 |
| plate_wall_portrait | Bare rough dark stone wall in a candlelit monastic room, one large iron nail at upper centre, faint gold wash from a candle off frame at lower left, mostly empty with lots of dark negative space, plaster cracks, no objects, no people. | 5 |
| plate_lateran_exterior_night | Medieval Rome at night from a low hill, the Lateran basilica and its tower silhouetted against a deep indigo sky with a pale moon, scattered gold-lit windows, mist over the rooftops, ruined Roman arches dark in the foreground, empty streets, no people. | 4 |
| plate_common_grave | A shallow open mass-grave pit in churned dark earth outside city walls at night, leaning plain wooden crosses, mist, one distant lantern on a post, cold blue-grey light, bare earth, no bodies, no bones, no people. | 17a |
| plate_tiber_night | The River Tiber at night, wide dark water with moonlit ripples across the upper two thirds, reed-covered muddy bank in the lower foreground, a faint stone arch bridge in the distance, cold silver moonlight with a touch of gold from a distant lantern, mist, no people, no boats. | 17b, 18 |
| plate_prison_cell | Narrow medieval stone prison cell, a small arched window without bars high on the wall letting in one shaft of cold moonlight onto straw and flagstones, damp walls, dark corners, empty, no people. | 21 |
| plate_peters_nave | Interior of the old Constantinian St Peter's basilica, long nave with colonnades receding, a mosaic apse glinting gold at the far end, many small candles and soft gold light, incense haze, polished floor reflecting candlelight, empty, no people. | 22 |

### Cut-outs (CUT line appended to each)

| ID | Ratio | Prompt body | Shots |
|---|---|---|---|
| cut_formosus_enthroned | 9:16 | A dead pope seated upright on a plain carved stone throne, slumped slightly, in full 9th-century papal vestments: gold-embroidered chasuble, white pallium with dark crosses, tall rounded mitre. The face is in deep shadow beneath the mitre with at most a hint of sunken cheekbones. Hands limp and folded in the lap, wrapped in fine linen. Dignified and eerie, not gory, no wounds, no exposed bones. Full figure including the throne, frontal view. | 2, 9, 11 |
| cut_clerics_row | 1:1 | A row of six judging clerics standing shoulder to shoulder in dark robes and black cowls, a few in bishops' mitres and gold copes, stern faces lit by candlelight, hands tucked in sleeves, frontal view, slight variation in height, full figures to the feet. | 3, 10 |
| cut_stephen_vi | 9:16 | A gaunt, hard-eyed pope in his fifties in dark oxblood and gold 9th-century papal vestments with a tall mitre, three-quarter view facing left, one arm extended with a finger pointing in accusation, imperious expression, full figure. | 7, 21 |
| cut_deacon | 9:16 | A young beardless deacon in a plain white alb with a dull-gold-trimmed dalmatic, hunched, hands clasped tightly in front, eyes lowered, frightened, three-quarter view facing right, full figure. | 11 |
| cut_torch_crowd | 1:1 | A tight group of seven Roman townspeople in rough tunics and hooded cloaks, raised fists, two holding burning torches with small contained flames, angry faces, overlapping, frontal view, full figures to the feet. | 3, 10, 20; also blurred foreground silhouette |
| cut_monk_bundle | 9:16 | A lone hooded monk in a rough brown habit, three-quarter view, holding a small lantern in one hand and hauling a heavy rope with the other. The rope leads to a linen-wrapped shrouded bundle at his feet with no body parts visible. Weary, solemn, not gory, full figure. | 18 |
| cut_pallbearers | 1:1 | Four monks in dark habits with hoods up, carrying on their shoulders a wooden bier bearing a linen-shrouded body under a gold-embroidered cloth, side view moving left, solemn procession, full figures to the feet, no body parts visible. | 22 |
| cut_gravediggers | 1:1 | Two grim gravediggers in ragged tunics and hooded cloaks, one with a spade over his shoulder and one with a crowbar, backs partly turned, three-quarter view, full figures to the feet. | 8 |
| cut_hand_blessing | 1:1 | A single pale waxen right hand of an elderly man, palm out in the Latin blessing, thumb, index and middle fingers extended and the other two folded, a plain gold ring, the cuff of a gold-embroidered white sleeve at the wrist, painted at large scale, calm, no wounds, no blood. | 15, 16 |

### Props (CUT line appended to each, 1:1)

| ID | Prompt body | Shots |
|---|---|---|
| prop_portrait_frame | A hanging portrait in an ornate tarnished-gilt frame with a small hanging ring at the top. The painting shows the head and shoulders of an elderly bearded pope in 9th-century vestments against a dark background, solemn and noble. Frame fully visible. | 5 |
| prop_charge_manuscript | An aged open parchment manuscript, flat top-down, rows of abstract ink strokes only (no legible glyphs), a large oxblood-and-gold illuminated initial at top left, a wax seal on a cord at the bottom, slightly curled edges, warm candle tone. | 12, 13, 14, 23 |

**Key and checks:** run `key.py`, check edges for grey fringe, re-key with a tighter `--tol` if needed. Log each asset in `SOURCES.md`.

### Made in code instead
- Smoke wipe (fbm, 3 plates at 1 / 1.3 / 1.7×) and dust motes or bokeh
- Global halftone, vignette, and dust grain
- Gold light cones with flicker, candle bloom
- Warm-to-cold regrade (shot 20 reuses the shot 19 plate through a code grade)
- Parchment textures for cards and tags, torn tag edges (std 0.77 px, fibre rim)
- All type: T5 stamp and underline wipe, T8 labels, T6 tags, T7, T12 captions, T14, T15
- Odometers (month roll, 897 to 898)
- Magnifier pill and cone, portal mask and glow, box collapse bars and end-card crest
- River water ripples and the shrouded bundle silhouette
- Crumple stages (mesh warp of the manuscript), fire mask, embers
- Glint and blade sweeps, crack lines, debris, dust, camera shake
- Prison bars (vector), candle snuff cone, wax seal, pendulum shadow
- Blurred foreground silhouettes (from the crowd cut-out and from vector blobs)
- Pendulum and micro-motion rigs (`puppet.js`)
- All SFX (`synth_sfx.py`) and the music edit and mix

## 4. MUSIC AND SFX PLAN

The bed is a dark 120 BPM D-minor underscore (progression Dm–Bb–C–A, two bars each; cello drone D, 8th-note piano or pizzicato ostinato D–A–F–A, sub boom on dates, Phrygian Eb on reveals). It runs at about −25 LUFS, static, with no ducking and no fade-in. The drone is alone f0–120. The ostinato enters at f120, seven frames before the year stamp. A reverse cymbal runs f419–449 into the portal. The bed drops to drone for the pause (f1300–1380), then the ostinato returns at f1380. A final downbeat hit lands at f1620, the tail is gone by f1665, and the end card plays dry. Source or generate the bed and log the licence. Do not embed a commercial track. SFX run at about 45 per minute, 1–2 f ahead of the visuals, swells starting 7–9 f early:
- **Movement glue:** whoosh and parchment slides on moves.
- **Text punctuation:** one house tick for every label, a brass ratchet on odometers.
- **Three hero Foley moments only:** the decree crumple and fire (shot 14), the Lateran crash with the distant bell (shot 19), and the implosion (shot 24).
- **Level:** SFX sit at the playbook role levels; the 98 Hz church bell is used for the year stamp and the pause.

**VO and master:** FameSpeak, stability 0.5 / similarity 0.8 / style 0.2 / speed 1.0, voice to be auditioned and confirmed by the user. Run the §6.1 chain, voice about −15 LUFS, bed 10–16 LU under it, master −14 LUFS with true peak at or below −1 dBTP.

### Critical Files for Implementation
- /Volumes/External/Wicked Ages/03 Production/Style study - Vox/STYLE_PLAYBOOK.md
- /Volumes/External/Wicked Ages/03 Production/Style study - Vox/motion/motion_spec.md
- /Volumes/External/Wicked Ages/03 Production/Style study - Vox/sound/sound_spec.md
- /Volumes/External/Wicked Ages/03 Production/Style study - Vox/look/look_spec.md
---

## Opus review (2026-11-25 07:55)

**Facts checked, script is accurate as worded:**
- Formosus died 4 Apr 896, and the synod met Jan 897, so "nine months" holds.
- The synod was held in the Lateran basilica.
- The deacon answering for the corpse, the three blessing fingers, the foreigners'/common grave, the Tiber, and the hermit or monk recovery are all chronicle tradition. The script hedges each one.
- The Lateran basilica's collapse (about 896–897, probably an earthquake) is hedged as "some accounts".
- Stephen VI was deposed, jailed and strangled in Aug 897 ("that summer").
- Theodore II reburied Formosus in St Peter's in Dec 897. John IX banned trials of the dead in 898.

**Changes from the plan:**
1. **Look.** Keep the Caravaggio prefix already used for the four existing stills, not the plan's "tenebrist/Byzantine" STYLE line, so the whole set matches:
   "Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure." Keep the plan's "no text … no gore" tail and its CUT line.
2. **Halftone.** Use the playbook's measured screen (about 6.7 px pitch at 1080, 45°, about 2% RMS), not 4.5 px.
3. **Asset mapping, already on disk in `assets/flow_raw/`:**
   | File | Used as | Notes |
   |---|---|---|
   | plate_basilica_A.jpg | plate_lateran_hall_warm | Throne right of centre. Use for shots 1, 3, 10, 19, and 20 (cold regrade). |
   | plate_trial_hero.jpg | shot 2 tight crop and shot 9 pull-out | The full trial composite (pope enthroned plus hooded clerics from behind). Replaces cut_formosus_enthroned for those shots; the cut-out is still needed for shot 11. |
   | plate_tiber_night.jpg | shot 17b | Already has the bundle drifting, so no vector bundle is needed in 17b. Crop the bank for shot 18. |
   | cut_stephen_vi.jpg | shots 7 and 21 | Grey background, needs key.py. |
4. **Gore.** Shot 16 stays non-graphic: glint plus a mask, no blood. This keeps the Short monetisation-safe.

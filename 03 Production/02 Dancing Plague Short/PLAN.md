<!-- Drafted by the Sonnet 5.5 Plan agent, 2026-11-27. Reviewed by Opus 5.5 the same day (see "Opus review" below). Status: AWAITING USER APPROVAL of the script, voice and open questions. No TTS or Flow stills have been generated. -->

# THE TOWN THAT COULDN'T STOP DANCING (1518) — Wicked Ages Short #2, 1080x1920, 30 fps, 1944 f (64.8 s)

Read in full before planning: `PRODUCTION_WORKFLOW.md` (all locked decisions), Video 1 `PLAN.md`, `SHOT_DESIGN_V2.md` (rig API, boundary law, fog map), Vox `STYLE_PLAYBOOK.md` (transition vocabulary), `assets/SOURCES.md`, `audio/sound.py`. Frames below are estimates at about 164 WPM of speech plus beat pauses (about 148 WPM overall). They must be re-snapped to SenseVoice `timeline.json` (cut at the first word's onset minus 1 f). No REJECTED item is proposed anywhere in this plan. Specifically there is no paper-wrinkle overlay, no halftone on cut-outs, no bright surfaces, no stair or ghost-figure plates, no human silhouettes on normal shots and no AI video.

---

## 0. Decisions

**0.1 Look.** Same Caravaggio dark-baroque identity as Video 1, with the §3.2 texture standard unchanged:
- Zero fibre overlay, zero cut-out halftone, 1 px signed film grain at 0.055, one uniform elliptical vignette, and `fogSoft` at 0.02–0.03 or lower.
- Only two full-frame surfaces: **BG1** `bg_dark_umber.jpg` and **BG2** `bg_dark_church_wood.jpg`.
- Plates are warm lantern-lit **dusk/night** streets and halls (see conflict C1).
- Mood flips use a cold grade, as in Video 1's s17/s22.

**0.2 Colour accents.**
- **Gold** (`#E8C164` gradient) is the default hero-word colour and the default hairline colour.
- **Crimson** (`#DC2E26` gradient) is reserved. It appears only on these items:
  - the **red shoes**: the physical prop in S18/S19/S27, and the red overlays on the dancers' feet in S18;
  - four hero words: "plague" (S1), "banned" (S15), "red shoes" (S18), "Fear" (S27);
  - the crimson half of the year-card divider (workflow-locked).
- No crimson on "death", "backfired" or "DISPUTED".
- The red shoes are the film's only saturated object. They first appear at the cure (S18). The bookend close-up (S27) shows them **perfectly still**, which echoes the hook (S1–S2, relentless motion) as stillness. This is the shot-level bookend.
- No red-stained feet anywhere. The sources mention bleeding feet, but the workflow bans blood, and the red shoes must not read as blood.

**0.3 Cut density.** 28 shots, 27 cuts. Cuts per 10 s window: **5 / 4 / 4 / 5 / 4 / 4 / 1**.
- Hook and escalation are fastest.
- The cure and explanation are slower.
- The longest hold is S6 (4.0 s), filled with in-shot events (name tag, day odometer, day/night light cycle).
- Hard cuts, counting velocity-matched shared-rail slides, are about 80% of cuts. Named transitions are 5 of 27 cuts, plus the opening smoke/fog reveal.

**0.4 Named transitions** (all use the V1 `WA.P.BND` exit/enter law and caption clearance):

| Boundary | Transition | Job |
|---|---|---|
| open | fog/smoke reveal (b00 pattern) | opening |
| S2→S3 | **darkzoom** (0.55 dip both sides) | into the year card |
| S3→S4 | **smoke push-through** (`smoke`, v [0,0,1.85,0], sigma 18) | year card to street |
| S8→S9 | **rotwhip** (CCW, ω −6°) | "four hundred" to the physicians (the turn, cold flip) |
| S14→S15 | **blurpull** | plate to BG2 decree |
| S27→S28 | **boxcollapse** (18 f) | bookend to dry CTA |

Shared-rail slides (not counted as named): S1↔S2, S7↔S8, S11↔S12↔S13, S16→S17, S18→S19.

**0.5 How the dancing is built in code (no AI video).**
- **12-fps rigs.** Use `WA.RIG.draw` with `h12(tg)` holds (frames 3,2,3,2). Every pose is a 6-key cycle indexed by the 12-fps frame `k`. One cycle is 0.5 s (about 120 BPM). Calm cycles are 8 keys, frantic ones 5 keys.
- **Hero rig (Frau Troffea).** Drawn live and articulated, because it performs the single-rig dolly zoom (h 620→1540 on `E.cubicInOut` across S1→S2) and the BG1 bust (S6). No size swaps.
- **Crowd rigs.** Rigs `dancer_a`, `dancer_b`, `dancer_c` are pre-flattened at `ready` into one baked sprite per pose key (6 keys × 3 rigs × 3 tints × 2 size tiers), so each instance costs ONE `drawImage`. That keeps 20 dancers inside the `< 4 ms/frame` gate.
- **Instance variation.**
  - Phase offset: integer 12-fps frames (0 to cycle−1).
  - Flip, scale 0.88–1.12, amplitude 0.8–1.2×, cycle length 5/6/7.
  - Warm/neutral/cool tint, pre-baked.
  - All driven by `hash(seed)`, never `Math.random()`.
- **Depth.** Back rows use the pre-baked blur pyramid (`K.fgProp` pattern, σ 6–10, bright 0.42–0.55, `d = 1.02`) so the crowd is a two-plane rack focus, not a flat cloud.
- **Frenzy scalar** `frenzy(tg)`, a global amplitude/cycle control:

| Shots | frenzy | Character |
|---|---|---|
| S1–S5 | 0.3 → 0.6 | slow trance, stiff arms, almost no arm swing |
| S7–S13 | 1.0 | full stomp, arms flailing |
| S14 | freeze | pose holds, cycle halts |
| S18 | 0.35 | slowed ritual sway |
| S20 | 1 → 0.1 | decays |
| S21 | 0.1 | sag: head down, arms low, slow sway |
| S23 | 1.0 | with phase offsets easing to 0 (unison) |

- **Stomp events.** Contact keys (k = 0 and 3) emit events through `hooks.after` for dust-puff sprites (`fog_ground`-tinted radial sprites, no filter) and for SFX scheduling.
- **Unison effect (S23).** On "mass stress" every instance's phase offset eases to 0 over 60 f. The crowd synchronises. This is a no-new-asset visual for "mass psychogenic illness".
- **Rigs and joints:**

| Rig | Parts (back→front) | Pivots | Instances |
|---|---|---|---|
| `troffea` | `arm_l`, `arm_r`, `foot_l`, `foot_r`, `skirt`, body(torso+bodice), `head` | head: neck. arms: shoulders. skirt: waist (±7°, 1 f lag). feet: hem/ankle (lift 0–34 px at h 1540, toe-tap). body: dy bounce, ±3° | 1 live (S1–S6, S21; also in S10/S13/S18 as crowd member) |
| `dancer_a` (burgher man) | `arm_l`, `arm_r`, `leg_l`, `leg_r`, `head` | legs: hip. arms: shoulders. head: neck | baked |
| `dancer_b` (matron) | `arm_l`, `arm_r`, `skirt`, `foot_l`, `foot_r`, `head` | like `troffea` | baked |
| `dancer_c` (labourer) | as `dancer_a` | as `dancer_a` | baked |
| `drummer` | `head`, `arm_l`, `arm_r` (sticks) | head: neck. arms: shoulders. body bob dy | live, 1 |
| `piper` | `head`, `pipe_arms` (arms+shawm as one piece) | head: neck. `pipe_arms`: both elbows/shoulder line. body bob dy | live, 1 |
| `physician` | `head`, `arm_flask` | head: neck. `arm_flask`: shoulder | live, 1 |
| `wagon` | `horses`, `wheel_f`, `wheel_b` | wheels: hub, rotate on 12-fps steps. horses: dy bob + 1.5° | live, 1 |

  Static cut-outs (`cut_council_pair`, statue, props) get breathing micro-motion only: 12-fps ±2° pins and scale 1.004.
- **Pose numbers for `troffea`/`dancer_b`** (at h 1540, times `frenzy`):

| Key | k0 | k1 | k2 | k3 | k4 | k5 |
|---|---|---|---|---|---|---|
| body dy (px) | 0 | −14 | −26 | −14 | 0 | +6 |
| torso lean (°) | | | ±6 | | | |
| head | counter-rotates ∓5°, 1 f lag | | | | | |
| `arm_l` | +25° at k0, −10° at k3 | | | | | |
| `arm_r` | opposite phase (+3 keys) | | | | | |
| `foot_l`, `foot_r` | alternate lift, stomp on k0/k3 | | | | | |

Add one deterministic hold-jerk per 24 keys (a 1-key freeze) so it reads as compulsion, not choreography.

**0.6 Camera rails** (shared, `E.cubicInOut`, fixed px spacing):
- R1: S1↔S2, the Troffea dolly.
- R2: S7↔S8, pull-out to reveal the crowd.
- R3: S11↔S12↔S13, stage pan then pull-out.
- R4: S16→S17, the wagon exits left as the map card enters at the same px/f.
- R5: S18→S19, push to the shoes.

**0.7 Foreground depth props** (all via `K.fgProp`, `down = 0.55`, zero runtime `ctx.filter`, zero grey halo):
- Street and market: new `fg_hanging_lantern` (pendulum from its bracket, with `K.lightWash` flicker) and `fg_barrel_crates` (lower corner).
- Spectator shots only (S7, S8, S13, S16): reused `fg_bystanders_reburial` as hooded townsfolk seen from behind, `sigma = 4, bright = 0.72`, naturally gapped, along the lower edge.
- Guildhall and shrine: reused `fg_candelabra`, `fg_stone_pillar`, `fg_incense_censer`.
- BG1/BG2 shots: reused `fg_tallow_candle` and `fg_quill_inkwell`, cold-graded on cold flips.
- No generic human silhouettes on any other shot.

**0.8 Typography** is the 4-role system, unchanged:
- **Spoken captions:** Cormorant Garamond italic, lead words in pearl bone. Hero words are Playfair Display 900 italic in gold or crimson with a 3-pass shadow, one centred axis, one phrase at a time.
- **Context tags:** centred sans-serif dark-glass pill at y = 214, no gold bar.
- **Year card:** S3, lining numerals via `alignDy`.
- **Map labels:** S17, drop shadow → 8 px espresso outline → cream-to-gold gradient fill.
- Descender-aware underlines and the transition clamp are unchanged.

**0.9 Conflicts between the workflow and this story (flagged for your call).**
- **C1. Exterior plates.** §7.1 is an interior template. The story happens mostly in a street and a market square. I adapted §7.1 by swapping the room for a cobbled lane and square. It keeps the one-point perspective, the flat floor and the full stair/dais/furniture/people ban list, and adds "no doorsteps, no stage, no carts, no wells". Nothing is destructible, so the §7.3 sky + isolated-building split is not triggered. **Approve the adaptation, or I add a "§7.4 Exterior street plate" to the workflow.**
- **C2. Crowds.** Video 1 was single figures per shot. This story is crowds, and the workflow bans human silhouettes on normal shots. I resolved it this way:
  - Dancers are mid-ground rigs, not foreground silhouettes.
  - Fg hooded backs appear only on spectator shots.
  - The crowd is capped at about 20 instances with rack-focus depth.
  - Risk: the crowd may still read repetitive. The 3 rigs × tints × flips × phases are the mitigation.
- **C3. Stage and statue vs. plate bans.** A raised stage and a saint statue are banned on interior plates. Both are separate cut-outs on empty plates, so no ghosts and no stairs.
- **C4. 9:16 only.** The workflow fixes 9:16 for every Flow image, including wide props (stage, map, wagon). Compose them centred with a wide margin. Resolution is still fine at 2K.
- **C5. Season vs. light.** The story is a hot July. The locked look is single warm candle/torch. I use dusk lantern light, with a thin evening sky strip in the lane plate.
- **C6. Hedge density.** The script has seven source-hedges (accounts / chroniclers / historians). It is honest but could slow the read. The detail goes in the pinned comment, not the VO.

---

## 1. SCRIPT (152 words; about 61.6 s at 148 WPM; timeline estimate ends at 2.9 s of CTA tail → 64.8 s total)

Convention: `/` = caption chunk break, `**word**` = gold hero, `[[word]]` = crimson hero. VO is cached per sentence (p01–p24).

| ID | Words | VO and caption chunks | est. frames |
|---|---|---|---|
| p01 | 5 | Could **dancing** / become a / [[plague]]? | 3–58 |
| p02 | 2 | It / **did.** | 65–87 |
| p03 | 3 | July, / 1518. / Strasbourg. *(year card carries it, captions suppressed)* | 101–134 |
| p04 | 10 | A woman / stepped into the street / and began / to **dance.** | 143–253 |
| p05 | 6 | Later accounts / call her / Frau **Troffea.** | 257–323 |
| p06 | 4 | She danced / for **days.** | 327–371 |
| p07 | 4 | Soon, / **dozens** / joined her. | 377–421 |
| p08 | 5 | Some accounts say / **four hundred.** | 424–479 |
| p09 | 4 | Doctors blamed / **hot blood.** | 491–535 |
| p10 | 6 | So the council / gave them / **guildhalls.** | 538–604 |
| p11 | 13 | Chroniclers say / it built a **stage** / and hired / **musicians** / to keep them / dancing. | 607–749 |
| p12 | 4 | Historians say / it **backfired.** | 760–804 |
| p13 | 3 | The dancing / **spread.** | 807–840 |
| p14 | 5 | So the council / **reversed** / course. | 855–910 |
| p15 | 6 | Public dancing / and music / were [[banned.]] | 913–979 |
| p16 | 12 | The worst cases / went by **wagon** / to Saint Vitus's shrine / at **Saverne.** | 991–1122 |
| p17 | 10 | Chroniclers say / they were given / [[red shoes]] / and little / **crosses.** | 1127–1237 |
| p18 | 4 | By September, / it **faded.** | 1246–1289 |
| p19 | 7 | Later accounts say / some danced / to **death.** | 1304–1381 |
| p20 | 7 | **No record** / from that year / confirms it. | 1384–1461 |
| p21 | 15 | Historian / John Waller / points to / **mass stress:** / **famine,** / **disease,** / and fear of / Saint Vitus's **curse.** | 1473–1638 |
| p22 | 4 | Ergot poisoning / is **doubted.** | 1641–1685 |
| p23 | 8 | Perhaps **dancing** / was never / the disease. / [[Fear]] was. *(spoken bookend, echoes the hook)* | 1703–1790 |
| p24 | 5 | Follow / Wicked Ages / for more. | 1814–1869 |

**Word count: 152** (5+2+3+10+6+4+4+5+4+6+13+4+3+5+6+12+10+4+7+7+15+4+8+5). That is inside 140–160, and CTA included, as in Video 1. Use whatever `words.json` returns. **Duration:** 152 / 148 × 60 = **61.6 s**. The timeline estimate puts the end of "for more" at f1869 (62.3 s), and the end card holds to f1944 (64.8 s).

**Structure:**
- **Hook** (first 2 s): the question "Could dancing become a plague?" plus "It did." It is the same question-then-short-answer pattern as Video 1's "Could you put a dead pope on trial? They did."
- **Year card:** "JULY 1518 / STRASBOURG".
- **Facts:** woman, name, days, dozens, four hundred.
- **Turn:** the council steps in.
- **Escalation, ironic twist:** the fix (halls, stage, musicians) makes it worse.
- **Reversal:** the ban.
- **Cure:** wagon, Saverne, red shoes.
- **Resolution:** September.
- **Disputed deaths.**
- **Explanation:** Waller vs. ergot.
- **Bookend:** "Perhaps dancing was never the disease. Fear was."
- **CTA.**

**Pace:** about 0.35–0.8 s pauses before p09 (the turn), p14 (the reversal, where the music hard-cuts), p19, p20, p23, and 0.8 s before the CTA. The p23→p24 gap holds the caption-exit and boxcollapse (18 f) clearance. If the read runs long, tighten the pauses before p19/p20 first.

**TTS pronunciations to audition first:** "1518" (expect "fifteen eighteen"; if not, spell it out), "Troffea", "Saverne", "Saint Vitus's". Audition p03, p05, p16 and p21 before generating the rest.

### Firm facts vs. disputed (and how the script words each)

| Claim | Status | Script wording |
|---|---|---|
| A woman began dancing in a Strasbourg street in mid-July 1518 (the family chronicle dates it 8 days before St Mary Magdalene, about 14 July). The 23 July council minute also speaks of a woman. | Firm. Source: Strasbourg city archive sheet printed by Alfred Martin (1914), relayed via historyunattached. | stated as fact |
| The woman's name, Frau Troffea | **Not in the council minutes.** It comes from Paracelsus (*Opus Paramirum*, about eight years later), who gives no city or year. Waller links it to Strasbourg. | "**Later accounts call her** Frau Troffea." Tag in S6: "NAMED IN LATER ACCOUNTS". |
| She danced "a good six days" (family chronicle) or 4–6 days (popular accounts) | Chronicle | "She danced for days." Tag: "ABOUT 6 DAYS · CHRONICLE". |
| Numbers: 30+ in the first week; "as many as fifty" (Council of Twenty-One extract); "more than 400 within four weeks" (family chronicle); "more than 200" in other accounts | Sources disagree | "Soon, dozens… **Some accounts say** four hundred." Tag: "ACCOUNTS DIFFER · 50 TO 400". |
| Physicians called it a "natural disease from overheated blood" (Brant's *Annales*, cited by The Public Domain Review) | Chronicle | "Doctors blamed hot blood." |
| Guild halls (tanners', carpenters') given over to dancers | Family chronicle, relayed via historyunattached | "So the council gave them guildhalls." Tag: "TANNERS' HALL · CARPENTERS' HALL". |
| Stages on the horse and grain markets, and paid musicians (drums and pipes) | **Daniel Specklin, writing about 60 years later.** The 23 July minute shows no stage, and the minutes actually forbid pipers and drums. | "**Chroniclers say** it built a stage and hired musicians." Tag: "CHRONICLE ACCOUNT". |
| "It backfired" | **Waller's interpretation**, not the minute's. | "**Historians say** it backfired." Tag: "JOHN WALLER'S READING". |
| Ban: no dancing until Michaelmas (29 Sept), fine of 30 shillings, stringed instruments allowed at weddings and first Masses. Stages pulled down (Strasbourg Municipal Archives R3, fol. 72, quoted by Midelfort). | Firm (minute) | "Public dancing and music were banned." Tags: "UNTIL 29 SEPTEMBER", "FINE · 30 SHILLINGS". |
| The worst cases went by wagon to St Vitus at Zabern/Saverne, wagons furnished by the hospital and the cathedral fabric (a cave chapel at the Holenstein, about 30 miles) | Firm (minute says Zabern) | stated as fact |
| Red shoes, crosses, holy water | **Specklin only** | "**Chroniclers say** they were given red shoes and little crosses." |
| Outbreak faded about early September | Firm enough (the ban ran to 29 Sept, and the end is dated late August/early September) | "By September, it faded." |
| Deaths ("15 a day") | **Disputed.** Specklin says many "danced themselves to death". Wilhelm Rem's chronicle says the dance seized "a good fifteen people" on one day, a count of people, not deaths. Waller's *Lancet* piece turned this into about fifteen lives a day. City sources from 1518 do not mention deaths. | "**Later accounts say** some danced to death. No record from that year confirms it." Tag: "DISPUTED". **The "15 a day" figure is NOT in the video.** It goes in the pinned comment. |
| Waller: stress-induced mass psychogenic illness amid bad harvests, disease and belief in St Vitus's curse | Scholarly interpretation | "Historian John Waller points to mass stress…" |
| Ergot | Doubted (it restricts blood flow, so days of dancing are implausible, and no gangrene is reported) | "Ergot poisoning is doubted." |

**Omitted for time (pinned comment or description):**
- The earlier 1374 Aachen/Rhineland outbreak and the more than ten Rhine/Moselle outbreaks between 1374 and 1518.
- Paracelsus's misogynistic explanation of Troffea.
- The 1963 Tanganyika laughter comparison.
- The "15 a day" provenance and the numbers dispute.

**Pinned-comment draft:** "Sources disagree on the numbers (50 to 400) and on deaths. The '15 a day' figure traces to one chronicle line that counts people seized in a day, not deaths. Stages, musicians and red shoes come from a chronicler writing decades later."

**Not verified directly:**
- The claim that historian Élisabeth Clementz found no 1518 record of deaths came from a secondary search summary. I could not retrieve its source. The wording "No record from that year confirms it" rests on Wikipedia and The Public Domain Review ("the city's sources do not mention deaths"), not on Clementz.
- The historyunattached page is a blog. I cross-checked its Specklin/R3 details against The Public Domain Review and found no contradiction. Its Martin 1914 transcript details (30 shillings, Michaelmas) are not independently confirmed.
- Britannica returned 403, so I used its search snippet only.
- Waller's *Lancet* wording is cited secondhand.

---

## 2. SHOT LIST (28 shots, 1944 f)

**Layer codes:** P = plate, S = surface (BG1/BG2), C = cut-out, R = rig, F = fg prop, code = built in motlab. All captions are spoken-caption role unless a tag is named. Context tags are the centred sans pill at y = 214, one at a time.

**Music:** see §4. It is a user-chosen stereo track with a soft quiet-then-build shape, a **hard stop** at S14, and a hush for the cure.

### Window 0–10 s (5 cuts)

1. **f0–64 (0.0–2.1)** VO: "Could dancing become a plague?"
   - Screen: lantern-lit lane at dusk; one small figure dancing alone.
   - Layers: P `plate_lane_dusk`, R `troffea` (live, h 620→1010), F `fg_hanging_lantern` (top-left, pendulum), fog reveal.
   - Text: "Could **dancing** / become a [[plague]]?" The crimson underline wipes at f40.
   - Camera: R1 dolly zoom starts. The same rig continues through the cut into S2.
   - Transition: velocity-matched punch-in hard cut.
   - SFX: sub swell at f-8, then cobble stomps (new CC0) from f12 at the 6 f cycle.
   - Music: sparse low drone only.
2. **f64–100 (2.1–3.3)** VO: "It did."
   - Screen: same rig, medium close, face lit by the lantern; the plate re-crops tighter.
   - Layers: P `plate_lane_dusk` (tight), R `troffea` (h 1010→1540), F `fg_hanging_lantern`.
   - Text: "It / **did.**" Clears by f95.
   - Camera: R1 dolly finishes on `E.cubicInOut`.
   - Transition: **darkzoom** into the year card.
   - SFX: whump (`ov_whump`) on the dip.
3. **f100–142 (3.3–4.7)** VO: "July, 1518. Strasbourg."
   - Screen: YEAR CARD on BG1.
   - Layers: S BG1, F `fg_tallow_candle` + `fg_quill_inkwell`.
   - Text: eyebrow "─── JULY ───"; lining-numeral "1518"; crimson+gold diamond divider ≥ 38 px below the digits; gold "STRASBOURG"; muted "ALSACE · HOLY ROMAN EMPIRE". Captions suppressed.
   - Camera: arrival 20 f, slow push 4%.
   - Transition: **smoke push-through** into the lane.
   - SFX: es_church_bell (low-passed bronze) plus `es_boom_wide` sub on the numerals.
4. **f142–195 (4.7–6.5)** VO: "A woman stepped into the street"
   - Screen: empty lane; Troffea drifts in from the left on a trance walk (alternating small foot lifts, no arm swing).
   - Layers: P `plate_lane_dusk`, R `troffea` (walk mode, h 700), F `fg_barrel_crates`.
   - Text: "A woman / stepped into the street". Tag: "A NARROW STREET · NO MUSIC".
   - Camera: slow push-in, arrival after the smoke.
   - Transition: hard cut.
   - SFX: single soft cobble steps, night wind (`ov_night_wind`).
   - Music: drone only.
5. **f195–256 (6.5–8.5)** VO: "and began to dance."
   - Screen: medium; the first stomps. Dust puffs on the cobbles; amplitude ramps 0→0.6 over 12 f at "dance".
   - Layers: P `plate_lane_dusk` (tight), R `troffea` (h 1300), F `fg_barrel_crates`.
   - Text: "and began / to **dance.**"
   - Camera: slow push.
   - Transition: hard cut to BG1.
   - SFX: rhythmic cobble stomps start on `dance` and continue.

### Window 10–20 s (4 cuts)

6. **f256–376 (8.5–12.5, 4.0 s)** VO: "Later accounts call her Frau Troffea. She danced for days."
   - Screen: BG1 bust of Troffea swaying, trance-faced. The light cycles warm → cold → warm to show day and night. A brass odometer (the V1 odometer helper in `scenes/lib/core.js`, as in `s06_odometer`) rolls DAY 1→6 at f336–370 and lands on a tag.
   - Layers: S BG1, R `troffea` (live, bust crop h 2300), F `fg_tallow_candle`.
   - Text: "Later accounts / call her / Frau **Troffea.**" then "She danced / for **days.**" Tags: "NAMED IN LATER ACCOUNTS" at f257, "ABOUT 6 DAYS · CHRONICLE" at f372.
   - Camera: slow push +4%.
   - Transition: hard cut.
   - SFX: es_clock_tick ×6 on the odometer, `ov_cloth_rustle` low.
   - Music: low pad, no pulse yet.
7. **f376–424 (12.5–14.1)** VO: "Soon, dozens joined her."
   - Screen: pull-out; three dancers enter from the fog edges with staggered phases.
   - Layers: P `plate_lane_dusk`, R `troffea` + `dancer_a/b/c` baked, F `fg_bystanders_reburial` (spectator backs, lower edge).
   - Text: "Soon, / **dozens** / joined her." Tag: "30+ WITHIN DAYS".
   - Camera: R2 pull-out begins.
   - Transition: hard cut (same rail).
   - SFX: crowd murmur bed in (`ov_court_murmur`), layered stomps.
   - Music: **frame-drum pulse enters** at f376.
8. **f424–490 (14.1–16.3)** VO: "Some accounts say four hundred."
   - Screen: the lane filled with 12–14 dancer instances in depth rows; rows 2–3 baked-blur (rack focus).
   - Layers: P `plate_lane_dusk`, `dancer_a/b/c` baked ×12–14 + `troffea`, F `fg_bystanders_reburial`.
   - Text: "Some accounts say / **four hundred.**" Tag: "ACCOUNTS DIFFER · 50 TO 400".
   - Camera: R2 pull-out continues to scale 0.85.
   - Transition: **rotwhip** (CCW) into BG1; captions clear 7 f early.
   - SFX: crowd roar swell (`ov_angry_crowd`, low-passed, voice-notched), stomps layered, whoosh with swell at B-8 f.

### Window 20–30 s (4 cuts)

9. **f490–537 (16.3–17.9)** VO: "Doctors blamed hot blood."
   - Screen: a stern physician in black holds up a flask; the cold-flip mood.
   - Layers: S BG1 (cold grade), R `physician` (h 1500), F `fg_tallow_candle` (cold-graded).
   - Text: "Doctors blamed / **hot blood.**" Tag: "A NATURAL DISEASE · OVERHEATED BLOOD".
   - Camera: arrival after the rotwhip, slow push.
   - Transition: hard cut.
   - SFX: whump, cloth rustle.
   - Music: pulse thins; a low drone swell.
10. **f537–606 (17.9–20.2)** VO: "So the council gave them guildhalls."
    - Screen: timber guildhall; two councillors at the sides; a few dancers moving in the centre hall.
    - Layers: P `plate_guildhall_interior`, C `cut_council_pair` (micro-motion), R `troffea` + `dancer_a/b` baked ×4, F `fg_candelabra` (left) + `fg_stone_pillar` (right edge, d 1.28).
    - Text: "So the council / gave them / **guildhalls.**" Tag: "TANNERS' HALL · CARPENTERS' HALL".
    - Camera: slow push down the hall.
    - Transition: hard cut.
    - SFX: hall room tone (`ov_cathedral_room` low), stomps with stone-hall IR (`verb > 0`).
11. **f606–680 (20.2–22.7)** VO: "Chroniclers say it built a stage"
    - Screen: market square; the stage assembles from slices (trestle, deck, posts) with dust puffs. Hammering.
    - Layers: P `plate_market_square`, C `prop_wooden_stage` (3 slices), F `fg_barrel_crates` + `fg_hanging_lantern`.
    - Text: "Chroniclers say / it built a **stage**". Tags: "CHRONICLE ACCOUNT" at f607, "HORSE MARKET · GRAIN MARKET" at f640.
    - Camera: R3 begins, arrival.
    - Transition: hard cut (same rail).
    - SFX: hammer on wood ×3 (new CC0), plank thuds (`ov_thud_dull`), es_wood_creak.
12. **f680–759 (22.7–25.3)** VO: "and hired musicians to keep them dancing."
    - Screen: stage with drummer and piper; four dancers on the deck.
    - Layers: P `plate_market_square`, C `prop_wooden_stage`, R `drummer`, `piper`, `dancer_a/b/c` baked ×4, F `fg_hanging_lantern`.
    - Text: "and hired / **musicians** / to keep them / dancing." Tag: "DRUMS AND PIPES".
    - Camera: R3 pans up and in on the stage.
    - Transition: hard cut (same rail).
    - SFX: diegetic drum+pipe loop (new CC0), stage-plank stomps (new CC0).
    - Music: full ensemble, pulse peaks.
13. **f759–841 (25.3–28.0, 2.7 s)** VO: "Historians say it backfired. The dancing spread."
    - Screen: pull-out; stage packed, ground crowd growing; more instances fade in at f805–841 and spill into the lane.
    - Layers: P `plate_market_square`, C `prop_wooden_stage`, R `drummer`, `piper`, `dancer_a/b/c` baked ×16–20, F `fg_bystanders_reburial`.
    - Text: "Historians say / it **backfired.**" (underline wipe f770), "The dancing / **spread.**" Tag: "JOHN WALLER'S READING" at f760.
    - Camera: R3 pull-out; shake 0→3 px increasing.
    - Transition: hard cut into silence.
    - SFX: crowd bed swells, stomps layered.
    - Music: ensemble peak, then a dry cut at f845.

### Window 30–40 s (5 cuts)

14. **f846–912 (28.2–30.4)** VO: "So the council reversed course."
    - Screen: the dancers freeze mid-pose. The stage slices fly apart; splinters and dust fall.
    - Layers: P `plate_market_square`, C `prop_wooden_stage` (dismantle), R dancers frozen, F `fg_hanging_lantern`.
    - Text: "So the council / **reversed** / course." Tag: "STAGES PULLED DOWN".
    - Camera: 10 f shake, then a hold.
    - Transition: **blurpull** into BG2; captions clear 5 f early.
    - SFX: crowd gasp (new CC0), plank crash (new CC0), `es_boom_wide`.
    - Music: **hard stop** at f846, with room tone only.
15. **f912–988 (30.4–32.9)** VO: "Public dancing and music were banned."
    - Screen: BG2 desk; a decree; a wax seal presses down at "banned".
    - Layers: S BG2, C `prop_loose_parchment` (reused), C `prop_wax_seal` (reused), F `fg_quill_inkwell` + `fg_tallow_candle`.
    - Text: "Public dancing / and music / were [[banned.]]" with the crimson underline wipe. Tags: "UNTIL 29 SEPTEMBER" at f915, "FINE · 30 SHILLINGS" at f950.
    - Camera: arrival, drift.
    - Transition: hard cut.
    - SFX: `es_stamp` thump on the seal at f950, `paper_rip` low, `es_tick_wood` on tags.
    - Music: silence (drone tail only).
16. **f988–1046 (32.9–34.9)** VO: "The worst cases went by wagon"
    - Screen: a wagon with swaying figures rolls left along the lane; wheels rotate on 12-fps steps; horses bob.
    - Layers: P `plate_lane_dusk` (cold grade), R `wagon`, F `fg_bystanders_reburial` + `fg_barrel_crates`.
    - Text: "The worst cases / went by **wagon**". Tag: "HOSPITAL WAGONS".
    - Camera: R4 starts; the wagon exits left.
    - Transition: slide into the map on the same px/f.
    - SFX: wagon on cobbles + hooves (new CC0), harness jingle.
    - Music: low drone returns.
17. **f1046–1126 (34.9–37.5)** VO: "to Saint Vitus's shrine at Saverne."
    - Screen: MAP BEAT. The map card (y 625–1325, centred at y = 975) enters from the right. A dashed gold route draws from Strasbourg (right, by the Rhine) to Saverne (upper left); a small wagon icon travels it; Saverne glows.
    - Layers: S BG2, C `surf_map_alsace` (card), code route + icon, F `fg_quill_inkwell`.
    - Text: "to Saint Vitus's shrine / at **Saverne.**" in the caption band at y = 470. Labels STRASBOURG and SAVERNE in the map label style. Tag: "ST VITUS'S SHRINE".
    - Camera: R4 slide-in settles; slow push 3%.
    - Transition: hard cut.
    - SFX: `ov_map_unfold` at f1046, route-draw ticks, wagon creak low.
    - Music: sacral pad enters at f1090.
18. **f1126–1186 (37.5–39.5)** VO: "Chroniclers say they were given red shoes"
    - Screen: shrine; three dancers sway slowly before the statue; red shoes pop onto their feet one by one.
    - Layers: P `plate_shrine_chapel`, C `prop_vitus_statue`, R `dancer_a/b` + `troffea` baked, C `prop_red_shoe_single` (attached to foot joints, crimson), F `fg_incense_censer` (pendulum) + `fg_stone_pillar`.
    - Text: "Chroniclers say / they were given / [[red shoes]]". Tag: "CHRONICLE ACCOUNT".
    - Camera: slow push toward the statue; R5 starts.
    - Transition: hard cut (same rail).
    - SFX: `ov_organ_hit`, censer chain, low church bell.
19. **f1186–1246 (39.5–41.5)** VO: "and little crosses."
    - Screen: BG1 close-up of the red shoes pair, tapping gently on 12-fps keys; holy-water droplets fall; a tiny gold cross glint.
    - Layers: S BG1, C `prop_red_shoes_pair`, code droplets, F `fg_tallow_candle`.
    - Text: "and little / **crosses.**" Tag: "HOLY WATER · SMALL CROSSES".
    - Camera: R5 push to the shoes.
    - Transition: hard cut.
    - SFX: water drops (new CC0), `es_tick_wood`.

### Window 40–50 s (4 cuts)

20. **f1246–1304 (41.5–43.5)** VO: "By September, it faded."
    - Screen: pale cold lane; six distant dancers slow to a stop as `frenzy` decays 1→0.1; ground fog rises.
    - Layers: P `plate_lane_dusk` (cold dawn grade), `dancer_a/b/c` baked ×6, `fog_ground` front copy.
    - Text: "By September, / it **faded.**" Tag: "BY EARLY SEPTEMBER".
    - Camera: slow pull-out.
    - Transition: hard cut.
    - SFX: stomps thin out, low-passed bell (`es_church_bell`, 1050–1350 Hz), wind.
    - Music: sparse.
21. **f1304–1384 (43.5–46.1)** VO: "Later accounts say some danced to death."
    - Screen: BG1 Troffea close, exhausted: head down, arms low, slow sway; the candle shrinks but does not snuff. No one dies on screen.
    - Layers: S BG1 (dim cold grade), R `troffea` (sag mode, h 1500), F `fg_tallow_candle`.
    - Text: "Later accounts say / some danced / to **death.**" Tags: "DISPUTED" at f1306, "LATER ACCOUNTS ONLY" at f1340.
    - Camera: slow push.
    - Transition: hard cut.
    - SFX: tired breath (new CC0), low tick.
22. **f1384–1472 (46.1–49.1)** VO: "No record from that year confirms it."
    - Screen: BG2 desk; an archive sheet; a magnifier pill slides along the lines and finds nothing.
    - Layers: S BG2, C `prop_charge_manuscript` (reused), code magnifier (gold border and cone), F `fg_quill_inkwell` + `fg_tallow_candle`.
    - Text: "**No record** / from that year / confirms it." Tags: "CITY RECORDS · 1518" at f1386, "NO DEATH COUNT GIVEN" at f1420.
    - Camera: pan 120 px, drift.
    - Transition: hard cut.
    - SFX: quill scratch (`ov_pen_stroke`), ticks.
23. **f1472–1560 (49.1–52.0)** VO: "Historian John Waller points to mass stress:"
    - Screen: the packed market crowd. On "mass stress" every dancer's phase offset eases to 0 over 60 f and the crowd locks into unison.
    - Layers: P `plate_market_square`, `dancer_a/b/c` baked ×16–20 (rack focus), F `fg_hanging_lantern`.
    - Text: "Historian / John Waller / points to / **mass stress:**" Tags: "JOHN WALLER · HISTORIAN" at f1474, "MASS PSYCHOGENIC ILLNESS" at f1520.
    - Camera: slow push.
    - Transition: hard cut.
    - SFX: unison stomps swell, heartbeat-like low pulse (`es_kick_deep` low).
    - Music: pulse returns faintly.

### Window 50–60 s (4 cuts)

24. **f1560–1611 (52.0–53.7)** VO: "famine, disease,"
    - Screen: BG1; a withered sheaf appears at "famine", a tolling hand bell at "disease".
    - Layers: S BG1, C `prop_wheat_sheaf`, C `prop_handbell` (swings on 12-fps keys), F `fg_tallow_candle`.
    - Text: "**famine,** / **disease,**" Tags: "HARVEST FAILURES" at f1562, "EPIDEMICS" at f1588.
    - Camera: slow drift.
    - Transition: hard cut.
    - SFX: handbell (new CC0), `ov_tick_hollow` on tags.
25. **f1611–1641 (53.7–54.7)** VO: "and fear of Saint Vitus's curse."
    - Screen: the St Vitus statue looms in the chapel; a push-in.
    - Layers: P `plate_shrine_chapel`, C `prop_vitus_statue` (large), F `fg_incense_censer`.
    - Text: "and fear of / Saint Vitus's / **curse.**" Tag: "ST VITUS'S CURSE · BELIEF".
    - Camera: fast push-in (+6%).
    - Transition: hard cut.
    - SFX: sub swell, `ov_organ_hit` low.
26. **f1641–1700 (54.7–56.7)** VO: "Ergot poisoning is doubted."
    - Screen: BG2; ergot-spurred rye on the desk; a magnifier highlights the dark spurs.
    - Layers: S BG2, C `prop_rye_ergot`, code magnifier, F `fg_quill_inkwell`.
    - Text: "Ergot poisoning / is **doubted.**" Tags: "ERGOT RESTRICTS BLOOD FLOW" at f1650.
    - Camera: pan 100 px.
    - Transition: hard cut to BG1.
    - SFX: ticks, quiet room tone.
    - Music: thinning.
27. **f1700–1814 (56.7–60.5)** VO: "Perhaps dancing was never the disease. Fear was."
    - Screen: BOOKEND on BG1. The red shoes, perfectly still, one candle, fog wisps. No tag. At f1796–1814 the frame collapses.
    - Layers: S BG1, C `prop_red_shoes_pair` (large, no motion), F `fg_tallow_candle`, fog_wisps.
    - Text: "Perhaps **dancing** / was never / the disease. / [[Fear]] was." with the crimson underline wipe on "Fear". Captions clear by f1791 (5 f lead before the collapse).
    - Camera: very slow push +3%, then **boxcollapse** (18 f, bars top and bottom, frame shrinks to a glowing box then a point).
    - Transition: **boxcollapse** into the dry CTA.
    - SFX: low bell, `es_kick_deep` on "Fear was", implosion at f1796.
    - Music: single sustained note, decaying. Smooth 0.8 s release inside the quiet stretch.

### Window 60–64.8 s (1 cut)

28. **f1814–1944 (60.5–64.8)** VO: "Follow Wicked Ages for more." (f1814–1869)
    - Screen: the dry CTA end card (V1 `s26_end` style), held 75 f after the VO.
    - Layers: all code. The crest, "WICKED AGES" in gold, and "FOLLOW" in cream.
    - Camera: settled hold.
    - SFX: none.
    - Music: **none** (dry).

**Safe zones:** nothing important in the top 220 px, bottom 380 px or right 120 px. Captions stay in the lower-third band (y 1215–1465). Hero faces sit upper-middle. The map card is centred at y = 975.

---

## 3. ASSETS

### 3(a). Reused from the Video 1 kit (copy into `03 Production/02 Dancing Plague Short/`)

Engine and tools:
- `scenes/lib/` (`core.js`, `params.js`, `texture.js`, `camera.js`, `type.js`, `compose.js`, `sets/common.js`)
- `audio/vo_build.py`, `build_timeline.py`, `audio/sound.py`
- `assets/grab.sh`, `assets/collect_flow.py`

Surfaces (`assets/surfaces/`):
- `bg_dark_umber.jpg` (BG1)
- `bg_dark_church_wood.jpg` (BG2)

Fog (`assets/fx/`):
- `fog_billow.jpg`, `fog_veil.jpg`, `fog_ground.jpg`, `fog_horizon.jpg`, `fog_wisps.jpg`, `fog_soft.jpg`
- `fx_smoke_black.jpg` (smoke push-through)

Foreground and props (`assets/cutouts/` and `assets/props/`):
- `assets/cutouts/fg_tallow_candle.png`
- `assets/cutouts/fg_quill_inkwell.png`
- `assets/cutouts/fg_incense_censer.png`
- `assets/cutouts/fg_stone_pillar.png`
- `assets/cutouts/fg_candelabra.png`
- `assets/cutouts/fg_bystanders_reburial.png` (hooded townsfolk seen from behind; I viewed it and it is period-neutral)
- `assets/cutouts/prop_charge_manuscript.png` (S22 records sheet)
- `assets/props/prop_loose_parchment.png` (S15 decree)
- `assets/props/prop_wax_seal.png` (S15). It is a papal seal with crossed keys; **check it is acceptable for a council decree**, or skip the embossed crest and use only the wax blob.

Fonts: `assets/fonts/` (Cormorant, Cormorant SC, Cormorant Garamond, Playfair Display).

Audio (`audio/sfx/`), reused files: `es_tick_wood.wav`, `ov_tick_hollow.mp3`, `ov_tick_click.mp3`, `es_clock_tick.wav`, `es_stamp.wav`, `es_church_bell.wav`, `ov_church_bell.mp3`, `es_tubular_bell.wav`, `es_boom_wide.wav`, `es_kick_deep.wav`, `ov_whump.mp3`, `ov_court_murmur.mp3`, `ov_angry_crowd.mp3`, `ov_cloth_rustle.mp3`, `ov_night_wind.mp3`, `ov_cathedral_room.mp3`, `ov_organ_hit.mp3`, `ov_map_unfold.mp3`, `ov_pen_stroke.mp3`, `es_wood_creak.wav`, `ov_thud_dull.mp3`, `paper_rip.wav`, plus the three whoosh families (`ov_whoosh_low`, `ov_whoosh_low_strong`, `ov_whoosh_whip`). `CREDITS.md` carries over.

**Not reused:** every Roman plate, the monk/deacon/stephen/formosus/gravedigger/hand rigs, `surf_map_rome_porto.jpg`, and the retired surfaces.

### 3(b). New Google Flow stills

Settings for every prompt: Nano Banana 2.1, **9:16**, **x1**, download **Free 2K Upscaled**. Log every file in `assets/SOURCES.md`. Generate `plate_lane_dusk` first and use it as the style reference for the rest.

Shared strings (pasted in full into every prompt below):
- **PREFIX (§7 master):** "Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure."
- **TAIL:** "No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore."
- **CUT (§7.2):** "Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background."
- **RIGPOSE (added for slicing):** "Rig-ready pose: full body from head to feet uncropped, facing the viewer, head upright, both arms held away from the torso at about 35 degrees with open relaxed hands and a clear grey gap between each arm and the body, legs set apart in a stable stance with a clear grey gap between the legs and between the feet, nothing overlapping the face or the hands, expression blank and trance-like with eyes half closed and mouth slightly open, not smiling, not screaming."

**Priority order:** P0 (blocks the hook and escalation) → P1 (blocks the middle and cure) → P2 (props and fg).

#### Plates (§7.1 adapted; exterior wording per C1)

**P0-1. `plate_lane_dusk`** — S1–S5, S7, S8, S16, S20.
```text
Tenebrist oil painting on aged panel in the spirit of dark Byzantine-medieval art, single candle or torch as the only light source, deep crypt-black shadows (#16120F), tarnished gold light (#B08A3E), bone-ivory highlights (#ECE4D4), earthy muted palette, visible brushwork, fine craquelure, hints of gold leaf, early 16th-century Strasbourg, Alsace, Holy Roman Empire. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.

Empty dusk-lit narrow cobbled lane between tall half-timbered gabled houses with closed wooden shutters, strict symmetrical eye-level one-point perspective. Wide, completely flat and level cobblestone street surface stretching unobstructed across the lower half all the way into the shadowed vanishing point. Two symmetrical warm flickering iron lantern brackets on the house walls framing only the far left and right edges, deep atmospheric shadow in the center ready for compositing foreground figures, a thin strip of deep indigo evening sky between the rooftops. Doors and house fronts sit flush with the street: strictly no stairs, no steps, no doorsteps, no raised platform or dais, no wells, no carts, no barrels, no market stalls, no benches, no furniture, no people, no animals, no statues.
```

**P1-1. `plate_market_square`** — S11–S14, S23.
```text
Tenebrist oil painting on aged panel in the spirit of dark Byzantine-medieval art, single candle or torch as the only light source, deep crypt-black shadows (#16120F), tarnished gold light (#B08A3E), bone-ivory highlights (#ECE4D4), earthy muted palette, visible brushwork, fine craquelure, hints of gold leaf, early 16th-century Strasbourg, Alsace, Holy Roman Empire. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.

Empty dusk-lit cobbled market square, strict symmetrical eye-level one-point perspective, framed on the far left and right edges by tall half-timbered gabled houses, a low dark arcade of a grain hall far in the background and the faint tiny silhouette of a Gothic red-sandstone cathedral spire at the very center of the distant horizon. Wide, completely flat and level cobblestone ground stretching unobstructed across the lower two thirds all the way into the shadowed background, wide enough to stage a crowd. Two symmetrical warm flickering iron lantern brackets on the nearest houses at the far left and right edges, deep atmospheric shadow in the center ready for compositing figures and a separate wooden stage. Completely empty ground: strictly no stairs, no steps, no raised platform or dais, no stage, no scaffolds, no market stalls, no carts, no wells, no fountains, no barrels, no benches, no furniture, no people, no animals, no statues.
```

**P1-2. `plate_guildhall_interior`** — S10 (verbatim §7.1).
```text
Tenebrist oil painting on aged panel in the spirit of dark Byzantine-medieval art, single candle or torch as the only light source, deep crypt-black shadows (#16120F), tarnished gold light (#B08A3E), bone-ivory highlights (#ECE4D4), earthy muted palette, visible brushwork, fine craquelure, hints of gold leaf, early 16th-century Strasbourg, Alsace, Holy Roman Empire. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.

Empty nocturnal interior of a medieval Strasbourg tanners' guildhall with heavy exposed oak roof beams, strict symmetrical eye-level one-point perspective. Wide, completely flat and level dark stone/flagstone floor stretching unobstructed across the lower half all the way into the shadowed background. Architectural columns and two symmetrical warm flickering iron wall sconces framing only the far left and right edges, deep atmospheric shadow in the center ready for compositing foreground figures. Completely empty floor and center space: strictly no stairs, no steps, no raised platform or dais, no throne, no altar, no tables, no benches, no furniture, no people, no statues.
```

**P1-3. `plate_shrine_chapel`** — S18, S25 (verbatim §7.1 with a cave chapel).
```text
Tenebrist oil painting on aged panel in the spirit of dark Byzantine-medieval art, single candle or torch as the only light source, deep crypt-black shadows (#16120F), tarnished gold light (#B08A3E), bone-ivory highlights (#ECE4D4), earthy muted palette, visible brushwork, fine craquelure, hints of gold leaf, early 16th-century Alsace near Saverne, Holy Roman Empire. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.

Empty nocturnal interior of a small rock-cut cave chapel on a wooded hillside above Saverne, rough hewn stone walls and a low vaulted rock ceiling, strict symmetrical eye-level one-point perspective. Wide, completely flat and level dark stone/flagstone floor stretching unobstructed across the lower half all the way into the shadowed background. Architectural columns and two symmetrical warm flickering iron wall sconces framing only the far left and right edges, deep atmospheric shadow in the center ready for compositing foreground figures. Completely empty floor and center space: strictly no stairs, no steps, no raised platform or dais, no throne, no altar, no tables, no benches, no furniture, no people, no statues.
```

#### Surface prop

**P1-4. `surf_map_alsace`** (map card for S17, §7.2 isolated sheet; labels are drawn in code, so the sheet is blank).
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A flat top-down aged antique hand-inked map sheet of Alsace on warm sepia parchment with slightly torn edges, the broad river Rhine running vertically down the right side in fine blue-grey ink wash, forested Vosges hills drawn with dense hachures along the left side, a rolling plain between them, a larger walled river city with a tall single-spired Gothic cathedral near the right-center beside the Rhine, a smaller walled hill town with a tiny chapel on a wooded rocky hill at the upper left-center, a few small villages and fine ink road lines connecting the two towns, a simple compass rose in a lower corner, all place names left blank, the whole sheet fully inside frame with a wide margin. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```
After generation, measure the pixel anchors of the two towns in `rig_meta`-style JSON, because Flow may not put them exactly where asked.

#### Rigged characters (§7.2, 9:16, full body uncropped, limbs separated for slicing)

**P0-2. `cut_troffea`** — the hero rig.
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A woman of about thirty in plain early 16th-century Strasbourg burgher working dress: a coarse brown-grey wool ankle-length gown with a laced dark bodice, rolled linen sleeves, and a white linen coif tied under the chin covering her hair, the skirt hem lifted slightly so both worn dark leather round-toed shoes are fully visible. Rig-ready pose: full body from head to feet uncropped, facing the viewer, head upright, both arms held away from the torso at about 35 degrees with open relaxed hands and a clear grey gap between each arm and the body, legs set apart in a stable stance with a clear grey gap between the legs and between the feet, nothing overlapping the face or the hands, expression blank and trance-like with eyes half closed and mouth slightly open, not smiling, not screaming. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P0-3. `cut_dancer_a`** (burgher man).
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A man of about thirty-five in an early 16th-century Strasbourg burgher's outfit: a short dark-green wool doublet with slashed sleeves, knee-length hose in muted ochre and brown, a flat black wool beret, and dark leather round-toed shoes. Rig-ready pose: full body from head to feet uncropped, facing the viewer, head upright, both arms held away from the torso at about 35 degrees with open relaxed hands and a clear grey gap between each arm and the body, legs set apart in a stable stance with a clear grey gap between the legs and between the feet, nothing overlapping the face or the hands, expression blank and trance-like with eyes half closed and mouth slightly open, not smiling, not screaming. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P0-4. `cut_dancer_b`** (matron).
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A stout matron of about fifty in a long ankle-length dark-blue wool dress with a laced bodice, a coarse cream apron and a white linen coif, sleeves rolled to the elbow, the hem lifted slightly so both dark leather shoes show clearly. Rig-ready pose: full body from head to feet uncropped, facing the viewer, head upright, both arms held away from the torso at about 35 degrees with open relaxed hands and a clear grey gap between each arm and the body, legs set apart in a stable stance with a clear grey gap between the feet, nothing overlapping the face or the hands, expression blank and trance-like with eyes half closed and mouth slightly open, not smiling, not screaming. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P0-5. `cut_dancer_c`** (labourer).
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A lean labourer of about forty in a loose undyed linen smock gathered at the waist with a rope belt, bare forearms, patched brown breeches, bare calves and wooden clogs, bare head with cropped hair. Rig-ready pose: full body from head to feet uncropped, facing the viewer, head upright, both arms held away from the torso at about 35 degrees with open relaxed hands and a clear grey gap between each arm and the body, legs set apart in a stable stance with a clear grey gap between the legs and between the feet, nothing overlapping the face or the hands, expression blank and trance-like with eyes half closed and mouth slightly open, not smiling, not screaming. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P1-5. `cut_drummer`**
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A musician of about thirty in a dark umber slashed doublet and a flat cap standing upright, a large double-headed side drum slung at his hip, a drumstick in each hand, both arms raised away from the drum at about 35 degrees with a clear grey gap between each arm and the body, head upright and facing the viewer, full body from head to feet uncropped, legs set slightly apart, calm focused expression. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P1-6. `cut_piper`**
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A musician of about forty in a dark ochre doublet and a soft cap standing upright, playing a long wooden shawm (a reed pipe) held up and out in front of him at an angle with the elbows out away from the torso so the arms and instrument form a clear silhouette, head upright facing the viewer with cheeks slightly puffed, full body from head to feet uncropped, legs set slightly apart. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P1-7. `cut_physician`**
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A tall stern physician of about fifty in an ankle-length black wool gown with wide sleeves and a close-fitting black cap with ear flaps, standing in three-quarter view facing right, holding up in one raised hand a clear round glass urine flask of pale amber liquid at shoulder height with a clear grey gap between the raised arm and the body, the other hand tucked on his belt, a dignified and unamused expression, full figure from head to feet. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P1-8. `cut_council_pair`**
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

Two Strasbourg city councillors standing side by side with a clear grey gap between them: black fur-collared knee-length gowns, flat black caps, a heavy chain of office on the elder, the younger holding a plain wooden staff, grave worried expressions, frontal view, full figures from head to feet. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P1-9. `cut_wagon`**
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A plain wooden farm wagon with two large spoked wheels drawn by a pair of brown horses, pure side view moving left, a driver in a broad-brimmed hat holding the reins at the front, three weary figures in shawls and cloaks seated in the back with bowed heads, both wheels fully visible as complete circles not hidden by the wagon body, a clear grey gap between the horses' hooves and the wheels, no cargo, the whole wagon and horses centered in the frame. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

#### Props and cut-outs (§7.2)

**P1-10. `prop_wooden_stage`** — S11–S14, S23 (sliced into trestle / deck / posts).
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A low rough-planked wooden stage platform on trestle supports, wide and sturdy, seen straight-on from the front at eye level, a plain plank deck with a thick front edge, two crossed-brace trestle bases, four slender timber posts at the corners without a roof, aged weathered oak, no steps, no stairs, no railing, the whole platform centered in the frame. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P1-11. `prop_vitus_statue`** — S18, S25.
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A carved and painted wooden devotional statue of the young Saint Vitus, a beardless youth in a long tunic and cloak with tarnished gold polychrome and cracked paint, holding a green palm frond in one hand and a small cockerel in the other, a soft halo disc behind the head, standing on a small carved wooden base, frontal view, calm serene face, full figure. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P0-6. `prop_red_shoes_pair`** — S19 and the bookend S27 (hero, large).
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A pair of early 16th-century flat leather shoes with round toes and a single ankle strap, dyed deep saturated crimson red (#DC2E26), worn and scuffed with creased leather, a small cross painted in pale gold oil on the top of each toe-cap, standing upright side by side and parallel with a clear grey gap between them, three-quarter front view from slightly above, large and richly detailed, entire pair centered in the frame. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P2-1. `prop_red_shoe_single`** — S18 (attached to dancers' foot joints; mirrored for the left foot).
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

One single early 16th-century flat leather shoe in pure side profile with the toe pointing right, round toe, single ankle strap, dyed deep saturated crimson red (#DC2E26), worn and scuffed, a small cross painted in pale gold oil on the toe-cap, the whole shoe centered in the frame. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P2-2. `prop_wheat_sheaf`** — S24.
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A single sparse withered sheaf of rye straw tied with a twist of straw, thin pale ears with very few grains, drooping, dry and brittle, standing upright. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P2-3. `prop_handbell`** — S24.
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A small tarnished bronze hand bell with a plain turned wooden handle, held upright with the mouth facing down, side view, dull verdigris at the rim, the clapper just visible. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P2-4. `prop_rye_ergot`** — S26.
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

Three ears of rye grain lying side by side seen from above, a few of the kernels replaced by long curved dark purple-black ergot spurs (fungal growths) protruding from the ears, painted with close botanical realism, straw-gold stems fully inside the frame. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P2-5. `fg_hanging_lantern`** — fg prop for street/market, pendulum.
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A wrought-iron hanging lantern with horn-glazed panes and a lit tallow candle inside, hanging from a short iron wall bracket by a chain, warm light glowing through the panes, vertical composition, side view, the bracket at the top of the frame. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

**P2-6. `fg_barrel_crates`** — fg lower corner.
```text
Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

A tight cluster of two weathered oak barrels and a stack of two rough wooden crates with a loose coil of rope, three-quarter view, grouped together as one compact silhouette. Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background. No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.
```

Totals: **4 plates, 1 map card, 9 characters/cut-outs, 9 props and fg** (23 stills).

### 3(b+). Added depth and story stills (user request 2026-11-27: more assets for depth)

Same settings and §7.2 template (master prefix + subject + #808080 isolation + tail).

| ID | Pri | Use |
|---|---|---|
| `fg_timber_eave` | P2-7 | top-edge fg on lane/market shots (S1, S4, S5, S7, S8, S16, S20) |
| `fg_iron_shop_sign` | P2-8 | top-corner fg, lane (S4, S8, S16) |
| `fg_cobble_straw_edge` | P2-9 | ground-strip fg, lane/market (S5, S7, S11, S20, S23) |
| `fg_broken_cart_wheel` | P2-10 | lower-corner fg, lane (S16, S20) |
| `fg_empty_baskets` | P2-11 | lower-corner fg, market (S11, S13, S23), famine motif |
| `fg_guild_banner` | P2-12 | top fg, guildhall (S10) |
| `fg_votive_candles` | P2-13 | lower-corner fg, shrine (S18, S25) |
| `fg_cave_rock_edge` | P2-14 | side-frame fg, shrine (S18, S25) |
| `cut_crowd_far_row` | P1-12 | far mid-ground crowd density, blurred (S8, S13, S23) |
| `prop_city_wax_seal` | P2-15 | S15 decree seal (replaces the papal crossed-keys seal) |
| `prop_council_ledger` | P2-16 | S22 city records (replaces V1 manuscript) |
| `prop_aspergillum` | P2-17 | S19 holy water |
| `prop_wooden_crosses` | P2-18 | S19 little crosses |

Full prompt text is in `assets/prompts.json`. Totals: **36 stills**.

#### Keying, slicing and rig notes (Phase 4)
- Key off `#808080` with the V1 flood-fill keyer plus 2 px decontamination. Inspect every cut-out on a dark `#120e0b` QA sheet. Open spaces between limbs must be fully transparent.
- Slice rigs with 46–52 px joint overlap and inpainted fills behind moving limbs; store pivot UVs in `rig_meta.json`:
  - `troffea`, `dancer_b`: `head`, `arm_l`, `arm_r`, `skirt`, `foot_l`, `foot_r`.
  - `dancer_a`, `dancer_c`: `head`, `arm_l`, `arm_r`, `leg_l`, `leg_r`.
  - `drummer`: `head`, `arm_l`, `arm_r`.
  - `piper`: `head`, `pipe_arms`.
  - `physician`: `head`, `arm_flask`.
  - `wagon`: `horses`, `wheel_f`, `wheel_b`.
- Slice the stage into three mutually exclusive pieces (trestles, deck, posts) along real seams, for build and dismantle.
- Run a first-pass rig test early with `cut_troffea` before generating the rest of the crowd.

#### Made in code instead
- Smoke and fog transitions, dust puffs, lantern and candle wash, cold grades.
- All type (captions, tags, year card, map labels), brass odometer, route draw, wagon icon, magnifier.
- Holy-water droplets, crack and splinter debris, plank-dismantle physics, boxcollapse.
- Pendulum shadows, unison/phase controller, crowd sprite baking, camera shake.

---

## 4. AUDIO

### 4.1 VO
- Voice `tZssYepgGaQmegsMEXjK`, FameSpeak, cached per sentence in `audio/vo/cache/` as p01–p24. Concatenate with the deliberate pauses above into `audio/vo.wav` at −15.3 LUFS, then run `build_timeline.py` (local SenseVoice, true acoustic timestamps).
- **Paid TTS needs your approval** of the script and voice first. The full script is about **896 characters**. V1's p20b cost 67 credits for 67 characters, so I assume roughly 1 credit per character (about 900 credits). **That is an assumption, not a verified price.**
- Cheap audition first: p03, p05, p16 and p21 (about 190 characters).
- Edits afterwards cost 0 credits on unchanged lines.

### 4.2 Music brief (user-chosen track; I have not selected one)
- **Mood:** dark, uneasy medieval ritual that builds into a trance, then goes hushed and sacral. Instrumental only, no vocals with lyrics, no famous melody.
- **Instrumentation to look for:** low drone, frame drum, a medieval reed or pipe, a fiddle or hurdy-gurdy, and a late choir or organ pad.
- **Tempo:** 100–125 BPM in the build. A 120 BPM pulse matches the 6-key (0.5 s) rig cycle, but stomps are driven by SFX scheduling, so exact sync is not required.
- **Shape:**

| When | Frames | What the music does |
|---|---|---|
| Hook and year card | f0–142 | low drone only; sub swell into the year card |
| Troffea alone | f142–376 | drone only. Frame-drum pulse stays out, because she danced without music (tag S4) |
| Crowd grows | f376 | pulse enters as dozens join |
| Council and stage | f537–845 | builds; pipe/fiddle enters at f606; **peaks f680–845** |
| Reversal | f846 | **hard cut to silence** on "reversed course" (cut at a bar line; room tone only through f990) |
| Wagon | f988 | low drone returns |
| Map and shrine | f1090–1300 | sacral pad, choir or organ, bell |
| Exhaustion and records | f1304–1472 | thin, cold, sustained notes |
| Explanation | f1472–1641 | faint pulse returns, tension builds |
| Ergot | f1641–1700 | thinning |
| Bookend | f1700–1814 | one sustained note, decaying; smooth 0.8 s release inside a quiet stretch |
| CTA | f1814+ | **dry** |

- **Process:** download with `yt-dlp --no-playlist -x --audio-format wav`, resample to 48 kHz stereo, profile the 1-second RMS envelope, and edit the shape in `audio/sound.py` (the hard stop at f846 should be a bar-line cut with a short natural tail). Chain: `hp 35 Hz` → `notch_voice −2.5 dB` → smooth contour → calibrate to −21.0 LUFS pre-duck → −3.0 dB VO sidechain → 0.7–0.8 s release into the dry CTA. Result −22.6 LUFS post-duck.
- **Licensing, flagged.** The track **must be licensed for channel use**: monetised YouTube/TikTok, no Content ID claim risk. Good sources are the YouTube Audio Library, a Pixabay-licensed track, or a CC0 / CC-BY track (CC-BY needs on-screen or description credit). Record the licence text and URL in `assets/SOURCES.md`. **Video 1's track ("Oak Hill", LVKEHOUSE) has no licence record in the repo that I could find. Please verify that licence too.**

### 4.3 SFX (recorded CC0 only; `-24.5 LUFS`)
House rules carry over: the three whoosh families (W_LOW, W_CARD, W_WHIP) pre-lapped B-8 f swell / B-1 f crack, one identical dry label tick (`LABEL_TICK` in `audio/sound.py`) on every tag pop, low-passed bronze bells at 1050–1350 Hz, and stone-hall IR only on opted-in impacts.

**Reused files:** see the §3(a) audio list.

**New CC0 recordings needed** (search Openverse / Freesound for CC0 only, log in `CREDITS.md`):

| Need | Search terms | Used in |
|---|---|---|
| Cobblestone stomp / footsteps (single + rhythmic) | "footsteps cobblestone", "stomp stone" | S1–S8, S20, S23 |
| Hollow wooden stage stomp | "wooden floor stomp", "plank footsteps hollow" | S12, S13 |
| Hammer on wood ×3 | "hammering wood nails" | S11 |
| Plank crash | "wood planks falling" | S14 |
| Outdoor crowd bed and gasp | "crowd murmur outdoors", "crowd gasp" | S7, S8, S13, S14 |
| Wagon and hooves on cobbles, harness jingle | "horse cart cobblestone", "wagon creak" | S16 |
| Diegetic drum and pipe loop | "frame drum loop", "shawm", "bagpipe drone" (must be CC0) | S12, S13 |
| Holy-water drops | "water drip", "water sprinkle" | S19 |
| Tired breath | "heavy breathing tired" | S21 |
| Single hand bell | "hand bell single" | S24 |
| Optional choir/chant pad | "gregorian chant CC0" | S18 |

If a diegetic music loop cannot be found as CC0, drop it; the BGM carries the stage music.

**Mapped to shots** (1–2 f ahead of visuals, swells B-8 f):
- S1: sub swell, cobble stomps.
- S2→S3: whump on the darkzoom, church bell and sub boom on the numerals.
- S4–S5: soft steps, wind, then rhythmic stomps.
- S6: `es_clock_tick` ×6, cloth rustle.
- S7–S8: crowd murmur then roar, layered stomps, whoosh swell into the rotwhip.
- S9: whump, cloth rustle.
- S10: hall tone, stone-IR stomps.
- S11: hammering, plank thuds.
- S12–S13: drum/pipe loop, stage stomps.
- S14: gasp, plank crash, boom; **music cut**.
- S15: stamp on the seal, tags.
- S16: wagon, hooves.
- S17: map unfold, route ticks.
- S18: organ hit, censer chain, bell.
- S19: water drops.
- S20: stomps thin, bell, wind.
- S21: tired breath.
- S22: quill, ticks.
- S23: unison stomps, low pulse.
- S24: hand bell.
- S25: sub swell, organ.
- S26: ticks.
- S27: low bell, kick on "Fear was", implosion at f1796.
- S28: none.

**Mix:** VO −15.3 LUFS, BGM −22.6 LUFS post-duck, SFX −24.5 LUFS, full mix **−13.8 LUFS**, peak −1.00 dBFS. Write `qa/fullmix_preview.wav` and **listen end to end**, especially the hard stop at f846 and the release into the CTA.

---

## 5. OPEN QUESTIONS and PHASE CHECKLIST

**Questions for you:**
1. Approve the script (152 words) and the sentence wording, especially the hedges ("Later accounts…", "Chroniclers say…", "Historians say…")?
2. Approve the exterior-plate adaptation of §7.1 (conflict C1), or add a §7.4?
3. Approve the crimson reservation (red shoes plus four hero words) and the no-blood choice (no bleeding feet)?
4. Approve FameSpeak spend (about 900 credits assumed, auditions first)?
5. Which BGM track? I need one with the quiet-build-hard-stop-hush shape, licensed for channel use.
6. Is the wax-seal prop OK for a council decree (it has a papal crossed-keys emblem)?
7. Do you want the "15 a day" explanation in the pinned comment? I recommend yes.

**Phase checklist** (the workflow's 8 phases):
- [ ] **1. Script and beat sheet:** you approve the script and voice ID.
- [ ] **2. VO and forced alignment:** audition p03/p05/p16/p21, generate p01–p24, `vo.wav` at −15.3 LUFS, `timeline.json` with true timestamps; re-snap every frame in §2.
- [ ] **3. Still list and Flow prompts:** generate in priority order (P0 first); every plate flat-floor and stair-free; log in `SOURCES.md`.
- [ ] **4. Keying, slicing, rigging:** key on a dark QA sheet, slice the nine rigs, write `rig_meta.json`, bake the crowd pose sprites, test Troffea's dolly zoom early.
- [ ] **5. Master engine build:** single page `scenes/dancing_plague.html`; `node --check` clean, zero `ctx.filter`, under 4 ms/frame at scale 1 (watch the 20-dancer shots).
- [ ] **6. BGM and SFX mix:** user-chosen track, recorded CC0 SFX, full mix −13.8 LUFS, ear-checked.
- [ ] **7. Headless Chrome CDP QA:** contact sheets for every shot, transition, tag and crowd; the 10-point gate.
- [ ] **8. Viewer handoff:** `motlab edit "03 Production/02 Dancing Plague Short"`, update `SOURCES.md` and `handoff.md`; you export.

---

## Sources (research, 2026-11-27)

- Waller, J. "In a spin: the mysterious dancing epidemic of 1518", *Endeavour* 32(3), 2008: https://www.sciencedirect.com/science/article/abs/pii/S0160932708000379
- Waller, *A Time to Dance, a Time to Die* (Icon Books 2008; US ed. 2009), reviewed in *German History*: https://academic.oup.com/gh/article-abstract/27/2/286/643079
- Waller's *Lancet* piece (2009, on dancing mania): not retrieved; cited secondhand via the pages below.
- The Public Domain Review, "The Dancing Plague of 1518" (Specklin, Brant's *Annales*, Strasbourg Municipal Archives R3 fol. 72 via Midelfort, Imlin family chronicle, Paracelsus): https://publicdomainreview.org/essay/the-dancing-plague-of-1518/
- History Unattached, "The Minutes of the Dancing Plague" (Martin 1914 transcription, 23 July minute, Rem's "fifteen", Specklin on stage/musicians/red shoes; a blog, used with the caveats in §1): https://historyunattached.com/blog/the-minutes-of-the-dancing-plague
- Wikipedia, "Dancing plague of 1518" (14 July start, "city sources do not mention deaths"): https://en.wikipedia.org/wiki/Dancing_plague_of_1518
- Wikipedia, "Dancing mania" (1374 Aachen outbreak, St Vitus association): https://en.wikipedia.org/wiki/Dancing_mania
- BPS *The Psychologist*, "Dancing plagues and mass hysteria" (Waller on mass psychogenic illness, council records, ergot): https://www.bps.org.uk/psychologist/dancing-plagues-and-mass-hysteria
- National Geographic, "Dancing plague of 1518" (30+ in the first week, famine context, critiques of ergot): https://www.nationalgeographic.com/history/article/dancing-plague-of-1518-strasbourg-choreomania
- Encyclopaedia Britannica, "Dancing plague of 1518" (search snippet only; the page returned 403): https://www.britannica.com/event/dancing-plague-of-1518

### Critical Files for Implementation
- /Volumes/External/Wicked Ages/03 Production/PRODUCTION_WORKFLOW.md
- /Volumes/External/Wicked Ages/03 Production/01 Cadaver Synod Short/SHOT_DESIGN_V2.md
- /Volumes/External/Wicked Ages/03 Production/01 Cadaver Synod Short/scenes/lib/sets/common.js
- /Volumes/External/Wicked Ages/03 Production/01 Cadaver Synod Short/audio/sound.py
- /Volumes/External/Wicked Ages/03 Production/01 Cadaver Synod Short/assets/cutouts/rig/rig_meta.json

---

## Opus review (2026-11-27)

Checked against `PRODUCTION_WORKFLOW.md` and the Video 1 kit:

- **Reused kit:** every file listed in §3(a) exists in `01 Cadaver Synod Short` (both surfaces, the six fog plates, `fx_smoke_black`, the nine fg and prop cut-outs, the lib and audio scripts, all 22 named SFX and the three whoosh families).
- **Odometer:** there is no `K.brassOdometer`. The plan now points at V1's odometer helper in `scenes/lib/core.js` (used by `s06_odometer`).
- **Flow prompts:** the plates use the §7.1 template word for word (C1 swaps the room for a lane or square). The cut-outs use the §7 master prefix, the §7.2 isolation text and the negative tail.
- **Rejected items:** none are proposed. `fg_bystanders_reburial` appears only on spectator shots (S7, S8, S13, S16), as §3.5 allows.
- **Runtime:** 64.8 s, which matches Video 1 (64.5 s).
- **V1 music licence:** `assets/SOURCES.md` records "Oak Hill" (LVKEHOUSE) as a user-supplied YouTube track, but there is no licence text. The §4.2 flag stands.
- **History:** the firm-versus-disputed table matches the sources. Every disputed claim is hedged in the voiceover, and the "15 a day" figure is kept out of the video.

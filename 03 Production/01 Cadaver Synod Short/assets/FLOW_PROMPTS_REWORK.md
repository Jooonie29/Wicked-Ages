# Flow prompts for the rework (20 stills)

**Settings for every prompt:**
- Google Flow, image, 9:16 portrait, x1 output.
- Free 2K download only. Never pay for 4K.

**Before and after each download:**
- Run `assets/grab.sh mark` before downloading.
- After downloading, run `assets/grab.sh <ID>`, for example `assets/grab.sh fg_grass_bank`. It moves the newest `*_2K.jpg` from Downloads into `assets/flow_raw/<ID>.jpg`.

**How to build each prompt:** paste the **PREFIX**, then the body, then the tail named on the row:
- **CUT** for cut-outs, which are keyed off grey later.
- **BLACK** for smoke and clouds, which are screen-blended.
- **SURF** for surfaces, which are evenly lit backgrounds.

Surfaces swap the PREFIX for **SURF-PREFIX**: a chiaroscuro light falloff would fight the camera sliding across the surface.

---

**PREFIX**
> Dark baroque oil painting in the manner of Caravaggio, chiaroscuro, single warm candle and torch light, deep crypt-black shadows, tarnished gold highlights, visible brushwork and fine canvas craquelure.

**SURF-PREFIX**
> Highly detailed painted texture study in the palette of a Caravaggio oil painting, deep crypt-black, tarnished gold, bone ivory and earthy umber tones, visible brushwork and fine canvas craquelure.

**TAIL (every prompt, at the end)**
> No text, no letters, no inscriptions, no watermark, no signature, no modern objects, no blood, no gore.

**CUT (add before the TAIL on cut-outs)**
> Isolated on a plain flat uniform mid-grey (#808080) background, even soft frontal warm light, no cast shadow, no ground shadow, no floor, nothing behind the subject, entire subject fully inside frame with a wide margin, crisp clean silhouette edges, no rim light spilling onto the background.

**BLACK (add before the TAIL on smoke and clouds)**
> On a pure flat black (#000000) background, nothing else in frame, soft edges fading fully to black, no ground, no horizon.

**SURF (add before the TAIL on surfaces)**
> Perfectly straight-on top-down view, flat and evenly lit edge to edge, no light falloff, no vignette, no shadows from objects, no objects at all, the texture fills the entire frame with no border, seamless and uniform in detail.

---

## Depth stills (14). Tail: CUT unless noted

| # | ID (grab.sh name) | Body |
|---|---|---|
| F01 | `fg_grass_bank` | A wide horizontal strip of tall dry grass and wild weeds, backlit by cold moonlight with warm torch rim on the tips, dense at the bottom and thinning upward, filling the full width. |
| F02 | `fg_weeds_edge` | Tall vertical clumps of dry weeds and thistles with seed heads, rising from the bottom edge, rim-lit, irregular silhouettes. |
| F03 | `fg_crowd_backs` | A row of about ten hooded medieval Roman townspeople seen from behind, shoulder to shoulder, near-black silhouettes with a thin warm rim of torchlight on hoods and shoulders, cropped at the waist. |
| F04 | `fg_cleric_row` | Six 9th-century clerics in profile walking in a line, low rounded mitres and heavy dark robes, dark silhouettes with a thin warm rim light. |
| F05 | `fg_torch_arms` | Five raised arms holding burning wooden torches seen from below, silhouetted forearms and hands, flames bright at the top, arms entering from the bottom edge. |
| F06 | `prop_iron_bars` | Five rusted vertical iron prison bars joined by two crossbars with round rivets, pitted hammered metal, evenly front-lit, filling the frame height. |
| F07 | `prop_chain_shackle` | A heavy hanging iron chain ending in an open shackle, rusted thick links, front-lit, hanging vertically. |
| F08 | `prop_loose_parchment` | Three loose curled parchment sheets with faded illegible ink scribbles and torn edges, slightly overlapping, scattered at different angles. |
| F09 | `fx_smoke_black` | Thick billowing smoke and drifting mist, warm grey-white wisps with dense swirls, softly lit from one side. Tail: **BLACK** |
| F10 | `fx_clouds_night` | Moonlit cloud banks, soft rolling night clouds lit silver-gold from behind. Tail: **BLACK** |
| F11 | `surf_map_rome_porto` | An aged engraved antique map of the Lazio coast, top-down, straight-on, even light, warm sepia ink on parchment, a hand-inked Tyrrhenian coastline with sea hatching, the river Tiber winding from the sea at lower left to a walled city at upper right, Apennine hill hachures, a compass rose, the whole sheet filling the frame. Use **SURF-PREFIX**. Tail: **SURF** with "no objects at all" removed |
| F12 | `prop_wax_seal` | A realistic cracked papal red wax seal with an embossed crossed-keys emblem and a trailing silk ribbon, straight-on. |
| F13 | `fg_bank_mud` | A dark muddy river bank strip with reeds, wet stones and puddles reflecting moonlight, a horizontal band, seen slightly from above. |
| F14 | `fx_rubble` | Falling carved marble and stone chunks and broken plaster fragments mid-air, with clouds of pale plaster dust. |

## Surface stills (6). Use SURF-PREFIX, then the body, then SURF and TAIL

Save these as the IDs below too (`grab.sh surf_parchment`). They land in `flow_raw/`, and Opus moves them to `assets/surfaces/`.

| # | ID | Body |
|---|---|---|
| S1 | `surf_parchment` | A large sheet of aged parchment, warm ochre and cream, faint tea stains, foxing spots and visible fibres. |
| S2 | `surf_charcoal_board` | A gritty dark charcoal-grey stone board with a fibrous tooth, fine scratches, chalky dust specks and faint vertical scuffs. |
| S3 | `surf_oak_desk` | Worn dark oak desk planks running vertically, ink stains, scratches, candle-wax drips and polished wear. |
| S4 | `surf_crumpled_paper` | A crumpled cream paper card flattened out, deep creases and soft fold shadows across the whole sheet. |
| S5 | `surf_slate_velvet` | Black slate with a draped crimson-black velvet cloth across the lower two thirds, deep soft folds. |
| S6 | `surf_plaster_wall` | An aged lime plaster wall, cream-grey, hairline cracks, subtle trowel marks and faint horizontal ribbing. |

---

**Order of priority**, if time is short:
1. S2, S6, S3 and S4 (the surfaces carry 12 shots).
2. F09 and F08.
3. F11 (the map).
4. F06, F01 and F03.
5. The rest.

Every key has a procedural fallback in code, so the build never waits on a still.

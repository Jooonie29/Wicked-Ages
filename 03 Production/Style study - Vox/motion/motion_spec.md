# Motion spec: Vox-style shorts (Wicked Ages style study)

Source: `Vox references/1.mp4` (Hedy Lamarr, 960 f), `2.mp4` (The Scream, 1265 f), `3.mp4` (Nolan's Odyssey, 819 f). All are 720x1280 at 30 fps.
Generated 2026-11-25 from frame measurements (scratch tooling in `/private/tmp/opus-motion/`). Machine-readable version: `motion_spec.json`. Plots: `plots/`.

**Tags.** **[M]** marks a value measured on frames (SIFT similarity tracking, optical flow, colour/bbox masks, frame diffs). **[J]** marks judgement or a recommendation. Anything untagged inside a table is [M].

**Rebuild constraint.** Every shot below can be rebuilt from stills using keyframed transforms, masks, blur, particles and text. The few shots whose real look depends on live footage are flagged **hard** in §4.

---

## 0. The ten rules (house motion style, condensed)

1. **Every shot moves.** Only text-only paper cards hold still, and even those animate their words. [M]
2. **Camera grammar: arrive fast, drift, leave fast.** The camera covers about half its move in 5-8 f and 90% by 19-32 f, drifts almost linearly, then in the last 10-14 f accelerates (ease-in, often adding a rotation and zoom-out) straight into a hard cut. [M]
3. **The dominant move is a pull-out.** About 19 of 25 large scale moves shrink the plate (start tight, release wide). Typical end scale is 0.47-0.9×, with 0.26-0.39× on act-ending moves. [M]
4. **Hard cuts carry almost every transition.** The rest are a 3-5 f defocus-in after a cut, a blur-match, a portal zoom-through (10 f), a box collapse (18 f) or a cloud wipe (20 f). [M]
5. **Cut in the pause, not on the beat.** 33-73% of cuts fall in speech gaps (chance is 11-29%), and many land within 6-90 ms of the next word onset. Beat alignment is only weakly above chance. [M]
6. **Pace.** v1 and v3 average about 1.3 s per shot and about 6-7.5 cuts per 10 s. v2 is calmer, at about 2.6 s per shot and 3.6 cuts per 10 s. [M]
7. **Text and elements snap in without bounce.** Hard-in, then scale from 68-81% to 100% in 9-12 f with ease-out and ≤1% overshoot. Slides use exponential decay (τ≈13 f). [M]
8. **Stepped animation is a style switch.** v1 is posterised to 10 fps (on 3s) for camera and elements alike. v2 and v3 run on 1s. Pick one per video. [M]
9. **2.5D is shallow.** It uses 2-3 cut-out layers with a foreground/background speed ratio of about 1.1-5×. Foreground blur passers-by and table edges sell depth. [M + J]
10. **Light does the polish.** Glint sweeps, spotlight sweeps, white blooms in portals and defocus pulses are all fakeable overlay layers. [M + J]

---

## 1. Frame-accurate shot tables

**Columns.**
- **camera start → end** is the plate similarity transform relative to the first frame of the shot (s = scale, x/y = px translation about the frame centre in the 720x1280 frame, r = degrees). s < 1 means the content shrinks, i.e. a pull-out.
- **phases** gives the split into arrival / drift / exit with the nearest named preset. This is shown only when the path is ≥40 px and ≥6 f. Fitted beziers are in the JSON.
- **dominant channel t50/t90** is the number of frames to reach 50% and 90% of the whole move. Per-shot plots are in `plots/v{n}_{a}-{b}.png` and `plots/camera_phases_v{n}.png`.
- **local motion** is the largest residual (after removing the camera) in a 3x4 grid, in px per update, where an update is 3 f for stepped shots. The figure in brackets is the % of pixels moving >3 px.
- **†** marks a row where the tracker followed an element rather than the plate. Read that row as element motion.

### Video 1: Hedy Lamarr (32.0 s, 25 shots, 89 BPM, **stepped on 3s**)

| # | frames | sec | len | transition in (verified) | cad | camera start -> end | phases (frames ~ nearest preset) | dominant channel, t50/t90 f | local motion: cell px/update dir (% px moving) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0-19 | 0.00-0.67 | 20 | start: kinetic letters on black | 3s | s1.00 x+0 y+0 r+0.0 -> s1.16 x-34 y-0 r+1.2 | drift 0-19 ~easeIn | s 100->116% t50 10 / t90 15 | upper-mid-centre 7px up (29%) |
| 2 | 20-31 | 0.67-1.07 | 12 | hard cut | 3s | s1.00 x+0 y+0 r+0.0 -> s1.00 x-129 y-0 r+0.0 | drift 20-31 ~easeOut | tx 0->-129 t50 3 / t90 8 | lower-mid-right 26px left (33%) |
| 3 | 32-46 | 1.07-1.57 | 15 | punch-in hard cut + defocus-in (sharp by f35) | 3s | s1.00 x+0 y+0 r+0.0 -> s1.00 x-20 y+4 r+0.0 | drift 32-46 | - | lower-mid-left 3px right (13%) |
| 4 | 47-91 | 1.57-3.07 | 45 | hard cut | 3s | s1.00 x+0 y+0 r+0.0 -> s1.00 x-341 y+1 r-0.1 | drift 47-91 ~easeInOut | tx 0->-341 t50 21 / t90 32 | upper-mid-right 18px left (27%) |
| 5 | 92-115 | 3.07-3.87 | 24 | hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s1.00 x+1 y-0 r-0.0 | - | - | upper-mid-left 0px left (1%) |
| 6 | 116-137 | 3.87-4.60 | 22 | punch-in hard cut | 3s | s1.00 x+0 y+0 r+0.0 -> s0.75 x-1 y+0 r+0.1 | drift 116-132 / exit 132-137 | - | lower-mid-right 6px left (25%) |
| 7 | 138-139 | 4.60-4.67 | 2 | punch-out (2-frame shot) | 1s | n/a | - | - | - |
| 8† | 140-169 | 4.67-5.67 | 30 | hard cut to black | 3s | s1.00 x+0 y+0 r+0.0 -> s0.68 x-1 y+2 r+0.2 | drift 140-169 ~easeOut | s 100->68% t50 9 / t90 20 | lower-mid-centre 18px up (24%) |
| 9 | 170-208 | 5.67-6.97 | 39 | hard cut + defocus-in | 3s | s1.00 x+0 y+0 r+0.0 -> s0.51 x-18 y+9 r-0.2 | arrival 170-182 ~easeOut / drift 182-208 ~easeOut | s 100->51% t50 3 / t90 14 | bottom-left 32px right (45%) |
| 10 | 209-247 | 6.97-8.27 | 39 | hard cut | 3s | s1.00 x+0 y+0 r+0.0 -> s1.01 x+213 y-21 r-12.8 | drift 209-247 ~linear | tx 0->213 t50 12 / t90 32 | top-centre 9px right (61%) |
| 11† | 248-295 | 8.27-9.87 | 48 | hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s1.89 x+2 y+0 r+0.7 | arrival 248-265 ~easeIn / drift 265-295 ~easeOut | s 100->189% t50 20 / t90 38 | lower-mid-centre 0px up (1%) |
| 12 | 296-358 | 9.87-11.97 | 63 | graphic swap on held paper bg (bg does not cut) | 3s | s1.00 x+0 y+0 r+0.0 -> s1.00 x-281 y+2 r-0.1 | arrival 296-319 ~easeOut / drift 319-358 ~easeOut | tx 0->-281 t50 8 / t90 27 | lower-mid-right 6px left (16%) |
| 13 | 359-406 | 11.97-13.57 | 48 | hard cut | 3s | s1.00 x+0 y+0 r+0.0 -> s1.00 x+20 y-34 r-0.2 | drift 359-406 ~AE easy-ease | ty 0->-34 t50 15 / t90 30 | top-right 4px down (17%) |
| 14 | 407-448 | 13.57-14.97 | 42 | hard cut | 3s | s1.00 x+0 y+0 r+0.0 -> s0.54 x+4 y-225 r+1.3 | arrival 407-422 ~easeInOut / drift 422-448 ~easeOut | s 100->54% t50 9 / t90 21 | lower-mid-centre 18px up (31%) |
| 15† | 449-502 | 14.97-16.77 | 54 | hard cut into crumple (ball lands in bin f464, on 3s) | 3s | s1.00 x+0 y+0 r+0.0 -> s0.00 x+19 y+310 r+0.0 | arrival 449-468 ~cubicIn / drift 468-502 ~cubicOut | s 100->0% t50 14 / t90 15 | top-left 13px down (36%) |
| 16 | 503-535 | 16.77-17.87 | 33 | hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s1.00 x+1 y+1 r-0.1 | - | - | lower-mid-centre 0px up (1%) |
| 17 | 536-565 | 17.87-18.87 | 30 | hard cut | 3s | s1.00 x+0 y+0 r+0.0 -> s1.36 x+1 y-1 r+0.0 | arrival 536-550 ~easeOut / drift 550-565 ~easeOut | s 100->136% t50 6 / t90 19 | upper-mid-right 5px right (16%) |
| 18† | 566-616 | 18.87-20.57 | 51 | hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s2.39 x+4 y+1 r-0.1 | arrival 566-586 ~easeIn / drift 586-616 ~easeInOut | s 100->239% t50 18 / t90 39 | lower-mid-left 0px right (1%) |
| 19 | 617-697 | 20.57-23.27 | 81 | hard cut | 3s | s1.00 x+0 y+0 r+0.0 -> s0.99 x-451 y-2 r+0.5 | arrival 617-643 ~AE easy-ease / drift 643-683 ~linear / exit 683-697 ~easeIn | tx 0->-323 t50 15 / t90 57 | lower-mid-centre 12px left (22%) |
| 20 | 698-727 | 23.27-24.27 | 30 | hard cut | 3s | s1.00 x+0 y+0 r+0.0 -> s1.00 x-2 y-4 r+0.1 | arrival 698-709 / drift 709-727 | - | bottom-right 24px down (31%) |
| 21 | 728-757 | 24.27-25.27 | 30 | hard cut (defocus-out 755-757 feeds next) | 3s | s1.00 x+0 y+0 r+0.0 -> s0.86 x-2 y-1 r+0.2 | drift 728-747 ~linear / exit 747-757 ~easeIn | - | top-right 5px up (23%) |
| 22 | 758-823 | 25.27-27.47 | 66 | blur match: same Hedy image, blurred, now inside gilt frame, zooms out; sharp ~f761 | 3s | s1.00 x+0 y+0 r+0.0 -> s0.47 x-0 y-1 r-0.3 | arrival 758-778 ~cubicOut / drift 778-823 ~cubicOut | s 100->48% t50 5 / t90 20 | upper-mid-right 5px left (16%) |
| 23 | 824-844 | 27.47-28.17 | 21 | hard cut | 3s | s1.00 x+0 y+0 r+0.0 -> s0.71 x+0 y-0 r-0.0 | arrival 824-832 ~easeOut / drift 832-844 ~cubicOut | s 100->71% t50 3 / t90 11 | top-left 13px down (29%) |
| 24 | 845-904 | 28.17-30.17 | 60 | hard cut | 3s | s1.00 x+0 y+0 r+0.0 -> s0.47 x-1 y+2 r-0.1 | arrival 845-868 ~easeOut / drift 868-904 ~easeIn | s 100->47% t50 5 / t90 21 | top-left 8px down (24%) |
| 25 | 905-959 | 30.17-32.00 | 55 | hard cut | 3s | s1.00 x+0 y+0 r+0.0 -> s1.00 x-324 y-0 r+0.1 | arrival 905-921 ~easeOut / drift 921-959 ~easeOut | tx 0->-324 t50 5 / t90 20 | bottom-centre 18px down (26%) |

Notes [M]:
- † v1 #8 (140) and #15 (449) track the router rise and the paper crumple, not the camera.
- † #11 (248) and #18 (566) track the word scale-ups on a static paper background.
- #7 (138-139) is a 2-frame punch-out "flash" before the cut to black.
- #12 (296) is not a background cut. The paper stays, the graphics swap, and the camera keeps panning (tx −281).

### Video 2: The Scream (42.2 s, 16 segments, 90.7 BPM, on 1s)

| # | frames | sec | len | transition in (verified) | cad | camera start -> end | phases (frames ~ nearest preset) | dominant channel, t50/t90 f | local motion: cell px/update dir (% px moving) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0-75 | 0.00-2.53 | 76 | start: cloud/smoke wipe reveal, clear ~f20 | 1s | s1.00 x+0 y+0 r+0.0 -> s0.58 x-127 y-854 r+1.5 | arrival 0-14 ~expoIn / drift 14-75 ~easeIn | ty 0->-854 t50 17 / t90 71 | top-left 14px up (48%) |
| 2 | 76-122 | 2.53-4.10 | 47 | hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s1.33 x-2 y-2 r-0.0 | arrival 76-95 ~easeOut / drift 95-122 ~linear | - | bottom-right 3px down (16%) |
| 3 | 123-175 | 4.10-5.87 | 53 | slide-in: Munch cut-out from right + cloud plate rising from bottom over hallway | 1s | s1.00 x+0 y+0 r+0.0 -> s0.83 x-3 y-21 r-0.9 | arrival 123-143 ~cubicIn / drift 143-175 ~easeIn | - | upper-mid-right 9px left (33%) |
| 4 | 176-274 | 5.87-9.17 | 99 | slide-back: Munch exits left, hallway + 1892 return through smoke | 1s | s1.00 x+0 y+0 r+0.0 -> s0.95 x-296 y-14 r+10.2 | arrival 176-188 ~easeIn / drift 188-272 ~easeOut / exit 272-274 | - | upper-mid-centre 6px left (18%) |
| 5 | 275-285 | 9.17-9.53 | 11 | portal zoom-through: black square grows in painting, white bloom (luma peak f282-283), fills by f284 | 1s | s1.00 x+0 y+0 r+0.0 -> s0.93 x-4 y-9 r-3.6 | drift 275-282 / exit 282-285 | - | upper-mid-centre 15px left (30%) |
| 6 | 286-366 | 9.53-12.23 | 81 | (end of portal: new plate) | 1s | s1.00 x+0 y+0 r+0.0 -> s0.65 x-8 y-14 r-22.7 | arrival 286-323 ~cubicOut / drift 323-354 ~easeOut / exit 354-366 ~easeIn | s 100->56% t50 8 / t90 32 | top-left 7px up (20%) |
| 7 | 367-426 | 12.23-14.23 | 60 | hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s0.62 x-314 y-462 r-0.3 | arrival 367-388 ~easeInOut / drift 388-426 ~linear | ty 0->-462 t50 12 / t90 19 | lower-mid-right 10px left (30%) |
| 8 | 427-549 | 14.23-18.33 | 123 | punch-in hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s0.86 x-74 y-265 r-11.7 | arrival 427-449 ~cubicOut / drift 449-538 ~linear / exit 538-549 ~easeIn | ty 0->-313 t50 6 / t90 20 | top-right 3px down (15%) |
| 9 | 550-604 | 18.33-20.17 | 55 | hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s0.69 x-1 y+2 r-11.7 | arrival 550-572 ~easeOut / drift 572-593 / exit 593-604 ~easeInOut | s 100->79% t50 8 / t90 19 | upper-mid-right 4px left (20%) |
| 10 | 605-677 | 20.17-22.60 | 73 | hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s0.67 x+78 y+199 r+2.1 | arrival 605-634 ~easeIn / drift 634-677 ~linear | s 100->67% t50 22 / t90 42 | top-left 6px down (27%) |
| 11 | 678-767 | 22.60-25.60 | 90 | punch-in hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s1.12 x+264 y-9 r-2.7 | arrival 678-726 ~easeIn / drift 726-761 ~linear / exit 761-767 ~easeIn | s 100->112% t50 6 / t90 27 | bottom-right 6px left (26%) |
| 12 | 768-859 | 25.60-28.67 | 92 | NOT a cut: continuous whip zoom-out on a shared canvas, motion blur f768-772 | 1s | s1.00 x+0 y+0 r+0.0 -> s0.86 x-347 y-61 r-30.2 | arrival 768-784 ~linear / drift 784-841 ~cubicOut / exit 841-859 ~easeIn | ty 0->-293 t50 21 / t90 33 | upper-mid-centre 8px left (24%) |
| 13 | 860-953 | 28.67-31.80 | 94 | hard cut (rotation of previous exit carries over) | 1s | s1.00 x+0 y+0 r+0.0 -> s0.39 x-4 y-243 r-24.3 | arrival 860-897 ~AE easy-ease / drift 897-953 ~easeIn | s 100->38% t50 20 / t90 76 | bottom-right 9px down (27%) |
| 14 | 954-1015 | 31.80-33.87 | 62 | background-swap match cut (green->blue, painting fixed) | 1s | s1.00 x+0 y+0 r+0.0 -> s0.83 x+2 y-7 r-0.2 | arrival 954-973 ~easeOut / drift 973-1015 | s 100->83% t50 7 / t90 26 | top-centre 4px left (18%) |
| 15 | 1016-1094 | 33.87-36.50 | 79 | portal collapse: white bars top/bottom, frame scales into glowing box, shrinks to point (f1014-1032) | 1s | s1.00 x+0 y+0 r+0.0 -> s0.26 x-6 y-2 r-34.0 | arrival 1016-1046 ~AE easy-ease / drift 1046-1073 ~linear / exit 1073-1094 ~easeIn | s 100->39% t50 11 / t90 32 | bottom-left 5px left (18%) |
| 16 | 1095-1264 | 36.50-42.17 | 170 | hard cut after 2-frame blur (f1093-1094) | 1s | s1.00 x+0 y+0 r+0.0 -> s0.88 x+17 y+9 r-10.9 | arrival 1095-1159 ~cubicIn / drift 1159-1264 ~easeOut | rot 0->-11 t50 56 / t90 85 | bottom-right 3px up (12%) |

Notes [M]:
- #5 (275-285) is the portal itself: a black square grows inside the painting and a white bloom fills the frame. See `plots/house_curves.png`, bottom left.
- #12 (768) is not a real cut. A continuous whip zoom-out (motion blur f768-772) moves across one shared canvas.
- #13 (860) starts rotated: the exit rotation of #12 (−30°) carries across the cut.
- #14 (954) is a match cut. The painting stays in place and only the background changes (green mat → blue spotlight room).
- #15 (1016): the frame scales into a glowing white box and shrinks to a point (f1014-1032). Scattered words then appear.

### Video 3: Nolan's Odyssey (27.3 s, 12 plates + 6 jump cuts = 18 shots, 121.6 BPM, on 1s)

| # | frames | sec | len | transition in (verified) | cad | camera start -> end | phases (frames ~ nearest preset) | dominant channel, t50/t90 f | local motion: cell px/update dir (% px moving) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0-89 | 0.00-3.00 | 90 | start | 1s | s1.00 x+0 y+0 r+0.0 -> s0.93 x+3 y-0 r+0.0 | arrival 0-4 / drift 4-89 ~easeOut | - | bottom-centre 13px right (25%) |
| 2 | 90-131 | 3.00-4.40 | 42 | hard cut | 2s | s1.00 x+0 y+0 r+0.0 -> s1.01 x-0 y-1 r-0.1 | arrival 90-108 / drift 108-131 | - | lower-mid-centre 0px up (1%) |
| 3 | 132-133 | 4.40-4.47 | 2 | hard cut (brief dim f130-131) | 1s | n/a | - | - | upper-mid-right 0px down (0%) |
| 4 | 134-198 | 4.47-6.63 | 65 | punch-in hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s0.88 x-33 y-62 r-0.1 | arrival 134-138 / drift 138-198 ~linear | ty 0->-62 t50 3 / t90 7 | bottom-right 6px up (15%) |
| 5 | 199-257 | 6.63-8.60 | 59 | hard cut + defocus-in (f199-203) | 1s | s1.00 x+0 y+0 r+0.0 -> s0.99 x+2 y-27 r+0.3 | arrival 199-203 / drift 203-257 ~linear | - | bottom-centre 4px up (10%) |
| 6 | 258-407 | 8.60-13.60 | 150 | hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s0.85 x-33 y-39 r+0.0 | arrival 258-301 ~linear / drift 301-407 ~easeIn | - | bottom-right 10px left (43%) |
| 7 | 408-540 | 13.60-18.03 | 133 | hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s1.25 x+47 y-18 r+2.8 | arrival 408-437 ~expoIn / drift 437-540 ~easeOut | - | bottom-right 3px left (14%) |
| 8 | 541-599 | 18.03-20.00 | 59 | hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s1.01 x-46 y+2 r+0.3 | arrival 541-564 ~cubicIn / drift 564-599 ~easeIn | tx 0->-46 t50 7 / t90 14 | top-right 11px up (24%) |
| 9 | 600-632 | 20.00-21.10 | 33 | reframe wider + defocus-in | 1s | s1.00 x+0 y+0 r+0.0 -> s1.00 x-146 y-8 r+3.1 | arrival 600-616 ~easeIn / drift 616-632 ~linear | - | top-centre 8px left (28%) |
| 10 | 633-698 | 21.10-23.30 | 66 | hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s1.19 x-64 y+1 r+0.0 | arrival 633-635 / drift 635-696 ~easeOut / exit 696-698 | s 100->119% t50 6 / t90 24 | lower-mid-centre 3px left (11%) |
| 11 | 699-780 | 23.30-26.03 | 82 | punch-in hard cut | 1s | s1.00 x+0 y+0 r+0.0 -> s0.89 x-243 y-1 r-0.0 | arrival 699-703 / drift 703-778 ~easeOut / exit 778-780 | tx 0->-250 t50 9 / t90 25 | bottom-left 5px right (10%) |
| 12 | 781-818 | 26.03-27.30 | 38 | reframe wider (hard) | 1s | s1.00 x+0 y+0 r+0.0 -> s0.90 x+1 y+4 r+0.0 | arrival 781-785 / drift 785-818 ~easeOut | s 100->90% t50 7 / t90 20 | bottom-right 1px down (3%) |

**Extra same-plate cuts inside v3 #6 and #7.** The tracker values for those rows span these cuts, so read them as an approximation.

| frame | sec | what |
|---|---|---|
| 300 | 10.00 | reframe jump cut |
| 333 | 11.10 | reframe jump cut |
| 370 | 12.33 | reframe jump cut |
| 395 | 13.17 | reframe jump cut + big italic "story." word |
| 436 | 14.53 | reframe |
| 458 | 15.27 | reframe with blur |
| 644 | 21.47 | not a cut: tablet slides in from the side |

v3 #2 (90-131, paper) jitters on 2s, a 15 fps paper boil. v3 #1, #4 and #5 have 2-5 f "arrivals" that are defocus-in artefacts, not real moves.

---

## 2. Camera: house curves

Plots: `plots/house_curves.png` (arrivals and exits compared with the presets) and `plots/camera_phases_v{1,2,3}.png`.

**Arrival [M].** Measured t50/t90 per move, in frames:

| shot | channel | t50 | t90 |
|---|---|---|---|
| v1 905 | tx | 5.3 | 20.0 |
| v1 845 | s | 5.4 | 20.9 |
| v1 758 | s | 5.1 | 20.5 |
| v2 427 | ty | 5.8 | 19.9 |
| v2 550 | s | 7.5 | 19.0 |
| v2 678 | s | 6.3 | 26.6 |
| v2 954 | s | 6.7 | 26.2 |
| v2 286 | s | 8.1 | 31.6 |

This matches an exponential approach `p(t) = 1 − e^(−t/8)` (τ = 8 f). The equivalent bezier is **expoOut `cubic-bezier(0.16, 1, 0.3, 1)` over 60 f**. A direct bezier fit to τ = 8 over 40-60 f gives about (0.15-0.19, 0.93-1.08, 0.33-0.44, 0.98-0.99).

There is a slower variant for long pans, which looks like AE "easy ease": v1 47 tx t50 21 / t90 32 over 45 f, and v1 617 tx t90 57.

**Drift [M].** After the arrival the plate keeps moving roughly linearly, by 1-5% scale or 10-60 px over the hold. It never fully stops.

**Exit [M].** The exit runs 10-21 f (typically 11-12) with ease-in, from `(0.42, 0, 1, 1)` up to expo-in `(0.7, 0, 0.84, 0)`. The cut lands at peak velocity. Measured exits:

| shot | exit frames | move |
|---|---|---|
| v2 286 | 354-366 (12 f) | rot −10° → −22.7° |
| v2 427 | 538-549 (11 f) | s 0.988 → 0.86, rot → −11.7° |
| v2 550 | 593-604 (11 f) | s → 0.69 (whole shot), rot → −11.7° |
| v2 768 | 841-859 (18 f) | rot → −30° |
| v2 1016 | 1073-1094 (21 f) | s → 0.26, rot −34° |
| v1 617 | 683-697 (14 f) | tx −323 → −451 |
| v1 728 | 747-757 (10 f) | s → 0.86, then defocus-out 755-757 |

**Rotation [M].** Rotation is almost always negative (counter-clockwise), from −10° to −34°, and is used on exits and at act ends. v1 209 rotates −12.8° linearly across a 39 f shot.

**Direction mix [M].** Large scale moves:
- Pull-outs (19): v1 170, 407, 758, 824, 845; v2 0, 286, 367, 550, 605, 860, 954, 1016, 1095; v3 0, 134, 258, 699, 781.
- Push-ins (6): v1 0, 536; v2 76, 678; v3 408, 633.

The large pans (200-460 px) are all horizontal, except v2 0 (tilt down 854 px) and v2 367 (diagonal).

---

## 3. Parallax / 2.5D (multi-layer RANSAC on frame pairs spanning the shot) [M]

| shot | layers (scale, tx/ty px over the pair; cy = layer centre height, 0 = top) | reading |
|---|---|---|
| v3 408 (map table) | BG/figure s1.01 tx+34 (cy .41) · table FG s1.13 tx−161 (cy .80) · mid s1.11 ty−174 (cy .56) | Clear 3-plane push. The FG table scales about 12× more than the BG and moves the opposite way. |
| v3 258 (theatre) | BG s0.88 (cy .37) · people s0.77 (cy .60) · s0.76 | Pull-out where the people shrink faster than the room. The FG:BG scale-change ratio is about 2:1. |
| v3 0 (poster) | s0.93 (cy .46) · s0.90 (cy .43) + blurred passers-by flow 13 px/f | Shallow 2-plane, plus a fast blurred FG pass. |
| v3 134 (Oscar) | s0.86 tx−31 ty−62 · s0.93 (cy .56) | Subject vs crowd-hands layer. |
| v3 633 (desk) | s1.14 tx−45 · s1.14 tx−41 | Flat (top-down desk). |
| v2 678 (two-up) | tx +393 / +428 / +404, s1.07-1.10 | Two paintings pan at about 9% different speeds. A subtle offset. |
| v2 286 (WW2 collage) | s0.66 (main) · s0.84 (top strip, cy .05) | Collage pieces scale at different rates. |
| v2 954 | s0.86 · s0.87 | Flat. |
| v1 359, 698 | 1.00/0.98/1.00 | Flat photos with no parallax. v1 is basically flat 2D. |

**Rule [J].** Use 2-3 planes. FG moves 1.1-1.5× the BG in calm shots and up to about 5× for a "table edge" foreground. Add a heavily blurred FG element crossing at 3-5× plate speed when the shot needs life (v3 0).

---

## 4. Local motion and how to fake it without AI video [M for the region/magnitude columns, J for the method]

Magnitude is the residual px per update after removing the camera. The "ref source" column comes from `../verification_people_motion.md` (frame-verified): where it says AI or archival video, the reference used moving footage that Wicked Ages must replace. **Difficulty: hard** means a still-based fake will read differently from the reference.

| shot | frames | what moves | ref source | px/update · dir · % moving | non-AI fake for Wicked Ages | difficulty |
|---|---|---|---|---|---|---|
| v1 #1 | 0-19 | letters drop below baseline and snap up, stepped on 3s | AE compositing of stills | 7 · up · 29% | text animator | **easy** |
| v1 #2 | 20-31 | element (note/cut-out) slides left in lower right | AE compositing of stills | 26 · left · 33% | layer position tween | **easy** |
| v1 #4 | 47-91 | cut-out figures drift left relative to plate | AE compositing of stills | 18 · left · 27% | separate cut-out layers, per-layer tween | **easy** |
| v1 #8 | 140-169 | router rises from bottom (element), stepped | AE compositing of stills | 18 · up · 24% | layer y tween, posterize 10 fps | **easy** |
| v1 #9 | 170-208 | real archival footage: trucks/troops moving (32 px/update) | archival film | 32 · right · 45% | still photo split in 2-3 cut-out layers with parallax + dust/grain + stepped 10 fps camera shake; or a public-domain archival clip (not AI). Real vehicle motion can't be faked convincingly | **hard** |
| v1 #10 | 209-247 | head turn on B&W portrait, 61% of pixels moving | period film | 9 · right · 61% | two stills (front, 3/4) swapped or 2-step crossfade on 3s (stepping hides it); or a mesh-warp puppet with a small yaw | **hard** |
| v1 #13 | 359-406 | colourised soldiers in life vests (real film) | archival film (colourised) | 4 · down · 17% | public-domain WWII film, or 2.5D still + 10 fps stepping + grain | **hard** |
| v1 #14 | 407-448 | torpedo rises, sonar rings pulse | AE compositing of stills | 18 · up · 31% | layer y tween + ring sprites scale 0.6->1.4 with opacity fade | **easy** |
| v1 #15 | 449-502 | paper crumples into a ball and drops into the bin | AE compositing of stills | 13 · down · 36% | 4-6 hand-made still stages (flat, creased, half, ball) swapped on 3s like stop-motion + ball y drop easeIn; the 10 fps stepping makes this read as real | **medium** |
| v1 #19 | 617-697 | chips slide in, radar rings | AE compositing of stills | 12 · left · 22% | layer tweens (see chips cheat sheet), ring scale loop | **easy** |
| v1 #20 | 698-727 | live-action film clip of Hedy (23.5 px/update bottom-right) | period film | 24 · down · 31% | still + slow push + subtle mesh warp on cloth; or a public-domain film excerpt. True performance motion can't be faked | **hard** |
| v1 #21 | 728-757 | Hedy reclining (period film) | period film | 5 · up · 23% | still + slow pull, defocus-out exit; or public-domain film | **medium** |
| v1 #23 | 824-844 | silhouette/headphones element moves | stock/AI clip? | 13 · down · 29% | cut-out tween | **easy** |
| v1 #24 | 845-904 | hand cursor + icon | AE compositing of stills | 8 · down · 24% | cursor sprite path tween | **easy** |
| v1 #25 | 905-959 | UI typing, cursor | AE compositing of stills | 18 · down · 26% | typewriter + cursor sprite | **easy** |
| v2 #1 | 0-75 | clouds drifting + Munch painting (head turn, brush arm) | AI image-to-video | 14 · up · 48% | cloud plates as below; Munch as 3-4 layer 2.5D still with puppet-pin brush arm +/-3 deg and a 2-still head swap (profile/three-quarter) under the smoke | **hard** |
| v2 #3 | 123-175 | Munch cut-out gestures (head tilt, hand change) | AI video keyed as cut-out | 9 · left · 33% | cut-out slide as measured + mesh-warp head tilt 1-2 deg + 2-pose hand swap hidden by a 2-frame blur | **medium** |
| v2 #4 | 176-274 | painting swings in | AE compositing of stills | 6 · left · 18% | layer rotation about top edge, easeOut, slight overshoot | **easy** |
| v2 #5 | 275-285 | portal bloom | AE compositing of stills | 15 · left · 30% | black square mask scale 0->full in 10 f expoIn + white additive glow layer, luma ramp (see portal curve) | **easy** |
| v2 #7 | 367-426 | light reveals painting | AE compositing of stills | 10 · left · 30% | animated gradient/vignette mask over plate | **easy** |
| v2 #9 | 550-604 | spotlight sweeping across orange grid | AE compositing of stills | 4 · left · 20% | radial-gradient light layer (add/screen) moving on a sine path | **easy** |
| v2 #10 | 605-677 | glint sweeps across paintings f643-660 | AE compositing of stills | 6 · down · 27% | diagonal white gradient bar, screen blend, masked to each painting, 17 f linear | **easy** |
| v2 #12 | 768-859 | red scanner bar reveals inscription | AE compositing of stills | 8 · left · 24% | horizontal bar + track matte wipe | **easy** |
| v2 #13 | 860-953 | hand with pencil moves | AE compositing of stills | 9 · down · 27% | hand cut-out puppet: rotate about wrist +/-3-5 deg, small x/y, sine 1-2 s | **medium** |
| v2 #14 | 954-1015 | light cone + flares | AE compositing of stills | 4 · left · 18% | additive cone gradient + flare sprite, opacity flicker 5-10% | **easy** |
| v2 #16 | 1095-1264 | 3D EDITORS text, Ae cards, hands | AE compositing of stills | 3 · up · 12% | pre-rendered still text + card layers with tweens; hands as cut-outs | **easy** |
| v3 #1 | 0-89 | man rubs head; blurred passers-by cross FG (13 px/f, right) | AI video (likely) | 13 · right · 25% | FG silhouettes: still cut-outs, blur 25-40 px, 3-5x plate speed (easy); man: puppet-pin arm +/-4 deg or archival substitute | **medium** |
| v3 #4 | 134-198 | crowd hands, sparkles | AI video (likely) | 6 · up · 15% | hand cut-outs bobbing (sine 4-8 px), sparkle sprites scale/opacity twinkle 6-10 f | **easy** |
| v3 #6 | 258-407 | people on phones, 43% moving | AI video + cut-out plane | 10 · left · 43% | people layer separated from bg with parallax (FG s0.77 vs BG s0.88 over the shot) + tiny per-person sway; phone screen glow flicker; chat bubbles pop | **medium** |
| v3 #7 | 408-540 | Odysseus head turn + map-table parallax | AI video (head turn) | 3 · left · 14% | 3-layer 2.5D (bg, figure, table; table ~5x bg) is easy; head turn = 2-3 stills swapped behind a defocus pulse, or period art that does not need to move | **medium** |
| v3 #8 | 541-599 | lamp light / hand with cards (10.7 px top-right) | still + camera (uncertain) | 11 · up · 24% | light flicker layer + hand cut-out puppet; uncertain which | **medium** |
| v3 #10 | 633-698 | tablet slides in at f644 | AE compositing of stills | 3 · left · 11% | layer x tween, expoOut | **easy** |

**Honest summary [J].**
- **The graphic motion is all easy to rebuild:** camera, text, chips, glints, portals, clouds and parallax.
- **The hard part is living people.** The references use real film (v1 170, 209, 359, 698, 728) or AI video (v2 0-75 and 123-175; v3 0, 134, 258, 408). None of those can be matched exactly from stills.
- **Best substitutes, in order:**
  1. Public-domain archival film, graded and stepped.
  2. 2.5D layered still with puppet micro-motion (limb ±2-4°, head tilt 1-2°, breathing scale 1.000→1.008) and a blurred foreground silhouette crossing.
  3. Period art that is meant to be static.
- **The 10 fps stepping of v1 is the best disguise.** Two or three stills swapped on 3s read as "animated archive".
- **Keep photoreal still people on screen ≤1.5 s** unless they have micro-motion.

---

## 5. Element animation (measured on frames) [M]

| element | in | timing | curve / numbers | out |
|---|---|---|---|---|
| v1 "EVERYONE" kinetic letters | f2 | one letter group per 3 f (E f2, EVER+Y f5, N f8, E f11), settled f14 | Newest letter enters below the baseline and snaps up on the next step. Final width 295 px. | hard cut |
| v1 paper words (wasn't 251, Just 260, Making 266, Films 278) | hard-in small | each settles in 9-12 f; holds 9-12 f | "Films" width 72→92→99→104→105→106 px on 3-f steps (starts at 68%). "Making" starts at 81% with 0.7% overshoot. | hard swap |
| v1 chips Wi-Fi 620, Bluetooth 647, GPS 668 | slide from off-right | stagger 21-27 f; settle ~45 f | Offset px every 3 f: 243, 181, 144, 116, 96, 78, 65, 52, 43, 33, 25, 18, 14, 8, 5, 3, 1. Exponential, τ≈13 f, no overshoot. | group drifts left with ease-in (Wi-Fi x 355→185 over f668-695) |
| v1 typewriter ("SHE HELPED CREATE", "During WW2") | f92 / f170 | ~1 char/f | stepped on 3s in v1 (3 chars per step) | cut |
| v2 title "What if / Fear / could be turned into a / Painting?" | f18 / f22 / f26-45 / f48 | typewriter 1.1 chars/f; other words hard-in | World-locked: rides the camera tilt. "Fear" is big red. | blur into cut at f75 |
| v2 "1892" digits | 1@81, 8@85, 9@88, 2@90 | each 4-6 f, stagger ~3 f | fade + blur-in; red underline wipes L→R over f82-89 (7 f); wall push s 1→1.31 over f76-95, ease-out | cut |
| v2 Munch cut-out | visible f125 | 131→150 (≈25 f incl. clipped start) | cx 596→400, scale 1.175→1.0, ease-out | slides out left at f176 |
| v2 yellow torn tag "EDVARD MUNCH" | f138 | 11 f | Width 60→260 px, grows from the right edge leftward. Progress 0, .235, .345, .45, .53, .64, .755, .845, .925, .965, .985, 1 (≈ easeOutQuad `0.25, 0.46, 0.45, 0.94`). | rides group (−4 px/f) |
| v2 four versions | f616 from the four corners | converge t50 ≈ 12 f, settle ≈ f648 | copies scale up while converging; the camera pulls out s 1→0.67 (t50 22, t90 42.5); glint sweeps f643-660 (17 f) | f664-677 ease-in drift left → punch-in cut at 678 |
| v2 labels Fear / Isolation / Anxiety | f473 / 488 / 522 | stagger 15 / 34 f, hard-in | small white text on the painting | rides the rotate+zoom exit f543-549 |
| v2 portal bloom | f275 | 11 f | mean luma 91→175 (peak f282), white-pixel share peaks at 27% on f283, decays to 0 by f288 | — |
| v3 italic serif captions "The film" / "broke records" / "before release" | f134 / 144 / 172 | hold 10 / 28 / 27 f | hard phrase swaps, mid-frame on the subject | hard out |
| v3 sparkles | f134-198 | twinkle | particle overlays (scale/opacity) | — |
| v3 tablet | f644 | slide-in from the side | (not curve-measured; judged to follow the house expoOut) [J] | stays |

**Cross-check with `packaging/timeline.json` [M].** The OCR timeline marks most entries as `anim_in: "cut"` at 0.1 s resolution. That agrees with "hard-in" for words and captions, but it misses the 9-12 f scale settle, the typewriter rates and the stepped letter reveal. Where onsets differ by 1-3 f, the frame values above win.

Curves: `plots/house_curves.png`, top right.

---

## 6. Edit rhythm [M]

Plots: `plots/rhythm_shot_length_hist.png` and `plots/rhythm_cuts_vs_audio.png`.

| | v1 | v2 | v3 |
|---|---|---|---|
| shots | 25 | 16 | 18 (incl. jump cuts) |
| mean / median shot | 1.28 / 1.30 s | 2.64 / 2.58 s | 1.52 / 1.33 s |
| min / max | 2 / 81 f | 11 / 170 f | 2 / 90 f |
| cuts per 10 s (overall; per 10 s window) | 7.5 (11, 6, 6, 1) | 3.56 (5, 3, 4, 3, 0) | 6.23 (5, 8, 4) |
| cuts inside a speech gap (chance) | 33% (11%) | 73% (29%) | 47% (21%) |
| cuts within 250 ms of a sentence edge (chance) | 12.5% (10.6%) | 53% (29%) | 29% (19%) |
| cuts on a beat ±67 ms (chance) | 16.7% (9%) | 26.7% (16%) | 17.6% (14%) |

**Patterns [M].**
- The opening 10 s is the densest window in every video: 11, 5 and 5 cuts.
- The CTA outro is one long shot, 55-170 f (v1 905, v2 1095, v3 781).
- Cuts sit close to word onsets. In v1, the cuts at 47, 170, 209, 359 and 824 are 13-43 ms from the next word onset.
- v2 cuts strongly at sentence boundaries. v1 and v3 cut mid-sentence on key nouns, which is why "near sentence edge" is close to chance for them.

**Rule [J].**
- Cut on a word onset (0-2 f before it), preferably in a breath gap.
- Use 1-1.5 s shots for listy hooks, 2-3 s for explanatory beats, and one 2-5 s hold for the outro.
- Ignore the music grid. Let SFX whooshes sit on the cut instead.

---

## 7. Keyframe cheat sheet (type straight into a renderer; 30 fps, 720x1280)

Easing notation is `cubic-bezier(x1, y1, x2, y2)`. Frames are relative to the cut or onset.

**CAMERA**

**Arrival (push or pull)**
- Frames: 0 → 45..60
- Ease: `(0.16, 1, 0.3, 1)` expoOut
- Check: t50 ≈ 6 f, t90 ≈ 20-26 f
- Typical: scale 2.0→1.0 (= s 0.5 pull-out) or 1.0→1.35 push; pan 200-350 px
- Alt: exponential, τ = 8 f

**Slow pan (long shots)**
- Frames: 0 → 45
- Ease: `(0.33, 0, 0.67, 1)` AE easy-ease
- Pan 280-340 px

**Drift (hold)**
- Frames: arrival end → exit start
- Ease: linear
- Amount: +1..5% scale or 10..60 px

**Exit into cut**
- Frames: last 10..14 (max 21)
- Ease: `(0.42, 0, 1, 1)`, strong variant `(0.7, 0, 0.84, 0)`
- Add rot −10..−12° (act ends −22..−34°) and scale ×0.86..0.9 (outro ×0.26)
- Cut on the last frame at peak velocity. The next shot may keep the residual rotation.

**Whip zoom (fake cut)**
- 5 f, directional or zoom blur on, large scale change

**TRANSITIONS**

| transition | frames | how |
|---|---|---|
| hard cut | 0 f | (default, ≈85% of all cuts) |
| defocus-in after cut | 3..5 f | blur 16→0 px, easeOut (blur radius is [J]) |
| defocus-out into cut | 2..3 f | blur 0→16 px, easeIn |
| blur match (v1 758) | 3 f | same image blurred, re-framed inside a new frame object, then the arrival pull-out |
| cloud / smoke wipe reveal | 20 f | 3-4 cloud plates, speeds 1 / 1.3 / 1.7×, scale +5..15%, opacity 1→0 |
| slide-in cut-out (v2 123) | 19..25 f | x +196 px → 0, scale 1.175 → 1.0, `(0.16, 1, 0.3, 1)` |
| portal zoom-through | 10..11 f | Black square mask scale 0 → full with expoIn `(0.7, 0, 0.84, 0)`. White additive glow peaks at f+7..8 (≈27% white px) and decays to 0 by f+13. |
| box collapse (v2 1016) | 18 f | White bars in from the top and bottom; frame scale → glowing white box → point; ease-in |
| match cut | 0 f | keep the subject transform, swap the background plate |
| reframe jump cut | 0 f | same plate, new scale/position (s ×1.2..1.5) every 25..37 f (v3 300-395) |

**ELEMENTS**

| element | in | timing | curve / motion | out |
|---|---|---|---|---|
| word pop | hard-in | settle 9..12 f, then hold 9..12 f (fast) or 27..30 f (phrase) | scale 0.68..0.81 → 1.0, `(0.16, 1, 0.3, 1)`, overshoot ≤1% | hard out on the next word |
| letter-by-letter (v1) | — | 1 group per 3 f | each letter y +15% of cap height → 0 on the next step | — |
| typewriter | — | 1..1.1 chars/f (v1: 3 chars per 3-f step) | — | — |
| digit stagger | — | each 4..6 f, stagger 3 f | opacity 0→1 + blur 8→0 px | — |
| underline wipe | — | 7 f | L→R, `(0.25, 0.46, 0.45, 0.94)` | — |
| torn tag reveal | — | 11 f | width wipe from the anchor edge, easeOutQuad `(0.25, 0.46, 0.45, 0.94)` | — |
| chip / card slide | from off-screen (≥240 px) | settle ≈45 f; stagger 21..27 f | exponential τ = 13 f (on 3s in v1); approximate with `(0.12, 0.8, 0.3, 1)` over 45 f, no overshoot | — |
| corner fly-in (×4) | from corners | t50 ≈ 12 f, settle ≈ 32 f | expoOut; scale 0.3 → 1 while converging | — |
| glint sweep | — | 17 f | diagonal white gradient bar, screen blend, masked to the object, linear | — |
| label stagger | — | hard-in, stagger 15..35 f | — | rides the camera exit |
| sparkles | — | each twinkle 6..10 f | scale 0→1→0 and opacity, random offsets | — |

**CADENCE**

**v1 look (archive / paper)**
- posterizeTime 10 fps on everything that moves (camera + elements)
- Image changes land on frames f ≡ 2 (mod 3), i.e. 2, 5, 8, …; sample `t = floor((f − 2) / 3) * 3 + 2`
- Text-only paper cards can stay on 1s

**v2 / v3 look (gallery / cinematic)**
- On 1s (30 fps)
- Paper-texture card on 2s (15 fps boil) as an accent

---

## 8. Measured vs judgement

**Measured:**
- Every cut frame (verified on contact sheets `v2sheets/c1-3*.jpg` in scratch).
- Transition types and durations.
- Camera transforms and phase splits (SIFT similarity, `ok_frac` in the JSON).
- t50/t90.
- Cadence via phase energy.
- Local-motion residual grids.
- Layer splits.
- Element positions, widths and timings listed in §5.
- Portal luma.
- All rhythm statistics.

**Judgement:**
- The preset names attached to fitted curves.
- The "house" consolidation (expoOut 60 f, ease-in exits).
- Blur radii.
- All "how to fake" methods and difficulty ratings.
- The parallax rule of thumb.
- The editing rules in §6.
- The tablet curve.

## 9. Uncertainties

1. **The tracker sometimes follows an element, not the plate (rows marked †).** It is also unreliable through defocus: the 2-5 f "arrivals" at the start of v3 shots are blur artefacts.
2. **v1 is sampled every 3 f.** Easing inside the steps is inferred, and t50 values on v1 have a ±1.5 f quantisation.
3. **Per-phase bezier fits on short or small moves are noisy.** Trust t50/t90 and the house curve over individual phase beziers (path <40 px is not labelled).
4. **Tracks across jump cuts are approximate.** v3 #6/#7 span same-plate jump cuts, so their camera values are approximate.
5. **The four-versions curve is approximate.** v2 four-versions convergence overlaps the camera pull-out, so the separation is approximate.
6. **Beat tracking is onset-based and weak at 90 BPM.** Cut-on-beat percentages are only about 1.5-2× chance, so they are not a reliable rule.
7. **`packaging/timeline.json` OCR is noisy (0.1 s).** Frame-measured onsets here supersede it.
8. **Local-motion residuals include parallax** on layered shots (v3 258, 408), so they overstate "object" motion there.
9. **The labels for v1 20 and 47 and v3 541 are not confirmed.** Which element moves in those shots (note card, cut-out figures, lamp vs hand) is inferred from the residual direction.
10. **Blur radius, glow intensity and grain amount were not measured.** Calibrate them by eye against the frames.


## Erratum (Claude Opus, 2026-11-25, after this spec was written)
This spec adopted an early claim from `verification_people_motion.md` that the ref3 (v3) people shots are AI video. Scale-matched face-crop checks show that was **wrong**: every v3 person (man at poster, Nolan with Oscar, theatre crowd, Odysseus, Nolan with cards) is a **static cut-out** moved by 2.5D camera, parallax, blur pulses and crops. Read every v3 "people shot = AI video, substitute rated medium/hard" as **"still cut-out, easy"**. v2 #1–2 and #3b (Munch) remain AI video, and v1 people remain real archival film.

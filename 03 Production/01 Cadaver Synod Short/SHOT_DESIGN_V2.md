# SHOT_DESIGN_V2 — Cadaver Synod Short · Polish & Continuity Pass

Author: Motion & Visual Director (Sonnet 5.5, plan role) · Implementer: Opus 5.5 high · Eyes: Gemini 4 Neon
Canvas 1080×1920 · 30 fps · 1788 frames (59.6 s) · master timeline = `scenes/lib/timeline.json`
Scope: this file is the ONLY change from the design pass. No `.js` / `.html` was touched. Everything below is an instruction for the build pass.

**How to read the numbers.** Frames `f` are global (0–1787). Coordinates are canvas px (origin top-left). Caption `(x, y)` = **baseline of the first line**; for `left` x is the left edge, `center` the mid-line, `right` the right edge. Coordinates were derived from the asset contact sheets and the v1 anchors, not from rendered stills: after the first `stills` pass, **nudge budget is ±60 px on y and ±40 px on x per element**, never restructure. Keep a `?perf=1` HUD (ms per stage) and a `?shot=sNN_name` query on the master page for stills.

Safe area: x 80–1000, y 170–1700 (platform UI eats the top 160 and bottom 220). No caption baseline below y 1560.

Contents: **1** Engine & continuity architecture · **2** Two-background / six-fog bible · **3** Boundary map b00–b25 · **4** Shot-by-shot + caption-by-caption tables · **5** Build order & QA gates.

---

## 1. Engine Performance & Continuity Architecture

### 1.1 Why v1 lags (root causes, each with its fix)

| # | Cause in v1 | Fix in v2 |
|---|---|---|
| 1 | `editor.html` keeps `KEEP=3` iframes; every shot is its own page → reload at each boundary | **One master page** `scenes/cadaver_synod.html`; 26 shots are internal events |
| 2 | `compose.js post()` runs full-res `ctx.filter = blur()` and `accumulate()` re-renders the set N× for motion blur | Set renders **once**; blur/smear happen on **0.25× / 0.35× scratch buffers**; motion blur is a post-smear from the camera velocity vector |
| 3 | `texture.js buildHalftone` loops every pixel of 1080×1920 | **190×190 tile + `createPattern`** (≈1 ms once, one `fillRect` per frame) |
| 4 | `type.js` per-glyph/per-word `ctx.filter` | **Sprite caption engine, zero `ctx.filter` per frame** |
| 5 | `K.glint` rect+clip → hard-edged "cropped light leak" | `glintSprite()` alpha-masked to the object; wide radial washes |
| 6 | Sets lazy-load assets by ±16 frames window → decode hitches mid-playback | Everything decoded in `window.ready`; per-set `prep()` run during `ready` |

### 1.2 Master single-scene contract

`project.json` → `"scenes": ["scenes/cadaver_synod.html"]` (audio block unchanged: vo/music/sfx at start 0).

`scenes/cadaver_synod.html` loads the same script list as the stubs (timeline, core, params, texture, camera, type, compose, sets/*) then calls `WA.runMaster()`.

```js
// compose.js — new, beside WA.run
WA.runMaster = function () {
  window.TOTAL = TL.total;                       // 59.6 (seconds, same unit as the current run(): D)
  window.EVENTS = TL.shots.map(s => ({ name: s.name, t: s.a }));   // 26 markers, t in seconds
  window.ready = WA.preloadAll();                // decode every asset + every set.prep() + caption sprites + tile pattern
  window.renderAt = t => frameAt(Math.round(t * FPS));              // global frame, no per-shot offset
  const q = new URLSearchParams(location.search);                   // ?shot=s09_enthroned&t=0.5 → stills on master
  if (q.get('shot')) { const o = SHOT[q.get('shot')].a / FPS; const r = window.renderAt; window.renderAt = t => r(t + o); }
};
// existing WA.run('sNN_name') stays: sets EVENTS=[{name:'cut',t:0}], TOTAL=D, renderAt=t=>frameAt(a+round(t*FPS))
// → the 26 s01..s26.html stubs keep working for `motlab stills`. They are NOT listed in project.json.
```

Rules for the master page:
* `frameAt(tg)` is the only entry point; it draws global layers (fog, motes, vignette, halftone) **from `tg` only**, never per-set, so they cannot restart at a boundary.
* Set switching: a set is *drawn* in `[a−pre, b+N_enter]` (see §3), and `prep()`'d for all frames at `ready`. No `loadImage` after `ready`.
* Decode budget: `createImageBitmap(blob, {resizeWidth, resizeHeight, resizeQuality:'high'})` to **draw size ×1.0** (plates 1296×2304 = K.PLATE at 0.8, surfaces 1152×2048, cut-outs at their 0.7 draw scale, fog plates 1080×1920). Target ≤ 650 MB decoded. Pre-blurred variants (σ-baked) are made once with a half-res pass, not per frame.
* Determinism: no `Math.random()` in frame code. All noise = `hash(seed, floor(tg*0.4)/0.4)` or seeded sine sums.

### 1.3 Frame pipeline (fixed order, every frame)

```
 1  shot layers (BG → MG/rigs → FG people)         sets, drawn once
 2  fog stack (global, §2.3)                        'screen' / 'soft-light' on graded plates
 3  motes (global field, 90 px-sprites)             'lighter'
 4  grade (look per shot, cross-faded 12 f at cuts) one fillRect multiply + one screen
 5  post(): camera motion smear + device blur       Q-buffers (§1.5), skipped when |v| < threshold
 6  elliptical vignette (global, ONE parameter set) 270×480 sprite, scaled up
 7  45° halftone (global tile pattern)              one fillRect
 8  sparse paper grain (tex_fibre_signed, 0.05)     one drawImage, optional
 9  TYPE (crisp sprites)                            after halftone → text is never dirtied
```
The `vignetteSurfaceEase: 0.3` special case is deleted: one ellipse for all 59.6 s (sides ×0.77, top ×0.80, bottom ×0.53, r0 0.60 r1 1.0 — values from `params.js`).

### 1.4 Halftone tile (190×190)

Math: `u=(x+y)/√2, v=(y−x)/√2, s=(cos(2πu/p)+cos(2πv/p))/2`. For `p = 6.7175`, `p·√2 = 9.5 px` is the x/y period, and `190 = 20 × 9.5`, so the tile is seamless. Cut-out bake uses `p = 6.0104` (period 8.5, tile 170).

```js
// texture.js — replaces buildHalftone (full frame loop)
function halftoneTile(p, T, a, gain) {
  const c = new OffscreenCanvas(T, T), g = c.getContext('2d'), im = g.createImageData(T, T), d = im.data, k = 2*Math.PI/p, r2 = Math.SQRT1_2;
  for (let y=0;y<T;y++) for (let x=0;x<T;x++) {
    const u=(x+y)*r2, v=(y-x)*r2, s=(Math.cos(k*u)+Math.cos(k*v))/2*gain, i=(y*T+x)*4;
    const hi = s>0; d[i]=d[i+1]=d[i+2]=hi?255:0; d[i+3]=Math.min(255, Math.abs(s)*a*2.55*(hi?0.8:1));  // signed alpha as v1 (htA 11, htGain 1.25)
  } g.putImageData(im,0,0); return c; }
const HT = ctx.createPattern(halftoneTile(6.7175,190,11,1.25),'repeat');      // build once in ready
// per frame: ctx.setTransform(1,0,0,1,0,0); HT.setTransform(new DOMMatrix().scale(WA.SCALE)); ctx.fillStyle=HT; ctx.fillRect(0,0,W,H);
```
`WA.SCALE` is the render scale (1 in viewer). If SCALE ≠ integer, pattern scale uses `DOMMatrix.scale(SCALE)` and the tile is still seamless.
Cut-out bake (`bake`): the per-asset pixel loop is replaced by `fillStyle = CUTPAT; fillRect` with `globalCompositeOperation='source-atop'` on the decoded sprite, once at `ready`.

### 1.5 Q-buffer post (0.25× blur, 0.35× smear)

Buffers allocated once: `Q = 270×480`, `Q2 = 270×480`, `M = 378×672` (0.35×).

```js
function blurPass(src, sigmaFull) {          // gaussian, radial or directional blur at 0.25×
  qg.drawImage(src, 0, 0, 270, 480);          // 1-step bilinear; if sigmaFull>40 do 0.5× then 0.25× (2 steps)
  q2g.filter = `blur(${sigmaFull/4}px)`;      // blur runs on 130 k px, not 2 M — the ONLY ctx.filter in frame code
  q2g.drawImage(Q, 0, 0); q2g.filter = 'none';
  return Q2;                                  // composited up with drawImage(Q2, 0,0,1080,1920), alpha = amount
}
function smearM(src, vx, vy, dZ, dRot, amount) { // 4-sample trail on M at 0.35×: samples at 0, 1/3, 2/3, 1 of the camera delta
  mg.clearRect(0,0,378,672);
  for (let i=0;i<4;i++){ const k=i/3; mg.globalAlpha = 1/(i+1); mg.save(); mg.translate(189,336); mg.rotate(dRot*k*Math.PI/180);
    mg.scale(1+dZ*k, 1+dZ*k); mg.translate(-189+vx*k*0.35, -336+vy*k*0.35); mg.drawImage(src,0,0,378,672); mg.restore(); }
  ctx.globalAlpha = amount; ctx.drawImage(M, 0, 0, 1080, 1920); ctx.globalAlpha = 1; }
```
* `accumulate()` (multi-pass re-render) is **deleted**. Camera MB = one `smearM` per frame from the camera's frame-to-frame delta; skipped when `|v|<2 px/f, |dZ|<0.2 %/f, |dRot|<0.1 °/f`.
* Radial (portal / push) = 6 scaled copies on `Q` (cheap); directional (whip) = 6 translated copies on `Q`; gaussian = `blurPass`.
* BG depth blur is **baked** (`blurred(im, σ)` at decode, half-res), never per frame.

**Frame budget @ scale 1 (target ≤ 12 ms on the dev Mac, estimates, measure with `?perf=1`):**

| stage | ms |
|---|---|
| BG + MG + rigs + FG (≈ 10 drawImage) | 2.5 |
| fog stack (3–4 plates `screen`) | 2.0 |
| motes (90 sprites) | 0.4 |
| grade (2 fillRect) | 0.3 |
| post smear/blur (only when moving, Q-buffers) | ≤ 4.0 |
| vignette | 0.3 |
| halftone pattern fill | 0.6 |
| type (≤ 4 sprites + shadows pre-baked) | 0.4 |
| **total typical / peak whip frame** | **≈ 6.5 / ≤ 11** |

### 1.6 Zero-`ctx.filter` crisp caption engine

All text is rendered to **sprites once in `ready`**. No per-frame `fillText`, no per-glyph filter, no random jumps.

**Fonts.** Body: `Cormorant Garamond` *Italic 600*, colour bone `#ECE4D4`. Hero/emphasis: `Playfair Display` *900 Italic*, gold `#DDBF73` or crimson `#B82E28`. Small caps tags: `Cormorant SC`. Sizes: body **88**, body-small **72**, hero **132** (emphasis ratio 1.5), title lockups per §4.2. Leading: body ×1.1, hero ×1.0.

**Bake per chunk** (`CapSprite`): a `canvas` containing, for each line, the baked layers `shadow` (offset 3/4 px, `shadowBlur 14`, rgba(10,8,6,0.62), baked with `ctx.shadowBlur` once — not a per-frame filter), `body` text (solid bone), and `hero` words on the same baseline with their own gold/crimson fill + 1.5 px bone outline at 0.5 alpha (crimson only). Also bake a **soft twin** (σ 8 px, once) for the focus-pull cross-fade. Word rects are stored for the per-word effects.

**Contrast without muddy scrims.** On plates (scenery shots) behind a caption block draw an `inkPool(x, y, rx, ry, a)` = pre-baked radial gradient sprite, centre rgba(10,8,6,a) → 0 at the ellipse edge (no rectangle edge anywhere). `a = 0.55` default. On BG1/BG2 shots no pool (bone on `#16120F` ≥ 12:1).

**No RGB split on captions.** `CAP.rgbSplit` is **removed** for body/emph text. The only chromatic offset allowed is on title lockups' hero word, 1 px static (not animated, not random) — and only if Neon flags the title as too flat.

**Entrance / exit library** (all frame-count based; `E.expoOut = bezier(0.16,1,0.3,1)`):

| mode | entrance | exit |
|---|---|---|
| `rise` (default `phrase`) | 14 f: `y += 34→0` expoOut, alpha 0→1 over first 6 f linear, scale 0.97→1; soft-twin cross-fade over f0–f4 (focus pull without filter) | 6 f: alpha 1→0 (ease-in), `y −= 18` |
| `snap` (emphasis words, flagged `emph`) | at word frame `w.a*30`: hard cut-in, scale 1.18→1.00 over 5 f easeOutBack (overshoot 4 %), alpha 1 immediately; 1 extra frame of a `lighter` glow sprite (alpha 0.35) | with the line |
| `swap` | outgoing chunk: 8 f `y −40`, alpha→0; incoming rises 12 f from `y+40` | n/a |
| `redact` | crisp bar (bone `#ECE4D4`, height = cap-height×1.1, text-colour inverted underneath) sweeps L→R over 6 f (expoOut), then the bar peels off R over 6 f revealing text; keyword bar in crimson `#B82E28` | bar re-covers text over 5 f then fades 4 f (only for #21–23, #24–26 end of group) |
| `box` | rectangle (outline 3 px bone, fill rgba(10,8,6,0.78)) grows from its centre 0→100 % over 8 f expoOut; text rises 10 f after box reaches 70 % | box scales to 0 over 8 f toward its centre (also the b25 collapse) |
| `vortex` (#43–44) | each word starts at scale 2.4, rot −9°, alpha 0, to scale 1, rot 0 over 10 f expoOut; second word 6 f later | 6 f alpha→0 |

**Stack rule ("stacked editorial pairing").** Captions in the same **sentence group** (listed in §4.3) share one stack. A new chunk enters below (or beside) the previous one at its own fixed coordinate (given per chunk). When the next chunk enters, earlier chunks of the group drop to alpha 0.55 over 6 f (never hidden); the whole group exits together `exit = last chunk end + 8 f`.

**Redaction + strikethrough (for #22 "forbade").** After the word has landed, a crimson line (4 px) strikes 0→100 % across it over 7 f; word colour stays bone; never a blur.

### 1.7 `glintSprite()` — alpha-masked light, never a rectangle

```js
// sets/common.js — REPLACES K.glint (rect + clip). Delete every call to the old K.glint.
const GL = new Map();                                   // cache: alphaMask per asset
function alphaMask(im) {                                // white silhouette of the asset, once
  const c = oc(im.width, im.height), g = c.getContext('2d'); g.drawImage(im,0,0); g.globalCompositeOperation='source-in';
  g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); return c; }
K.glintSprite = function (g, im, dx, dy, dw, dh, k, o = {}) {   // k 0..1 sweep progress; (dx,dy,dw,dh) = where the asset is drawn
  const key=im, m = GL.get(key) || (GL.set(key, alphaMask(im)), GL.get(key));
  const t = tmp(dw, dh), tg_ = t.getContext('2d'); tg_.clearRect(0,0,dw,dh);
  const ang=(o.ang??-28)*Math.PI/180, band=o.band??110, L=Math.hypot(dw,dh)+band*2, c0=-band+k*L;
  const cx=dw/2+Math.cos(ang)*(c0-L/2), cy=dh/2+Math.sin(ang)*(c0-L/2);          // band centre travels along the sweep axis
  const gr = tg_.createLinearGradient(cx-Math.cos(ang+Math.PI/2)*band, cy-Math.sin(ang+Math.PI/2)*band, cx+Math.cos(ang+Math.PI/2)*band, cy+Math.sin(ang+Math.PI/2)*band);
  gr.addColorStop(0,'rgba(255,244,210,0)'); gr.addColorStop(.5,o.col||'rgba(255,244,210,0.72)'); gr.addColorStop(1,'rgba(255,244,210,0)');
  tg_.fillStyle=gr; tg_.fillRect(0,0,dw,dh);                                     // fills the sprite's own bbox; the band fades to 0 well inside it
  tg_.globalCompositeOperation='destination-in'; tg_.drawImage(m,0,0,dw,dh);     // ← THE MASK: glint exists only where the object has alpha
  g.save(); g.globalCompositeOperation='lighter'; g.drawImage(t, dx, dy); g.restore(); };
K.pinGlint = (g,x,y,r,a)=>{ /* pre-baked 256² radial star sprite, drawn 'lighter' at (x,y) scaled to r — alpha falls to 0 at r, never cropped */ };
K.lightWash = (g,cx,cy,r,col,a)=>{ /* radial gradient, r ≥ 600 for room washes, gradient reaches alpha 0 before r so no edge appears */ };
```
Acceptance: `grep -n "g.rect\|\.clip()" sets/*.js` returns **only** sites that are baking a polygon at `prep()` time (hand slice) or a roundRect card; none near any glint.

### 1.8 `drawRig()` API (12-fps puppets)

All rig layers are **full-canvas PNGs** (`rig_meta.json`: `w,h`, `body`, `parts{name:{file,pivot:[fx,fy]}}`), so a part is drawn with the same transform as the body plus a rotation about its pivot.

```js
// sets/common.js
const h12 = tg => Math.floor(tg * 0.4) / 0.4;                       // 12 fps hold: frames 3,2,3,2 …
WA.RIG = {
  draw(g, name, { x, y, h, flip = false, rot = 0, shadow = true }, pose, tg, hooks = {}) {
    const m = META[name], s = h / m.h, t = h12(tg), P = pose(t);     // pose(t) returns {body:{dx,dy,rot}, <part>:{rot,dx,dy}}
    g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.rotate(rot * Math.PI / 180);
    if (shadow) K.contact(g, ...);                                    // pre-baked radial sprite, NOT ctx.filter
    g.translate((P.body?.dx || 0) / s, (P.body?.dy || 0) / s); g.rotate((P.body?.rot || 0) * Math.PI / 180);
    g.drawImage(IMG[m.body], -m.w / 2, -m.h);                         // body layer, anchor = bottom-centre
    for (const [pn, pp] of Object.entries(m.parts)) {                // draw order = rig_meta order (back→front)
      const q = P[pn] || {}; const px = pp.pivot[0] * m.w - m.w / 2, py = pp.pivot[1] * m.h - m.h;
      g.save(); g.translate(px + (q.dx || 0), py + (q.dy || 0)); g.rotate((q.rot || 0) * Math.PI / 180); g.translate(-px, -py);
      g.drawImage(IMG[pp.file], -m.w / 2, -m.h); g.restore(); }
    g.restore(); hooks.after && hooks.after(P, t); }                  // hooks.after gets pose → lantern light, glints
};
```
**Rim light (no filter):** per rig body bake once `rim = alphaMask(body)` drawn warm (`#ffb560`, 0.35) offset (−6,−4), then `destination-out` with the body drawn at (0,0) → a thin sliver edge. Draw with `lighter` after the body.

### 1.9 Global continuity layers (never reset)

* **Fog** `fogAt(tg)` (§2.3): six photo plates, each with a `dir` and `speed` px/f that are continuous in global time; per-shot **envelopes** only change `alpha`, over ≥ 12 f ramps.
* **Motes**: 90 particles, seed 11, drift `(−0.35, −0.22) px/f` (screen space, so a rotational whip carries them with the camera), size 2–6 px, alpha 0.12–0.35, 12-fps shimmer (`h12`). Always on, scaled ×1.6 in warm-lit shots and ×0.6 in cold shots; **never turned off at a cut**.
* **Vignette** one ellipse (see §1.3) the whole film.
* **Halftone** one tile pattern the whole film.
* **Luma bridge.** Each shot has a target mean luma (§4.1 column `Y`). Implement `WA.lumaBridge(tg)` = linear blend of `Y_out(prev)` and `Y_in(next)` over `[c−6, c+6]` applied as a global multiply (0.9–1.1). Never allow `|ΔY| > 0.02` between consecutive frames. Dips used by the darkzoom boundaries are the **same factor on both sides of the cut** (0.55).

---

## 2. The 2-Background & 6-Fog Visual Bible

### 2.1 Two cohesive dark backgrounds (existing on disk, 1536×2752)

| id | file | character | use |
|---|---|---|---|
| **BG1** | `assets/surfaces/bg_dark_umber.jpg` | warm dark umber, soft vignette, fine fibre | s04, s05, s06, s16, s17 (cold-graded), s22 (cold-graded), s26 |
| **BG2** | `assets/surfaces/bg_dark_church_wood.jpg` | cooler dark wood, church-interior | s12, s13, s14, s15, s25 |

Rules: both are drawn on `K.SURF` at `d = 1.00` (static) with **slow ambient drift** `0.05 px/f` and a **single** depth blur baked (BG1 σ 2, BG2 σ 3). Never bright plaster or grey paper: `surf_plaster_wall.jpg`, `surf_charcoal_board.jpg`, `surf_parchment.jpg`, `surf_slate_velvet.jpg`, `surf_crumpled_paper.jpg`, `surf_oak_desk.jpg` are **retired from the full-frame role** (props like the map may still use `surf_map_rome_porto.jpg` as a *card* on BG2). Grades: BG1 warm look default (`GRADE.looks.warm`); s16 `neutral`; s17 and s22 `cold` (crossfade 8 f). BG2 `neutral` throughout; s25 `warm` bloom (only the lightmatch lift).

**Location plates (14 scenery shots)** — graded with `night`/`warm` but luma kept ≤ 0.22:

| shot | plate (`assets/flow_raw/…`) | crop/notes |
|---|---|---|
| s01, s02, s03 | `plate_basilica_A.jpg` | s01 wide, s02 right-third crop (throne), s03 left-third crop |
| s07 | `plate_basilica_A.jpg` | tight left crop, cold-warm split |
| s08 | `plate_crypt_tomb.jpg` | full |
| s09 | `plate_basilica_A.jpg` | nave centre crop, long dolly |
| s10 | `plate_trial_hero.jpg` | wide |
| s11 | `plate_trial_hero.jpg` | right-half crop (deacon) |
| s18 | `plate_common_grave.jpg` | full |
| s19, s20 | `plate_tiber_night.jpg` | s19 downward crop; s20 wide with horizon band |
| s21 | `plate_lateran_exterior_night.jpg` | full |
| s23 | `plate_prison_cell.jpg` | full |
| s24 | `plate_peters_nave.jpg` | full |

### 2.2 Foreground rules (note 4)

* **Static vegetation** — `cutouts/fg_grass_bank.png`, `cutouts/fg_weeds_edge.png`: **never scrolls, no independent motion**; camera parallax only at `d = 1.12` (weeds) and `d = 1.20` (grass), pre-blurred σ 9 baked, `brightness(0.55)` baked (not 0.10). Anchored bottom: grass `(540, 1960)`, height 520, width overscan 1240; weeds `(x_edge, 1960)`, height 760, bleeding off the left or right edge. Used in s08 (weeds only, small), s18, s19, s20, s21.
* **People silhouettes only move on their own** — `fg_cleric_row.png`, `fg_crowd_backs.png`: baked `brightness(0.10)` + σ 5, `d = 1.30`, near-black, **never** overlapping a face or chest of a lit hero (place at the bottom 22 % or the extreme edge, y ≥ 1480, or occluding only background). Their own velocity (px/f) is stated per shot. `fg_torch_arms.png` same rule (s22).
* No `ctx.filter` for any of it.

### 2.3 Six real fog plates (`assets/fx/`)

Blend: `screen` on a pre-multiplied copy (plate × tint, built at `ready`); tint cold `#8aa6c8` / warm `#d9b98c`. Drift is in **screen px/f**, global-time continuous.

| plate | role | default drift (px/f) | typical α |
|---|---|---|---|
| `fog_billow.jpg` | dense reveal / collapse; boundary cover | (−0.9, −0.5) | 0.0→0.55→0.0 |
| `fog_veil.jpg` | broad upper layer (opening) + river mist wipe | (−0.45, −0.15) | 0.15–0.40 |
| `fog_ground.jpg` | low rolling floor fog, bottom 40 % | (−0.6, 0) | 0.18–0.35 |
| `fog_horizon.jpg` | clean river band, y ≈ 1100 | (−0.3, 0) | 0.20–0.35 |
| `fog_wisps.jpg` | curling smoke around props | (+0.2, −0.9) | 0.12–0.30 |
| `fog_soft.jpg` | ambient haze glue (all shots) | (−0.12, −0.05) | 0.06–0.12 |

**Fog envelope map** (α keys `[frame:alpha]` linear; **ground** drawn twice: a back copy at `d 0.95` behind rigs and a front copy at `d 1.12`, α×0.6, in front of feet):

| shots (frames) | billow | veil | ground | horizon | wisps | soft |
|---|---|---|---|---|---|---|
| s01 (0–26) | `0:0.95 → 24:0` (b00 reveal) | `0:0.55 → 26:0.30` | `10:0.20` | — | — | 0.10 |
| s02–s03 (26–99) | — | `26:0.30 → 99:0.18` | 0.28 | — | — | 0.10 |
| s04–s06 (99–250) | `93:0 → 103:0.55 → 120:0.12`  (b03) | 0.12 | — | — | — | 0.08 |
| s07 (250–286) | — | — | 0.22 | — | `250:0.30 → 286:0.15` | 0.10 |
| s08 (286–326) | — | — | 0.30 | — | 0.28 (crypt smoke) | 0.10 |
| s09 (326–443) | `437:0 → 443:0.55 → 458:0.10` (b09 portal) | 0.10 | 0.28 | — | — | 0.10 |
| s10–s11 (443–554) | — | 0.14 | 0.24 | — | — | 0.10 |
| s12–s15 (554–898) | `551:0→0.25→ 565:0` (b11) | — | — | — | — | 0.08 |
| s15→s16 swap (880–915) | `885:0 → 898:0.50 → 915:0.10` (b15) | `898:0.45` | — | — | — | 0.08 |
| s16–s17 (898–1005) | — | — | — | — | **0.30** (incense wisps around hand) | 0.08 |
| s18 (1005–1051) | — | — | 0.32 | — | — | 0.10 |
| s19 (1051–1107) | — | `1051:0.20 → 1107:0.40` (river mist) | — | **0.30** | — | 0.10 |
| s20 (1107–1192) | — | 0.40 (mist wipe) | 0.20 | 0.34 | — | 0.10 |
| s21 (1192–1305) | `1245:0 → 1262:0.60 → 1300:0.35` (collapse dust) | — | 0.18 | 0.20 | 0.22 | 0.10 |
| s22 (1305–1356) | — | — | — | — | 0.30 (cold smoke) | 0.08 |
| s23 (1356–1468) | — | — | 0.20 | — | — | 0.10 |
| s24 (1468–1582) | `1462:0 → 1478:0.45 → 1500:0.10` (b23) | 0.12 | 0.20 | — | — | 0.10 |
| s25 (1582–1657) | — | — | — | — | 0.18 | 0.08 |
| s26 (1657–1788) | `1649:0 → 1657:0.35 → 1680:0` (b25) | — | — | — | 0.20 | 0.10 |

---

## 3. Continuous Boundary Map (b00–b25)

### 3.1 The one law

Notation: `b_k` is the boundary into shot `s(k+1)` (so `b03` = s03→s04); `c` = first frame of the incoming shot; `v_c = [vx, vy, d(ln s) %/f, ω °/f]` is the **image-space velocity at the cut** (+x = content moves right, +ω = clockwise).

* **Exit (last `pre` frames):** `p(f) = v_c · (f−(c−pre))² / (2·pre)` for each channel → starts at 0 velocity, reaches exactly `v_c` at the cut. No snap.
* **Enter (first `N` frames):** `p(f) = A · (1 − f/N)²`, with `A = −v_c · N / 2` → at `f=0` the velocity is **exactly `v_c`** (same sign, same magnitude), then decays monotonically to 0 at `f=N`. **Never reverses.** (v1's "unwind CW after CCW exit" reversed the angular velocity at the cut → replaced.)
* **Blur σ at the cut is identical on both sides:** `σ_c = min(28, 1.1 · |v_px|)` full-res equivalent → smeared with `smearM` along `v_c`; it decays with the entry law. The positional jump at the cut is hidden **inside** the peak smear (standard whip principle).
* **Cross-dissolve** 2 f centred on `c` (alpha 0.5/0.5 on frames `c−1 … c`) removes any pop; both sides share the same global fog/mote/vignette/halftone because those are global.
* **Direction rule:** every rotational cut is **CCW (ω < 0)**; every vertical whip moves content **up**; every horizontal slide moves content **left** unless subject motion dictates (b02, b19 noted). No cut ever flips the sign on its own channel.
* **Luma:** `Y_out(c−1) = Y_in(c) ± 0.02`. Dips (darkzoom, crowd silhouette) are the same multiplier on both sides.

### 3.2 Table

| b | from → to | cut f | device (v2) | `v_c` [px/f, px/f, %/f, °/f] | pre / N | peak σ | bridge element carried across | luma note |
|---|---|---|---|---|---|---|---|---|
| **b00** | black → s01 | 0 | fog reveal | none (scene starts at rest) | — / 24 | 0 | `fog_billow` α0.95→0 up-drift; `fog_veil` stays; vignette+halftone already live | L ramps 0→0.15 over f0–8 (no flash) |
| b01 | s01 → s02 | 26 | internal push-through (same plate) | [0, 0, +0.60, 0] | 4 / 12 | 6 | `fog_ground` continuous; rig fades in at 6 f | ≈ 0.14 both |
| b02 | s02 → s03 | 64 | internal pan toward the judges | [+14, 0, 0, 0] (content right) | 4 / 10 | 4 | `fog_veil` continuous | 0.14 → 0.15 |
| b03 | s03 → s04 | 99 | push-blur into BG1 | [0, 0, +1.40, 0] | 6 / 8 | 10 (radial) | `fog_billow` 0→0.55 at cut→0.12 (covers plate→BG1 swap) | both 0.12 (s03 dims to 0.12 over the last 8 f) |
| b04 | s04 → s05 | 178 | blur-pull-back (same BG1) | [0, 0, −1.20, −2.0] | 8 / 10 | 8 | BG1 unchanged; "897" lockup exits during pre; portrait frame pulls back from camera | 0.11 constant |
| b05 | s05 → s06 | 222 | internal slide | [−20, 0, 0, 0] | 3 / 8 | 6 (dir) | BG1 unchanged; frame slides out left, odometer reel enters from right at the same px/f | 0.11 |
| b06 | s06 → s07 | 250 | **rot-whip** BG1 → basilica plate | [−30, 0, +0.5, **−6.0**] | 6 / 6 | 22 | `fog_wisps` sweeps the frame α0.50 at the cut; motes carried | s06 0.11 → s07 0.13 over ±6 f (bridge) |
| b07 | s07 → s08 | 286 | **dark-zoom** | [0, 0, +1.80, 0] | 5 / 5 | 10 (radial) | both sides multiplied by 0.55 at the cut; `fog_ground` continuous | factor 0.55 each side |
| b08 | s08 → s09 | 326 | **vertical whip** (up) | [0, **−68**, 0, 0] | 5 / 6 | 26 (dir Y) | the gravediggers' coffin rising bar/lift continues as a dark vertical streak; `fog_ground` | 0.13 → 0.15 |
| b09 | s09 → s10 | 443 | **portal** (feathered circle, no rect) | [0, 0, +2.00, 0] | 6 / 7 | 14 (radial) | `fog_billow` 0→0.55→0.10 (hides the plate swap) | both 0.14 |
| b10 | s10 → s11 | 496 | internal push to the deacon | [−16, 0, +0.50, 0] | 4 / 10 | 4 | `fog_ground`, `fog_veil` unbroken; clerics FG row keeps its own motion | 0.15 |
| b11 | s11 → s12 | 554 | **rot-whip** plate → BG2 | [−34, 0, 0, **−6.0**] | 8 / 8 | 26 | `fog_billow` α0→0.25→0 (small); torch glow dies in pre | s11 0.15 → s12 0.10 over ±6 f |
| b12 | s12 → s13 | 621 | internal card slide (up) | [0, −22, 0, 0] | 3 / 9 | 5 | BG2 unchanged; charges manuscript slides up, map card rises from below at the same px/f | 0.10 |
| b13 | s13 → s14 | 711 | internal slide | [+24, 0, 0, 0] (content right; map exits to the right as the law book arrives from the left) | 3 / 9 | 5 | BG2 | 0.10 |
| b14 | s14 → s15 | 786 | internal punch-in | [0, 0, +1.00, 0] | 3 / 6 | 6 | BG2; stamp slams (hard snap on the title, not the frame) | 0.10 |
| b15 | s15 → s16 | 898 | **blur-pull** BG2 → BG1 | [0, 0, −1.10, **−1.5**] | 8 / 10 | 8 | `fog_billow` α0.50 + `fog_veil` α0.45 at the cut (hides the BG swap); candle light carries | both 0.10 |
| b16 | s16 → s17 | 971 | internal: settle & drop | [0, 0, 0, 0] (camera static) | 0 / 8 | 0 | cold grade crossfade 8 f; the **fingers rig keeps its pose across the cut**; `fog_wisps` continuous | 0.10 → 0.08 (no flash) |
| b17 | s17 → s18 | 1005 | **rot-whip** BG1 → plate | [−28, 0, 0, **−6.0**] | 8 / 8 | 24 | falling fingers continue down-left through the whip as `fx_rubble` specks; `fog_ground` rises | 0.08 → 0.13 over ±6 f |
| b18 | s18 → s19 | 1051 | internal tilt-down | [0, **−30**, 0, 0] | 4 / 10 | 8 (dir Y) | grave soil → river: `fog_veil` ramps 0.20; body falls with the same −y | 0.13 |
| b19 | s19 → s20 | 1107 | internal pan right (same plate) | [**−18**, 0, 0, 0] | 3 / 12 | 5 | `fog_horizon` + `fog_veil` pass seamlessly; mist wipe over the plate | 0.14 |
| b20 | s20 → s21 | 1192 | **dark-zoom** | [0, 0, +1.60, 0] | 6 / 6 | 12 (radial) | factor 0.55 both sides; `fog_horizon` continuous | factor 0.55 |
| b21 | s21 → s22 | 1305 | **smoke wipe** → BG1 cold | [+40, −10, 0, 0] | 10 / 10 | 14 | dust/`fx_smoke_black` rolls right, the same vector as `fog_wisps`; cold grade crossfade 10 f | smoke carries luma 0.09 on both sides |
| b22 | s22 → s23 | 1356 | **crowd wipe** | [**−60**, 0, 0, 0] | 7 / 7 | 16 (dir X) | `fg_crowd_backs` silhouette (0.10) covers the whole frame at the cut: black-on-black cut, then it clears left | both 0.04 at the cut frame |
| b23 | s23 → s24 | 1468 | **rot-whip** | [−36, 0, 0, **−7.5**] | 8 / 14 | 28 | `fog_billow` 0→0.45 at the cut→0.10 (26 f tail replaces v1's `enterF 40`); iron bars dissolve with it | 0.10 → 0.18 over ±8 f |
| b24 | s24 → s25 | 1582 | **light-match** → BG2 | [0, 0, +0.30, 0] | 8 / 8 | 0 | the stained-window shaft (x 720, y 520, angle −28°) is the same sprite on both sides; scene A's local bloom shrinks as scene B's grows; global mean Y constant | Y_out = Y_in = 0.20 (±0.02) |
| b25 | s25 → s26 | 1657 | **box-collapse** → BG1 | [0, 0, −2.80, 0] | 9 / 8 | 12 (radial) | the "banned trials of the dead" box (#52–54) collapses to its centre `(540, 960)`; s26 enters at larger scale shrinking in the same direction; `fog_billow` 0.35→0 | both 0.10 |

The `TRANS` table in `params.js` is replaced by this table (`WA.P.BND = {b00..b25}` with `{cut, dev, v:[…], pre, N, sigma, fog}`), and `compose.js` implements the single exit/enter law once.

---

## 4. Master Shot-by-Shot & Caption-by-Caption Design

### 4.1 Shot table (26 shots)

Legend: **BG** plate or BG1/BG2 + baked σ; **MG** hero/rig/prop + light + contact shadow; **FG** static grass/weeds or dark moving silhouette + fog; **Y** mean luma target; **Cam** keys `[f, scale, x, y, rot°]` offsets from `REWORK_PLAN §D` v1 keys are kept unless overridden here (apply the §3 boundary law at each end).

| # | shot (frames) | BG | MG | FG | Y | Rig pose / special | Cam |
|---|---|---|---|---|---|---|---|
| 01 | `s01_hall` (0–26) | `plate_basilica_A` σ3, warm-night | `cut_formosus_enthroned` at (540,1070), h 520 (distant, near-black) | `fg_cleric_row` silhouettes, bottom, x drift +6 px/f; fog veil+billow reveal; god-ray from top-left (lightWash r 900, α 0.18) | 0.14 | none | `[0,1.00,0,0,0]→[26,1.05,0,−10,−0.3]` push |
| 02 | `s02_corpse` (26–64) | `plate_basilica_A` right-third crop σ3 | **formosus rig** `{x:760,y:1960,h:1560}`, throne+body, warm rim | `fg_cleric_row` bottom-left 6 px/f, ground fog front | 0.15 | head 0°→+1.0° slump (eerie, 12 fps); body bob ±2 px at 0.4 Hz | `[26,1.05,−40,0,0]→[64,1.12,−90,−20,−0.6]` |
| 03 | `s03_judges` (64–99) | `plate_basilica_A` left-third crop σ3 | `cut_clerics_row` seated judges `(430,1700)` h 940, lit from right | `fg_cleric_row` right edge, x drift −5 px/f | 0.15 | n/a (static judges; subtle 12 fps bob ±3 px) | `[64,1.10,+60,0,0]→[99,1.20,+120,−20,0.4]` push into b03 |
| 04 | `s04_year` (99–178) | **BG1** | 897 lockup is the hero; faint wax seal `prop_wax_seal` upper-right (860,480) h 200 α0.35 | `fog_billow` fading, motes; `fog_soft` | 0.12 | none | `[99,1.18,0,0,0]→[178,1.00,0,0,0]` settle |
| 05 | `s05_portrait` (178–222) | **BG1** | `prop_portrait_frame` `(560,900)` h 1020 (y 390–1410), light from upper-left (lightWash α0.22) + **glintSprite sweep** on the frame (alpha-masked), contact shadow below | none (BG1 clean), motes | 0.12 | glint k 0→1 over f188–205, `ang −28`, `band 110`, alpha 0.55 | pull-back `[178,1.08,0,0,−1.2]→[222,1.00,0,0,0]` |
| 06 | `s06_odometer` (222–250) | **BG1** | odometer: 5-reel brass counter `(540,900)`, w 820; reels roll to 891/896/897, 12 fps ticks; spec light on reel brass via `glintSprite` (mask = reel alpha) | none; motes | 0.12 | reel rolls 3-frame steps | `[222,1.00,0,0,0]→[250,1.04,0,0,0]` |
| 07 | `s07_stephen` (250–286) | `plate_basilica_A` left crop, cold-warm split | **stephen rig** `{x:640,y:1960,h:1700}`; lit from camera-left, cool rim | `fg_cleric_row` bottom 5 px/f; `fog_wisps` | 0.13 | arm jab ±8° on f251 ('Stephen'), f270 ('the Sixth'), f286 (end); head tilt +2.4°±0.6 (stern) | `[250,1.12,0,0,0]→[286,1.00,0,0,0]` |
| 08 | `s08_exhume` (286–326) | `plate_crypt_tomb` σ3 | **gravediggers rig** `{x:600,y:1990,h:1540}`; lantern warm pool on the floor | `fg_weeds_edge` left bottom (static, d 1.12, h 560); `fx_rubble` falling chips; ground fog | 0.13 | shovel ±7° (1.2 Hz), crowbar ±6° (1.6 Hz, opposite phase), body bob ±4 px | `[286,1.06,0,0,0]→[326,1.14,0,−30,0]` |
| 09 | `s09_enthroned` (326–443) | `plate_basilica_A` nave centre σ3 | **formosus rig** `{x:540,y:2040,h:1700}`, robed throne, spot light from above (lightWash α0.20), warm rim | `fg_cleric_row` bottom (kneeling silhouettes) x drift −4 px/f; ground fog back+front | 0.15 | slump 1.0→1.9° over the shot | long dolly `[326,1.00,0,+40,0]→[443,1.22,0,−40,0.4]` |
| 10 | `s10_trial` (443–496) | `plate_trial_hero` σ3 | formosus rig `{x:820,y:1960,h:1500}` at right in the dock; judges row `(300,1860)` left | `fg_cleric_row` left edge; `fog_ground` | 0.14 | slump 1.9→3.5°; head deliberate | `[443,1.00,−60,0,0]→[496,1.10,−120,0,0.3]` |
| 11 | `s11_deacon` (496–554) | `plate_trial_hero` right-half crop σ3 | **deacon rig** `{x:600,y:1980,h:1760}`; key light from the left | `fg_cleric_row` bottom right 4 px/f | 0.15 | head nod ±4° (0.9 Hz) + dip +4° on f496 and f527; hands tremble ±2.5° (12 fps), clench ±5° at f540 | `[496,1.04,0,0,0]→[554,1.14,−20,−30,0]` |
| 12 | `s12_charges` (554–621) | **BG2** | `prop_charge_manuscript` `(540,1000)` w 760, tilted −2°, bone parchment with ink lines; hard contact shadow | `fog_soft` only; motes | 0.10 | manuscript 2 fps wobble ±0.4° | `[554,1.10,0,0,−0.5]→[621,1.00,0,0,0]` |
| 13 | `s13_porto` (621–711) | **BG2** | `surf_map_rome_porto.jpg` as a **card** `(540,1330)` w 880 h 700 (y 980–1680), deckle edge via `roundRect` + drop shadow; two pins (Rome gold, Porto crimson) with `pinGlint` | none; motes | 0.10 | pin drop 6 f on 'Rome' f621 and 'Porto' f666 | `[621,1.00,0,0,0]→[711,1.06,0,−20,0]` |
| 14 | `s14_law` (711–786) | **BG2** | law book/scroll `prop_loose_parchment` `(540,980)` w 820 with a **redaction bar** layer; wax seal `prop_wax_seal` `(820,1280)` | none; motes | 0.10 | redaction bars are caption-engine bars (see §1.6) | `[711,1.04,0,0,0]→[786,1.08,0,0,0]` |
| 15 | `s15_guilty` (786–898) | **BG2** | `GUILTY.` stamp title slams f800; stamp ring sprite (crimson) beneath; torn paper strip with the caption #24–26 | none; motes | 0.10 | stamp: scale 1.6→1.0 in 5 f easeOutBack, 4 px micro-shake for 3 f | `[786,1.00,0,0,0]→[898,1.05,0,0,0]` |
| 16 | `s16_hand` (898–971) | **BG1** | **hand rig** (§4.4) `{x:700,y:1800,h:1150}`; warm key from upper-left; alpha-masked golden wash + `pinGlint` on ring and 3 fingertips | `fog_wisps` incense; **no red "fingers"** layers; motes | 0.10 | smooth rise-in f898–918 (y +90 → 0, expoOut) + pull-back scale 1.10→1.00; blessing fingers micro-flex ±2° | `[898,1.10,0,+40,0]→[971,1.00,0,0,0]` |
| 17 | `s17_cut` (971–1005) | **BG1** cold | hand rig pose frozen; 3 fingers **severed**: separate `fingers` layer falls with gravity (a `1.4 px/f²`), rot +14°/s, brightness×0.5 and shadows, into the dark `fog_wisps`; crimson cut line (3 px) flashes 4 f only | `fx_rubble` specks; fog dark at bottom | 0.08 | falling with 12-fps hold; the cut-off lockup (§4.2) | static `[971,1.00,0,0,0]` then slow drop `[990,1.04,0,−40,0]` |
| 18 | `s18_grave` (1005–1051) | `plate_common_grave` σ3 | `cut_pallbearers` `(560,1980)` h 1100 carrying; warm lantern light | `fg_grass_bank` static (d 1.20, h 520) bottom; `fg_weeds_edge` static right (d 1.12); ground fog | 0.13 | pallbearers 12 fps walk bob ±5 px | `[1005,1.04,0,0,0]→[1051,1.10,0,−20,0]` |
| 19 | `s19_tiber` (1051–1107) | `plate_tiber_night` downward crop σ3 | `cut_tiber_bundle` bundle in the current `(560,1280)` h 420, sinking: y +70 over the shot, 12 fps sway ±2° | `fg_grass_bank` + `fg_weeds_edge` static; `fog_horizon` band | 0.12 | bundle drops with `drop` ease | `[1051,1.06,0,−60,0]→[1107,1.14,0,−100,0]` |
| 20 | `s20_monk` (1107–1192) | `plate_tiber_night` wide σ3 | **monk rig** `{x:620,y:1960,h:1560}` striding left→right at 0 px (camera follows); lantern light cone locked to lantern tip | `fg_grass_bank` static; `fg_weeds_edge` static; mist veil + horizon | 0.14 | lantern arm ±6° with stride 1.5 Hz, head ±2° counter-phase, body bob ±5 px | `[1107,1.06,0,0,0]→[1192,1.12,−40,0,0]` |
| 21 | `s21_collapse` (1192–1305) | `plate_lateran_exterior_night` σ3 | façade: build collapse = 2-layer split; `fx_rubble` falling; dust billow | `fg_weeds_edge` static left; crack light flashes via lightWash; `fog_billow` collapse dust | 0.12 | no rig; collapse starts f1253 (= 'collapsed') | `[1192,1.00,0,0,0]→[1253,1.06,0,0,0]→[1305,1.18,0,+30,0]` shake ±4 px for 12 f |
| 22 | `s22_outrage` (1305–1356) | **BG1** cold | torch arms `fg_torch_arms` raised at the sides, flicker light | `fg_crowd_backs` silhouette bottom 28 %, rises scale 1.00→1.06, x 0 px/f; smoke wisps | 0.09 | `OUTRAGE` lockup; torches flicker 12 fps | `[1305,1.00,0,0,0]→[1356,1.06,0,0,0]` |
| 23 | `s23_prison` (1356–1468) | `plate_prison_cell` σ3 | **stephen rig** `{x:600,y:1990,h:1620}` seated slump, arm lowered/stiff | `prop_iron_bars` static FG (d 1.12), `prop_chain_shackle` hanging; cold light shaft | 0.10 | arm rest +14° (hanging), head −2° (bowed), 12 fps micro ±0.5°; no jab | `[1356,1.00,0,0,0]→[1468,1.10,0,−20,0]` |
| 24 | `s24_reburial` (1468–1582) | `plate_peters_nave` σ3 | reburial: `cut_pallbearers` + coffin `(540,1920)` h 1050; stained-window shaft at (720,520) −28° | `fg_cleric_row` bottom 4 px/f; ground fog | 0.18 | pallbearers step 12 fps | `[1468,1.12,0,0,0]→[1582,1.02,0,+30,0]` pull back |
| 25 | `s25_banned` (1582–1657) | **BG2** | decree `prop_loose_parchment` (acts as `dec`) `(540,1020)` w 800 + wax seal; **glintSprite** on the decree (alpha-masked), warm lift | none; motes | 0.20 → 0.10 | glint k 0→1 f1586–1606; seal drop 6 f | `[1582,1.06,0,0,0]→[1657,1.00,0,0,0]` |
| 26 | `s26_end` (1657–1788) | **BG1** | `WICKED AGES` lockup; ornamental rule (gold, 1 px, w 360); a small crypt-door glyph (static SVG baked) | `fog_wisps`; motes; calm | 0.10 | follow CTA | `[1657,1.00,0,0,0]→[1788,1.02,0,0,0]` |

Camera notes: shots with an explicit scale decay over the last `pre` frames use the §3 law on top of these keys (the keys describe the *base* motion; velocities at the ends are taken from the keys, not guessed).

### 4.2 Title lockups (every title, exact)

Typographic modes: `H` = Playfair 900 Italic hero; `B` = Cormorant Garamond Italic 600 bone; `SC` = Cormorant SC, tracking 0.12 em. Anchor `(x,y)` = baseline; `maxW` = longest line allowed. All titles are **crisp sprites**; crimson `#B82E28`, gold `#DDBF73`, bone `#ECE4D4`.

| id | text (line breaks `/`) | shot | frames in→out | `(x, y)` / align / size / font | colour / outline | entrance | notes |
|---|---|---|---|---|---|---|---|
| T1 hook A | `Could you put a` / `DEAD POPE` / `on trial?` | s01–s02 | 4→60 | line1 `(540,810)` center 76 B · line2 `DEAD` right-aligned at x=522 and `POPE` left at x=558, y=1030, 150 H | line2 crimson `#B82E28` + bone outline 1.5 α0.55; line1 bone; line3 `(540,1160)` center 104 H `#F9E8CF` | line1 `rise` (T.could); DEAD / POPE `snap` on their words; line3 `rise` | maxW 900; behind it an `inkPool(540,960,520,360,0.55)` |
| T2 hook B | `they` / `DID.` | s03 | 64→97 | `they` `(540,840)` center 84 B · `DID.` `(540,1060)` center 230 H | `DID.` crimson + bone outline 2, glow `rgba(190,40,30,0.4)` pre-baked | `they` rise at f63; `DID.` snap at f64 (hard) | inkPool as T1 |
| T3 year | `JANUARY` / `897` / `THE CADAVER SYNOD` | s04 | 101→172 | `JANUARY` `(540,810)` center 96 SC, track 0.12 · `897` `(540,1110)` center 330 H italic slant 0.21 · `THE CADAVER SYNOD` `(540,1250)` center 46 SC gold | bone / `#F9E8CF` / gold | JANUARY chars stagger 1 f; `897` snap at f(y−2) per digit stagger 2 f; subtitle rise at f+14 | no glow filter: glow sprite baked once |
| T4 name tag | `FORMOSUS` `POPE, 891–896` | s05 | 188→222 | tag at `(72, 1060)`, 58 SC; sub 30 SC | bone / gold, parchment strip (no clip: rounded rect sprite) | slide-in left 10 f | tag follows frame x drift, clamped x 72–220, y 1040–1110 (as v1) |
| T5 name tag | `STEPHEN VI` `POPE, 896–897` | s07 | 252→286 | `(72, 390)` 58 SC; sub 30 | bone / gold | slide-in 10 f | above head, clear of the arm |
| T6 *(removed)* | — | s05–s06 | — | — | — | — | `DIED` duplicated caption #1 `dead`; dropped |
| T7 exhumed | `EXHUMED` | s08 | 290→326 | `(540,1500)` center 84 H gold | gold | snap | bottom, clear of #5–6 at the top |
| T8 Lateran | `THE LATERAN` | s09 | 405→434 | `(1000,380)` right 74 SC gold | gold | rise | top-right, clear of #7 (top-left) |
| T9 deacon | `A DEACON ANSWERS` | s11 | 496→554 | `(72,350)` left 62 SC bone, `maxW 800`, tag ribbon behind | bone | slide-in | clear of the deacon's face (x>420, y>600) |
| T10 charges | `THE` / `CHARGES` | s12 | 556→621 | `THE` `(540,430)` center 68 SC bone · `CHARGES` `(540,590)` center 112 H crimson | crimson + bone outline | THE rise, CHARGES snap | **this is chunk #16's visual** (box content) |
| T11 *(removed)* | — | s12 | — | — | — | — | the caption #17 *is* the title; no separate tag |
| T12 Porto tag | `BISHOP OF PORTO` | s13 | 666→711 | `(72,330)` left 54 SC bone, rot −3° | bone on charcoal strip | slide-in | |
| T13 no switching | `NO SWITCHING` / `SEES` | s14 | 711→786 | `NO SWITCHING` `(540,860)` center 70 SC bone · `SEES` `(540,1040)` center 112 H crimson | crimson | rise / snap | caption group #21–23 supports below |
| T14 guilty | `GUILTY.` | s15 | 790→898 | `(540,1010)` center 184 H crimson | crimson + bone outline 2; stamp ring | slam: scale 1.6→1.0 5 f, shake 4 px × 3 f | |
| T15 annulled | `ANNULLED` | s15 | 862→898 | `(540,1380)` center 112 H bone + crimson strike 6 px | bone, strike crimson | snap at 'annulled' f891-6 | replaces chunk #26's emphasis word (see #26) |
| T16 cut off | `CUT OFF` | s17 | 975→1005 | `(540,590)` center 168 H crimson | crimson + bone outline 1.5 | snap at f(cut_off 972) | replaces chunk #30 emphasis; no "THREE FINGERS" tag |
| T17 common grave | `COMMON GRAVE` | s18 | 1007→1051 | `(540,420)` center 74 SC bone | bone | rise | |
| T18 Tiber | `THE TIBER` | s19 | 1071→1107 | `(540,420)` center 84 SC gold | gold | rise | |
| T19 tradition | `TRADITION, NOT RECORD` | s20 | 1110→1160 | `(70,320)` left 48 SC bone, parchment strip | bone | slide-in | clear of the lantern cone (x>420, y>700 is the cone) |
| T20 disputed | `DISPUTED` | s21 | 1196→1241 | `(70,320)` left 58 SC bone | bone | slide-in | exits at f1241 as 'collapsed' hits |
| T21 outrage | `OUTRAGE` | s22 | 1322→1356 | `(540,1150)` center 138 H crimson | crimson + bone outline 1.5 | vortex (as #44) | is chunk #44's emphasis word |
| T22 summer | `SUMMER` / `897` | s23 | 1378→1468 | `SUMMER` `(540,430)` center 84 SC bone · `897` `(540,560)` center 112 H gold | gold | rise | |
| T23 deposed / jailed | `DEPOSED` `JAILED` | s23 | 1377 / 1405 | left `x=72`, y 340 and 430, 64 SC bone | bone | slide-in | stack tags |
| T24 Theodore | `THEODORE II` | s24 | 1470→1506 | `(540,380)` center 80 SC gold | gold | rise | |
| T25 banned | `BANNED.` | s25 | 1586→1657 | `(540,980)` center 176 H crimson | crimson + bone outline 2 | slam like T14 | |
| T26 end | `WICKED AGES` | s26 | 1700→1788 | `(540,860)` center 102 SC gold | gold | rise | |
| T27 follow | `Follow` / `for more.` | s26 | 1733→1788 | `Follow` `(540,1150)` center 186 H bone · `for more.` `(540,1290)` center 88 B gold | bone / gold | snap / rise | |

All title entrances are blur-free: `rise`, `snap`, `slam`, `slide` only.

### 4.3 Caption chunks #0–#54 (every one)

Shared defaults: `B 88 bone`, hero emphasis `H 132` (gold `#DDBF73` unless noted crimson), leading 96. `maxW 760` (centre/left blocks), `maxW 560` when beside a hero. `stack:` = sentence group id (G1…G16) with the exit rule from §1.6 (group exit = last end + 8 f). Frames are `a→b`.

**G1 · s05–s06 · "Pope *Formosus* had been *dead* nine *months.*"** — BG1, hero centre; captions sit **below** the frame/odometer.

| # | text | f a→b | mode | `(x,y)` / align / size / font·colour | notes |
|---|---|---|---|---|---|
| 0 | `Pope` + **`Formosus`** | 178→199 | rise + snap(emph) | `Pope` `(540,1450)` center 88 B · `Formosus` `(540,1580)` center 132 H gold | 2-line stack, hero on line 2; maxW 600 |
| 1 | `had been` + **`dead`** | 199→222 | rise + snap | `had been` `(540,1450)` center 88 B · `dead` `(540,1580)` center 132 H crimson | replaces #0 (swap: #0 fades to 0.55 only if there is room — **here swap**, same position) |
| 2 | `nine` + **`months.`** | 222→245 | rise + snap | `nine` `(540,1450)` center 88 B · `months.` `(540,1580)` center 132 H gold | swap again; s06 odometer above, no overlap (odometer y 560–1180) |

**G2 · s07–s08 · "Pope *Stephen* the Sixth ordered him *dug up.*"** — plates; use `inkPool`.

| # | text | f a→b | mode | `(x,y)` / align / size / font·colour | notes |
|---|---|---|---|---|---|
| 3 | `Pope` + **`Stephen`** | 250→270 | rise + snap | `Pope` `(84,1220)` left 88 B · `Stephen` `(84,1330)` left 112 H gold | left column x 84–440 (maxW 400); Stephen rig spans x 360–900 so the column sits over its dark robe edge; `inkPool(250,1260,330,170,0.55)` |
| 4 | `the Sixth` | 270→286 | rise | `(84,1440)` left 72 B | stacked under #3 |
| 5 | `ordered him` | 286→304 | rise | `(540,380)` center 88 B | s08: camera moved; text at the top above the diggers' heads (heads ≥ y 760); `inkPool(540,340,420,130,0.5)`; group G2 restarts here (swap out #3–4 at f286, 6 f) |
| 6 | **`dug up.`** | 304→320 | snap | `(540,520)` center 148 H crimson | below #5; T7 `EXHUMED` is moved to the **bottom** `(540,1500)` center 84 H gold to avoid collision |

**G3 · s09 · "Chroniclers say the *corpse* was robed and enthroned in the *Lateran.*"**

| # | text | f a→b | mode | `(x,y)` / align / size / font·colour | notes |
|---|---|---|---|---|---|
| 7 | `Chroniclers say` | 326→350 | rise | `(84,420)` left 72 B | top-left; `inkPool(300,360,420,160,0.5)` |
| 8 | `the` **`corpse`** `was robed` | 350→384 | rise + snap | `the ` + `corpse` `(84,540)` left 88 B/132 H gold · `was robed` `(84,650)` left 88 B | corpse on the same baseline as `the`; line break after corpse |
| 9 | `and enthroned` | 384→405 | rise | `(84,760)` left 88 B | |
| 10 | `in the` **`Lateran.`** | 405→434 | rise + snap | `in the` `(84,870)` left 88 B · `Lateran.` `(84,1000)` left 132 H gold | T8 `THE LATERAN` moves to the right `(1000,380)` right 74 SC gold with `inkPool(800,350,300,110,0.5)` |

**G4 · s10 · "Then the trial began."** (swap)

| # | text | f a→b | mode | `(x,y)` / align / size | notes |
|---|---|---|---|---|---|
| 11 | `Then the trial` | 443→470 | swap | `(540,1360)` center 100 B | s10: dock at right, judges at left; text across the bottom third, `inkPool(540,1330,520,170,0.55)` |
| 12 | **`began.`** | 470→486 | swap (replaces #11) | `(540,1380)` center 148 H crimson | |

**G5 · s11 · "A *deacon* spoke for the *corpse.*"**

| # | text | f a→b | mode | `(x,y)` / align / size / font·colour | notes |
|---|---|---|---|---|---|
| 13 | `A` **`deacon`** | 496→511 | rise + snap | `A` `(84,1400)` left 88 B · `deacon` `(84,1530)` left 132 H gold | deacon rig spans x 224–976, hands at y≈810, robe below; text sits over the dark robe edge, `inkPool(300,1450,360,200,0.62)`; maxW 440 |
| 14 | `spoke for` | 511→527 | rise | `(1000,1400)` right 88 B | right edge over the robe; `inkPool(780,1370,330,120,0.58)`; #13 drops to α0.55 |
| 15 | `the` **`corpse.`** | 527→548 | rise + snap | one line `(1000,1530)` right: `the ` 88 B + `corpse.` 132 H gold | under #14, same right edge; total width ≈ 560 |

**G6 · s12–s13 · "The *charges:* *perjury,* and ruling *Rome* while still bishop of *Porto.*"** — BG2

| # | text | f a→b | mode | `(x,y)` / align / size / font·colour | notes |
|---|---|---|---|---|---|
| 16 | `The charges:` | 554→593 | box | **= T10** (`THE` / `CHARGES` lockup) | the box variant shows only for the first 14 f as a bone outline that **morphs into the T10 lockup** (box 0→100 % over 8 f then fades, T10 rises) |
| 17 | **`perjury,`** | 593→621 | snap | `(540,1180)` center 148 H crimson | caption is the title (T11 removed); manuscript `(540,1000)` stays above, `inkPool(540,1130,480,170,0.55)` |
| 18 | `and ruling` **`Rome`** | 621→640 | rise + snap | `and ruling` `(84,420)` left 88 B · `Rome` `(84,550)` left 132 H gold | s13 on BG2 with map; text top-left, map top at y 540 → text above y 520 |
| 19 | `while still` | 640→666 | rise | `(84,660)` left 88 B | s13 map card sits at y 980–1680, so the free text zone is y 380–940 |
| 20 | `bishop of` **`Porto.`** | 666→705 | rise + snap | `bishop of` `(84,770)` left 88 B · `Porto.` `(84,900)` left 132 H crimson | last baseline 900 sits above the map card (top 980) |

**G7 · s14 · "Church law *forbade* switching sees."** — redact

| # | text | f a→b | mode | `(x,y)` / align / size / font·colour | notes |
|---|---|---|---|---|---|
| 21 | `Church law` | 711→732 | redact | `(540,1220)` center 88 B | bone bar sweep L→R 6 f, peel 6 f; line above T13 `SEES` (y 1040) |
| 22 | **`forbade`** | 732→746 | redact + strike | `(540,1350)` center 132 H crimson; strike line 4 px crimson over 7 f after the word lands | keyword bar crimson |
| 23 | `switching sees.` | 746→778 | redact | `(540,1480)` center 88 B | |

**G8 · s15 · "His acts and ordinations were *annulled.*"** — redact

| # | text | f a→b | mode | `(x,y)` / align / size / font·colour | notes |
|---|---|---|---|---|---|
| 24 | `His acts` | 818→834 | redact | `(540,1180)` center 88 B | s15; T14 `GUILTY.` at y 1010 is above it (stamp already settled) |
| 25 | `and ordinations` | 834→862 | redact | `(540,1280)` center 88 B | |
| 26 | `were` + **`annulled.`** | 862→891 | redact + strike | `were` `(540,1380)` center 88 B · word = **T15** `ANNULLED` `(540,1520)` center 112 H bone, crimson strike 6 px | T15 is the emphasis word; no duplicate |

**G9 · s16–s17 · "The three blessing *fingers* of his right hand were *cut off.*"**

| # | text | f a→b | mode | `(x,y)` / align / size / font·colour | notes |
|---|---|---|---|---|---|
| 27 | `The three blessing` | 898→928 | box | `(84,330)` left 80 B inside a box (outline 3 px bone, fill rgba(10,8,6,0.78)), box `(64,260,640,110)` | box scales from its centre 8 f; hand raised at x 460–860 → box x 64–704 would overlap the raised fingers at y 650? no: box is at y 260–370, fingertips start y 650 ✓ |
| 28 | **`fingers`** | 928→941 | snap | `(84,600)` left 132 H gold | left of the raised fingers (x 84–564), `inkPool(300,560,380,120,0.45)`; **no cropping, no rect** |
| 29 | `of his` / `right hand` | 941→971 | rise | `of his` `(84,1530)` left 88 B · `right hand` `(84,1630)` left 88 B | hand base at x>420 → bottom-left free; stay under y 1700 |
| 30 | `were` + **`cut off.`** | 971→998 | snap | **= T16** `CUT OFF` `(540,590)` center 168 H crimson · `were` `(540,430)` center 88 B | s17; fingers fall below y 700 |

**G10 · s18–s19 · "Buried in a common *grave,* then thrown into the *Tiber.*"** (swap)

| # | text | f a→b | mode | `(x,y)` / align / size / font·colour | notes |
|---|---|---|---|---|---|
| 31 | `Buried in` | 1005→1022 | swap | `(540,1300)` center 88 B | grass bank at y>1440 → keep y ≤ 1380; `inkPool(540,1280,500,160,0.55)` |
| 32 | `a common` **`grave,`** | 1022→1051 | swap | `a common` `(540,1290)` center 88 B · `grave,` `(540,1420)` center 132 H gold | |
| 33 | `then thrown` | 1051→1071 | swap | `(540,900)` center 88 B | s19; bundle at y 1280–1700 → text above it |
| 34 | `into the` **`Tiber.`** | 1071→1100 | swap | `into the` `(540,900)` center 88 B · `Tiber.` `(540,1030)` center 132 H gold | T18 `THE TIBER` top (y 420) |

**G11 · s20 · "Legend says a *monk* pulled him from the river."**

| # | text | f a→b | mode | `(x,y)` / align / size / font·colour | notes |
|---|---|---|---|---|---|
| 35 | `Legend says` | 1107→1126 | rise | `(1000,1150)` right 88 B | monk rig left-centre; text right-aligned at the right edge; `inkPool(800,1120,380,150,0.5)` |
| 36 | `a` **`monk`** | 1126→1138 | snap | one line `(1000,1260)` right: `a ` 88 B + `monk` 132 H gold | replaces #35 (swap) |
| 37 | `pulled him` | 1138→1156 | rise | `(1000,1380)` right 88 B | |
| 38 | `from the river.` | 1156→1185 | rise | `(1000,1490)` right 88 B | grass bank static below, y>1500 |

**G12 · s21 · "Some accounts say the *Lateran* itself then *collapsed.*"**

| # | text | f a→b | mode | `(x,y)` / align / size / font·colour | notes |
|---|---|---|---|---|---|
| 39 | `Some accounts say` | 1192→1221 | rise | `(84,1180)` left 76 B | T20 `DISPUTED` top-left at y 320 |
| 40 | `the` **`Lateran`** | 1221→1241 | rise + snap | `the` `(84,1290)` left 88 B · `Lateran` `(84,1420)` left 132 H gold | |
| 41 | `itself` | 1241→1253 | rise | `(84,1530)` left 88 B | |
| 42 | `then` **`collapsed.`** | 1253→1281 | snap + 12 f shake ±4 px | `then` `(84,1290)` left 88 B · `collapsed.` `(84,1420)` left 132 H crimson | swap: #39–41 exit at f1253 (6 f); T20 exits f1241 |

**G13 · s22 · "But *Rome* was *outraged.*"** (vortex) — BG1 cold

| # | text | f a→b | mode | `(x,y)` / align / size / font·colour | notes |
|---|---|---|---|---|---|
| 43 | `But` **`Rome`** | 1305→1322 | vortex | `But` `(540,720)` center 88 B · `Rome` `(540,850)` center 132 H gold | top of the stack; torch arms at the sides (x<200, x>880) |
| 44 | `was` + **`outraged.`** | 1322→1350 | vortex | `was` `(540,1000)` center 88 B · word = **T21** `OUTRAGE` `(540,1150)` center 138 H crimson | under #43, reading order top→bottom; crowd silhouettes occupy y>1380; no duplicate |

**G14 · s23 · "*Stephen* was deposed, jailed, and *strangled* that summer."**

| # | text | f a→b | mode | `(x,y)` / align / size / font·colour | notes |
|---|---|---|---|---|---|
| 45 | **`Stephen`** `was` | 1356→1377 | snap + rise | `Stephen` `(540,1260)` center 132 H gold · `was` `(540,1360)` center 88 B | over the lower torso of the rig; `inkPool(540,1320,520,200,0.62)` |
| 46 | `deposed, jailed,` | 1377→1405 | rise | `(540,1360)` center 88 B | T23 tags (`DEPOSED`, `JAILED`) are left tags at y 340/430 (top), so this chunk stays |
| 47 | `and` **`strangled`** | 1405→1435 | snap | `and` `(540,1360)` center 88 B · `strangled` `(540,1490)` center 132 H crimson | swap |
| 48 | `that summer.` | 1435→1461 | rise | `(540,1360)` center 88 B | swap; T22 `SUMMER 897` in the top block |

**G15 · s24 · "*Theodore the Second* reburied *Formosus* in Saint *Peter's.*"**

| # | text | f a→b | mode | `(x,y)` / align / size / font·colour | notes |
|---|---|---|---|---|---|
| 49 | **`Theodore`** `the Second` | 1468→1506 | rise + snap | `Theodore` `(84,1220)` left 132 H gold · `the Second` `(84,1330)` left 88 B | T24 `THEODORE II` exits f1506 |
| 50 | `reburied` **`Formosus`** | 1506→1539 | rise + snap | `reburied` `(84,1440)` left 88 B · `Formosus` `(84,1570)` left 132 H crimson | |
| 51 | `in Saint` **`Peter's.`** | 1539→1576 | rise + snap | `in Saint` `(1000,1220)` right 88 B · `Peter's.` `(1000,1350)` right 132 H gold | right-aligned |

**G16 · s25–s26 · "*John the Ninth* *banned trials* of the *dead.*"**

| # | text | f a→b | mode | `(x,y)` / align / size / font·colour | notes |
|---|---|---|---|---|---|
| 52 | **`John the Ninth`** | 1582→1608 | box | box `(120,330,840,170)`, text `(540,445)` center 100 H gold | T25 `BANNED.` below at y 980 |
| 53 | `banned trials` | 1608→1630 | redact | `(540,1240)` center 88 B, keyword `banned` crimson bar | |
| 54 | `of the` **`dead.`** | 1630→1656 | redact + snap | `of the` `(540,1360)` center 88 B · `dead.` `(540,1490)` center 132 H crimson | box from #52 collapses at f1657 (b25) |

### 4.4 Rig specs (poses = pure functions of `h12(tg)`)

```js
const env = (tg, a, b, k = 1) => Math.min(1, Math.max(0, (tg - a) / (b - a))) * k;           // linear envelope
const pulse = (t, t0, up = 3, dn = 8) => t < t0 ? 0 : t < t0 + up ? E.expoOut((t - t0) / up) : Math.max(0, 1 - (t - t0 - up) / dn);
const sin12 = (t, hz, ph = 0) => Math.sin(2 * Math.PI * (t / 30) * hz + ph);                  // t already 12-fps held
```
| rig | shots | pivots from `rig_meta` | pose(t) (degrees / px) |
|---|---|---|---|
| **deacon** | s11 | head `[0.71,0.155]`, hands `[0.56,0.335]` | `body.dy = 3·sin12(t,0.6)` · `head.rot = 4·sin12(t,0.9) + 4·(pulse(t,496)+pulse(t,527))` · `head.dx = 3·sin12(t,0.45)` (turn) · `hands.rot = 2.5·noise12(t) + 5·pulse(t,540,6,18)` (clench) |
| **stephen** | s07, s23 | head `[0.52,0.215]`, arm `[0.355,0.325]` | **s07:** `head.rot = 2.4 + 0.6·noise12` (stern tilt) · `arm.rot = −8·(pulse(t,251)+pulse(t,270)+pulse(t,286))` (jab; arm raised pointing). **s23:** `arm.rot = +14 + 0.5·noise12` (lowered, stiff) · `head.rot = −2 + 0.5·noise12` (bowed) · `body.dy = 1.5·sin12(t,0.25)` |
| **formosus** | s02, s09, s10 | head `[0.555,0.225]` | `head.rot = lerp3(t, [26,0],[64,1.0],[326,1.0],[443,1.9],[496,3.5])` eased cubic between keys; `body.dy = 2·sin12(t,0.4)` |
| **gravediggers** | s08 | shovel `[0.31,0.18]`, crowbar `[0.62,0.34]` | `shovel.rot = 7·sin12(t,1.2)` · `crowbar.rot = 6·sin12(t,1.6,π)` · `body.dy = 4·sin12(t,0.8)` |
| **monk** | s20 | lantern & head from `rig_meta` | `lantern.rot = 6·sin12(t,1.5)` · `head.rot = −2·sin12(t,1.5)` · `body.dy = 5·|sin12(t,0.75)|` · **light cone locked:** `tip = pivot + R(lantern.rot)·tipOffset` (tipOffset = lantern layer bbox centre-bottom from `rig_meta`); draw `lightWash(tip.x, tip.y, 620, 'rgba(255,214,150,0.55)', 1)` + cone sprite aimed along `lantern.rot` |
| **hand** | s16, s17 | **new** `hand_base`, `hand_fingers` | built at `ready` from `cut_hand_blessing.png` using the `FINGERS_UV` polygon and `CUT_LINE_UV` already in `w4_verdict.js`: `hand_fingers` = image ∩ polygon dilated 2 px with a 3 px alpha feather; `hand_base` = image minus the polygon *above the cut line* (the three fingers); pivot = bottom of the polygon (knuckle line). **s16:** `fingers.rot = 2·sin12(t,2.2)` micro-flex, rise-in `body.dy = 90·(1−E.expoOut(env(tg,898,918)))`, pull-back `scale 1.10→1.00` over the shot; **s17:** `fingers` separated: position `y += 0.5·1.4·(f−f_c)²`, `rot += 14°/s·(f−f_c)/30`, brightness×0.5 progressive (prebaked darken sprite crossfade, not a filter), `fx_rubble` specks; `hand_base` holds the s16 final pose (no pop); cut line crimson 3 px, 4 f flash only. **Neon must verify** the slice (no gap between fingers and palm at rest, no jagged edges) before the Opus build merges. |

Contact shadows: pre-baked `ellipse` sprite (rgba(8,6,5,0.65), σ 28 baked) under each rig at foot position; scaled by the rig bbox width.

### 4.5 Lighting rules per shot (no cropped leaks)

* **Every** warm wash is `lightWash` (radial, r ≥ 600, falls to 0 before r).
* **Every** specular sweep is `glintSprite` (alpha-masked) — shots: s05 (frame), s06 (reels), s16 (ring, fingertips via `pinGlint`), s24 (coffin brass), s25 (decree).
* Shafts (s24, s25 b24 bridge): a **rotated tall radial gradient** (rotate −28°, scale 0.35×2.2, centre (720,520)), alpha 0.28 `lighter`. No `clip`.

---

## 5. Build order & QA gates

**Build order for Opus (each step independently verifiable with `motlab stills`):**
1. Master page + EVENTS + `?shot=` + `ready` preload (no visual change yet).
2. Halftone tile + Q-buffer post + smearM, delete `accumulate`; gate: `?perf=1` ≤ 12 ms worst frame at s06→s07 and s21.
3. Sprite caption engine (zero `ctx.filter`), the 16 groups and 27 titles in §4.2–4.3.
4. `glintSprite`, `lightWash`, `drawRig`; replace the 5 `K.glint` call sites (`w2_record:55`, `w4_verdict:77`, `w6_fall:204` + the two `common.js` internals).
5. BG1/BG2 swap on the shots in §2.1; retire plaster/paper/charcoal surfaces in full-frame role.
6. Fog stack + envelopes (§2.3), motes, vignette, grade.
7. Boundary law (§3.1) and `WA.P.BND` (§3.2).
8. Rigs (deacon, stephen, formosus, gravediggers, monk), then the **hand slice** (Neon to inspect), then s16/s17.
9. Static FG vegetation + silhouette rules (§2.2).

**Neon QA (eyes) — checklist after each step:**
* No horizontal/vertical straight light edges anywhere (s05, s16, s25 frames at the sweep peak).
* No caption sitting on a face or hands; no caption less than 36 px from any edge.
* Fog moves in one direction per shot and carries across boundaries (check frames c−2, c, c+2 at each of b00–b25).
* Brightness of c−1 vs c within ±2 % (screenshot histogram).
* The two BGs: no frame of either shot shows bright plaster, grey paper or white board.
* Rig joints: no gaps at rotation extremes; head/mitre pivot looks natural at ±4°.
* Hand: the 3 fingers do not overlap the cuff in red; the fall is clean; no "THREE FIN" crop anywhere.
* Grass/weeds do not move except by camera parallax; people silhouettes are near-black and never over a face/chest.

**Perf gate:** worst frame ≤ 12 ms (scale 1) and no `ctx.filter` call in `captions()` / `lockup()` / per-glyph code (grep gate).

**Handoff:** update `handoff.md` after each of the nine steps.

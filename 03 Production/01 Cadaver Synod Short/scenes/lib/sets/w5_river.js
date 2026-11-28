// W5 (tg 1005–1356):
//   - NIGHT (s18_grave, s19_tiber, s20_monk with articulated 12-fps monk rig + lantern light locked to tip + STATIC FG grass/weeds)
//   - HALL3 (s21_collapse on plate_lateran_exterior_night with basilica tower collapse + rubble + static FG weeds)
//   - PAPER (s22_outrage on BG1 cold — crumpled paper retired! Near-black crowd & torch arms below y 1380)
(function () {
'use strict';
const { W, H, FPS, E, DEG, TAU, clamp, mix, span, smooth, hash, flicker, h12, sin12, cut, IMG: A, canvas } = WA, K = WA.K;

// ------------------------------------------------------------------ GRAVE: s18_grave (1005–1051) -> whips down via real b18 vwhip into TIBER!
WA.set('GRAVE', {
  shots: ['s18_grave'],
  assets: {
    grave: 'flow_raw/plate_common_grave.jpg',
    bearers: 'cutouts/cut_pallbearers.png',
    grass: 'cutouts/fg_grass_bank.png',
    weeds: 'cutouts/fg_weeds_edge.png',
  },
  bounds: K.PLATE,
  track: () => [
    [1005, 1.04, 0,   0, 0],
    [1051, 1.10, 0, -24, 0, 'linear'],
  ],
  prepare() {
    K.plateBlur('grave', 3, 0.5);
    K.staticVeg('grass', 9, 0.55);
    K.staticVeg('weeds', 9, 0.55);
  },
  draw(g, tg, cam) {
    const grass = K.staticVeg('grass', 9, 0.55);
    const weeds = K.staticVeg('weeds', 9, 0.55);
    WA.plane(g, cam, 1, g => {
      K.plate(g, K.plateBlur('grave', 3, 0.5) || A.grave, K.PLATE);
      const [lx, ly] = K.pp(0.74, 0.44);
      K.lightWash(g, lx, ly, 660, 'warm', 0.34 * flicker(tg / FPS, 23, 0.08));
    });
    WA.plane(g, cam, 0.95, g => K.fogGroundBack(g, tg, 0.72, false));
    WA.plane(g, cam, 1.08, g => {
      const bob = 5 * Math.abs(sin12(h12(tg), 1.4));
      K.contactShadow(g, 560, 1890, 740, 0.68);
      if (A.bearers) cut(g, A.bearers, 560, 1910 - bob, 1020, { shadow: false });
    });
    if (weeds) WA.plane(g, cam, 1.12, g => cut(g, weeds, 1060, 1960, 760, { ax: 0.75, ay: 1, flip: true, shadow: false, alpha: 0.92 }));
    if (grass) WA.plane(g, cam, 1.20, g => cut(g, grass, 540, 1960, 520, { shadow: false, alpha: 0.94 }));
  },
});

// ------------------------------------------------------------------ TIBER: s19_tiber (1051–1107) -> sweeps via real b19 misty pan into MONK!
WA.set('TIBER', {
  shots: ['s19_tiber'],
  assets: {
    tiber: 'flow_raw/plate_tiber_night.jpg',
    bundle: 'cutouts/cut_tiber_bundle.png',
    grass: 'cutouts/fg_grass_bank.png',
    weeds: 'cutouts/fg_weeds_edge.png',
  },
  bounds: K.PLATE,
  track: () => [
    [1051, 1.06, 0, -45, 0],
    [1107, 1.14, 0, -90, 0, 'linear'],
  ],
  prepare(IMG) {
    K.plateBlur('tiber', 3, 0.5);
    K.staticVeg('grass', 9, 0.55);
    K.staticVeg('weeds', 9, 0.55);
    if (IMG.tiber) {
      const im = IMG.tiber, w = im.width, h = im.height, c = canvas(w, h), g = c.getContext('2d');
      g.drawImage(im, 0, 0);
      const bx = 0.27 * w, by = 0.765 * h, bw = 0.38 * w, bh = 0.14 * h, p = canvas(bw, bh), pg = p.getContext('2d');
      pg.drawImage(im, 0.62 * w, by, bw, bh, 0, 0, bw, bh);
      pg.globalCompositeOperation = 'destination-in';
      pg.translate(bw / 2, bh / 2); pg.scale(1, bh / bw);
      const gr = pg.createRadialGradient(0, 0, bw * 0.2, 0, 0, bw / 2);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.75, 'rgba(0,0,0,0.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      pg.fillStyle = gr; pg.fillRect(-bw, -bw, bw * 2, bw * 2);
      g.drawImage(p, bx, by); g.drawImage(p, bx, by);
      const sc = 0.5, pad = 8, cw = Math.round((w + pad * 2) * sc), ch = Math.round((h + pad * 2) * sc);
      const cb = canvas(cw, ch), bg = cb.getContext('2d');
      bg.filter = 'blur(1.5px)'; bg.drawImage(c, pad * sc, pad * sc, w * sc, h * sc); bg.filter = 'none';
      cb.pad = pad; cb.src = im;
      this._cleanTiber = cb;
    }
  },
  draw(g, tg, cam, S) {
    const s19 = S.f('s19'), s20 = S.f('s20');
    const grass = K.staticVeg('grass', 9, 0.55);
    const weeds = K.staticVeg('weeds', 9, 0.55);
    const kSink = E.inQuad(span(tg, s19, s20));
    const bx = 560, by = 1280 + kSink * 75;
    WA.plane(g, cam, 1, g => {
      K.plate(g, this._cleanTiber || K.plateBlur('tiber', 3, 0.5) || A.tiber, K.PLATE);
      K.lightWash(g, 540, 620, 760, 'cool', 0.22);
      g.save(); g.globalCompositeOperation = 'screen';
      const q = Math.floor(h12(tg) * 0.4);
      for (let i = 0; i < 20; i++) {
        const wy = 1140 + hash(i) * 440, wx = 540 + (hash(i * 3) - 0.5) * 620 + Math.sin(q * 0.35 + i) * 8;
        const ww = 34 + hash(i * 5) * 90, wa = 0.08 + 0.12 * hash(i * 7 + q);
        g.fillStyle = `rgba(210,220,232,${wa})`; g.fillRect(wx - ww / 2, wy, ww, 3);
      }
      g.restore();

      const t = Math.max(0, (tg - s19) / FPS);
      g.save(); g.globalCompositeOperation = 'screen';
      for (let i = 0; i < 3; i++) {
        const tt = (t + i * 0.45) % 1.35;
        const r = 85 + tt * 260, a = Math.max(0, 0.28 * (1 - tt / 1.35));
        g.save(); g.translate(bx, by + 26); g.scale(1, 0.22);
        const rg = g.createRadialGradient(0, 0, Math.max(1, r - 24), 0, 0, r + 24);
        rg.addColorStop(0, 'rgba(195,212,226,0)'); rg.addColorStop(0.5, `rgba(216,226,236,${a})`); rg.addColorStop(1, 'rgba(195,212,226,0)');
        g.fillStyle = rg; g.beginPath(); g.arc(0, 0, r + 24, 0, TAU); g.fill(); g.restore();
      }
      g.restore();
    });

    WA.plane(g, cam, 1.05, g => {
      if (A.bundle) {
        const sway = 2 * sin12(h12(tg), 0.9);
        cut(g, A.bundle, bx, by, 390, { ay: 0.5, rot: sway, shadow: false, alpha: 0.94 });
      }
    });
    if (weeds) WA.plane(g, cam, 1.12, g => cut(g, weeds, -30, 1960, 760, { ax: 0.2, ay: 1, shadow: false, alpha: 0.90 }));
    if (grass) WA.plane(g, cam, 1.20, g => cut(g, grass, 540, 1960, 520, { shadow: false, alpha: 0.92 }));
  },
});

// ------------------------------------------------------------------ MONK: s20_monk (1107–1192)
WA.set('MONK', {
  shots: ['s20_monk'],
  assets: Object.assign({
    tiber: 'flow_raw/plate_tiber_night.jpg',
    grass: 'cutouts/fg_grass_bank.png',
    weeds: 'cutouts/fg_weeds_edge.png',
    mud: 'cutouts/fg_bank_mud.png',
  }, K.RIG_ASSETS.monk),
  bounds: K.PLATE,
  track: () => [
    [1107, 1.06,  10, 0, 0],
    [1192, 1.12, -40, 0, 0, 'linear'],
  ],
  prepare() {
    K.plateBlur('tiber', 3, 0.5);
    K.staticVeg('grass', 9, 0.55);
    K.staticVeg('weeds', 9, 0.55);
    K.rimLight('rigMonkBody', true);
  },
  draw(g, tg, cam) {
    const grass = K.staticVeg('grass', 9, 0.55);
    const weeds = K.staticVeg('weeds', 9, 0.55);
    WA.plane(g, cam, 0.92, g => {
      K.plate(g, K.plateBlur('tiber', 3, 0.5) || A.tiber, K.PLATE);
      K.fill(g, '#070a0e', 0.26);
    });
    WA.plane(g, cam, 1.04, g => {
      if (A.mud) {
        cut(g, A.mud, 540, 2120, 700, { shadow: false });
        cut(g, A.mud, 100, 2160, 640, { shadow: false, flip: true });
        cut(g, A.mud, 980, 2160, 640, { shadow: false });
      }
      g.fillStyle = '#090806'; g.fillRect(-600, 1880, 2400, 800);
    });
    WA.plane(g, cam, 0.98, g => K.fogGroundBack(g, tg, 0.65, false));
    WA.plane(g, cam, 1.08, g => {
      K.drawRig(g, 'monk', { x: 540, y: 1940, h: 1520, rim: 'warm' }, t => ({
        body:    { dy: -5 * Math.abs(sin12(t, 0.75)) },
        head:    { rot: -2 * sin12(t, 1.5) },
        lantern: { rot:  6 * sin12(t, 1.5) },
      }), tg, {
        after(P, t, info) {
          const tip = info.tips && info.tips.lantern;
          if (!tip) return;
          const fl = flicker(tg / FPS, 24, 0.08);
          K.lightWash(g, tip.x, tip.y, 620, 'warm', 0.52 * fl);
          K.lightShaft(g, tip.x, tip.y + 80, (tip.rot || 0) * 1.4, 210, 420, 0.24 * fl, 'warm');
          K.pinGlint(g, tip.x, tip.y, 68, 0.58 * fl, true);
        },
      });
    });
    if (weeds) WA.plane(g, cam, 1.12, g => cut(g, weeds, -40, 1960, 740, { ax: 0.2, ay: 1, shadow: false, alpha: 0.88 }));
    if (grass) WA.plane(g, cam, 1.20, g => cut(g, grass, 540, 1960, 520, { shadow: false, alpha: 0.92 }));
  },
});

// Exact architectural collapse slices of cut_lateran_basilica.png (1089x1304) over clean plate_lateran_sky_night.jpg!
const BAS_W = 1089, BAS_H = 1304;
const BAS_PIECES = [
  // Drawn back-to-front so toppling bell tower & splitting pediment sink naturally BEHIND the front portico!
  { k: 'basTwrMid', x: 775, y: 378, w: 259, h: 411, px: 915, py: 745, delay: 4,  dx: 55,  dy: 210, rot:  16 },
  { k: 'basTwrTop', x: 774, y:  12, w: 243, h: 384, px: 945, py: 390, delay: 0,  dx: 165, dy: 430, rot:  34 },
  { k: 'basPedL',   x: 266, y: 412, w: 362, h: 384, px: 490, py: 785, delay: 2,  dx: -24, dy: 245, rot:  11 },
  { k: 'basPedR',   x: 604, y: 411, w: 241, h: 383, px: 730, py: 785, delay: 3,  dx:  24, dy: 265, rot: -12 },
  { k: 'basLeft',   x:  12, y: 653, w: 332, h: 639, px: 140, py: 1210, delay: 5, dx: -85, dy: 155, rot: -16 },
  { k: 'basPort',   x: 297, y: 762, w: 780, h: 510, px: 650, py: 1180, delay: 8, dx:   8, dy: 110, rot:   3.5 },
];

// ------------------------------------------------------------------ HALL3: s21_collapse (1192–1305) — Separate Sky + 6-Piece Collapsing Lateran Basilica!
WA.set('HALL3', {
  shots: ['s21_collapse'],
  assets: {
    sky: 'plates/plate_lateran_sky_night.jpg',
    basTwrTop: 'cutouts/basilica/bas_tower_top.png',
    basTwrMid: 'cutouts/basilica/bas_tower_mid.png',
    basPedL:   'cutouts/basilica/bas_pediment_l.png',
    basPedR:   'cutouts/basilica/bas_pediment_r.png',
    basLeft:   'cutouts/basilica/bas_left_wing.png',
    basPort:   'cutouts/basilica/bas_portico.png',
    mud:       'cutouts/fg_bank_mud.png',
    rubble:    'props/fx_rubble.png',
    weeds:     'cutouts/fg_weeds_edge.png',
    grass:     'cutouts/fg_grass_bank.png',
  },
  bounds: K.PLATE,
  track: () => [
    [1192, 1.00, 0,   0, 0],
    [1253, 1.06, 0, -14, 0, 'linear'],
    [1305, 1.16, 0,  20, 0, 'cubicIn'],
  ],
  prepare(IMG) {
    K.plateBlur('sky', 1.5, 0.5);
    K.staticVeg('weeds', 9, 0.55);
    K.staticVeg('grass', 9, 0.52);
    if (IMG.rubble) WA.graded('rubble', 'cold');
  },
  draw(g, tg, cam, S) {
    const colF = 1253; // exact collapse onset on "collapsed."
    const dt = Math.max(0, (tg - colF) / FPS);
    const preTrem = span(tg, colF - 10, colF);
    const colK = E.inQuad(span(tg, colF, colF + 44));

    // Seismic buildup tremor + 16-frame heavy camera shake on collapse
    const sh = tg >= colF && tg < colF + 18
      ? 10 * (1 - span(tg, colF, colF + 18))
      : preTrem * 2.8;
    const camS = sh > 0.1 ? Object.assign({}, cam, {
      x: cam.x + (hash(Math.floor(tg) * 4.7) - 0.5) * sh * 2,
      y: cam.y + (hash(Math.floor(tg) * 8.1) - 0.5) * sh * 2,
    }) : cam;

    // 1) PURE STORMY MOONLIT SKY (d=0.88 — 100% intact, ZERO ghost tower, half-moon reveals cleanly behind falling bell tower!)
    WA.plane(g, camS, 0.88, g => {
      const skyDrift = (tg - 1192) * 0.25;
      g.save(); g.translate(-skyDrift, 0);
      K.plate(g, K.plateBlur('sky', 1.5, 0.5) || A.sky, K.PLATE);
      g.restore();
      // Subtle moon halo breathing through storm clouds behind the bell tower
      K.lightWash(g, 835, 425, 620, 'cool', (0.20 + 0.16 * colK) * flicker(tg / FPS, 19, 0.04));
    });

    // Back atmospheric night mist behind the basilica ridge
    WA.plane(g, camS, 0.96, g => K.fogGroundBack(g, tg, 0.62 + 0.24 * colK, false));

    // 2) SEPARATE 6-PIECE ARCHITECTURAL LATERAN BASILICA (d=1.04 — intact until f1253, then splits along real masonry seams!)
    WA.plane(g, camS, 1.04, g => {
      const bScale = 1.03; // 1089 * 1.03 ≈ 1122 px wide spanning the ridge majestically!
      const ox = (W - BAS_W * bScale) / 2;
      const oy = 1715 - BAS_H * bScale; // stone steps land solidly at y=1715 on the misty ridge

      // Ground dark Roman earth ridge beneath the basilica steps
      const gGrad = g.createLinearGradient(0, 1610, 0, 2150);
      gGrad.addColorStop(0, 'rgba(9,10,12,0)');
      gGrad.addColorStop(0.28, 'rgba(10,11,13,0.92)');
      gGrad.addColorStop(1, '#08090b');
      g.fillStyle = gGrad;
      g.fillRect(-400, 1610, W + 800, 560);
      if (A.mud) {
        cut(g, A.mud, 540, 2060, 740, { shadow: false, alpha: 0.88 });
        cut(g, A.mud, 110, 2090, 620, { shadow: false, flip: true, alpha: 0.85 });
        cut(g, A.mud, 970, 2090, 620, { shadow: false, alpha: 0.85 });
      }

      // Draw each of the 6 sliced architectural pieces with staggered gravity, rotation & dust fade!
      BAS_PIECES.forEach(p => {
        const im = A[p.k]; if (!im) return;
        const pk = E.inQuad(span(tg, colF + p.delay, colF + p.delay + 38));
        // Subtle individual seismic rattle right before detaching
        const jx = (pk > 0 && pk < 0.35) ? (hash(Math.floor(tg) * 3.1 + p.px) - 0.5) * 6 : 0;
        const pxS = ox + p.px * bScale;
        const pyS = oy + p.py * bScale;
        g.save();
        g.translate(pxS + p.dx * pk + jx, pyS + p.dy * pk);
        g.rotate(p.rot * pk * DEG);
        g.globalAlpha = 1 - Math.max(0, pk - 0.55) * 0.85;
        g.drawImage(im, (p.x - p.px) * bScale, (p.y - p.py) * bScale, p.w * bScale, p.h * bScale);
        g.restore();
      });

      // Cold moonlight & night-atmosphere integration tint so basilica stone sits natively in the storm night
      K.lightWash(g, 540, 1280, 960, 'cool', 0.14);
      // Warm candle flicker glowing inside the central portico doorway (snuffs out during collapse!)
      const doorFl = (1 - smooth(colF + 6, colF + 20, tg)) * flicker(tg / FPS, 21, 0.10);
      if (doorFl > 0.01) K.lightWash(g, ox + 695 * bScale, oy + 1110 * bScale, 240, 'warm', 0.34 * doorFl);

      // Billowing dark & moonlit stone dust clouds erupting out of the collapsing seams & roofline!
      if (tg >= colF - 2) {
        const dk = E.outCubic(span(tg, colF - 2, colF + 26));
        const flash = Math.sin(clamp(span(tg, colF, colF + 10)) * Math.PI);
        if (flash > 0.02) K.lightWash(g, 720, 960, 620, 'warm', 0.24 * flash);
        // Dust plumes rising right along the bell tower break, split pediment & portico eaves
        K.inkPool(g, ox + 885 * bScale, oy + 460 * bScale - dk * 40, 210 * dk, 260 * dk, 0.55 * dk);
        K.inkPool(g, ox + 615 * bScale, oy + 760 * bScale - dk * 30, 320 * dk, 220 * dk, 0.62 * dk);
        K.inkPool(g, ox + 300 * bScale, oy + 920 * bScale, 220 * dk, 260 * dk, 0.52 * dk);
        K.inkPool(g, 540, 1520 - dk * 110, 640 * dk, 280 * dk, 0.72 * dk);
      }
    });

    // Extra volumetric dust surge billowing in front of the collapsing portico (d=1.08)
    if (colK > 0.02) {
      WA.plane(g, camS, 1.08, g => K.fogGroundBack(g, tg, Math.min(1.15, 0.35 + colK * 0.95), false));
    }

    // 3) Real painted falling stone rubble chunks erupting directly from the bell-tower break & collapsing roof!
    if (tg >= colF && A.rubble) {
      const rub = WA.graded('rubble', 'cold') || A.rubble;
      [
        [1.08, 0.00, 880,  760, 250, -14, 0.85],
        [1.14, 0.08, 620,  890, 290,  22, 0.88],
        [1.22, 0.16, 780,  940, 340, -18, 0.82],
        [1.30, 0.24, 310, 1080, 370,  28, 0.76],
      ].forEach(([d, off, x, y0, h, r0, a]) => {
        const tt = dt - off; if (tt < 0) return;
        WA.plane(g, camS, d, g => {
          const yy = y0 + 1950 * tt * tt;
          cut(g, rub, x + tt * (x > 600 ? 75 : -55), Math.min(2500, yy), h, { ay: 0.5, rot: r0 + tt * 75, alpha: a * clamp(tt * 8), shadow: false });
        });
      });
    }

    // 4) Static blurred foreground weeds & grass ridge anchoring the bottom edge (d=1.14 / 1.22)
    const wd = K.staticVeg('weeds', 9, 0.55);
    const gr = K.staticVeg('grass', 9, 0.52);
    if (wd) WA.plane(g, camS, 1.14, g => cut(g, wd, -30, 1980, 720, { ax: 0.2, ay: 1, shadow: false, alpha: 0.88 }));
    if (gr) WA.plane(g, camS, 1.22, g => cut(g, gr, 540, 2000, 480, { shadow: false, alpha: 0.90 }));
  },
});

// ------------------------------------------------------------------ PAPER: s22_outrage (1305–1356) on BG1 Cold!
WA.set('PAPER', {
  shots: ['s22_outrage'],
  assets: {
    bg1: WA.BG.bg1,
    fgCrowd: 'cutouts/fg_crowd_backs.png',
    torches: 'cutouts/fg_torch_arms.png',
  },
  bounds: K.SURF,
  track: () => [
    [1305, 1.00, 0, 0, 0],
    [1356, 1.06, 0, 0, 0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
    WA.graded('bg1', 'cold');
    K.darkSil('fgCrowd', 16, 0.08);
    K.darkSil('torches', 14, 0.08);
  },
  draw(g, tg, cam, S) {
    const s22 = S.f('s22');
    // §2.1 BG1 cold-graded (crumpled paper retired!)
    WA.BG.drawBG1(g, tg, cam, { cold: true, lx: 540, ly: 820, lr: 840, la: 0.18 });

    // Raised torch arms silhouettes along left & right edges with heavy lens bokeh & 12-fps flickering torch washes!
    const tSil = K.darkSil('torches', 14, 0.08);
    if (tSil) {
      WA.plane(g, cam, 1.22, g => {
        const kIn = E.expoOut(span(tg, s22, s22 + 14));
        const fl1 = flicker(h12(tg) / FPS, 26, 0.14);
        const fl2 = flicker(h12(tg) / FPS, 27, 0.14);
        K.lightWash(g, 110, 1280, 620, 'warm', 0.24 * fl1 * kIn);
        K.lightWash(g, 970, 1300, 620, 'warm', 0.24 * fl2 * kIn);
        cut(g, tSil, 85,  2160 + mix(280, 0, kIn), 1020, { shadow: false, alpha: 0.94 });
        cut(g, tSil, 995, 2170 + mix(320, 0, kIn), 1000, { shadow: false, alpha: 0.94, flip: true });
      });
    }

    // Close-to-camera heavily blurred foreground mob backs strictly in bottom 30% (rises scale 1.00->1.06)
    const cSil = K.darkSil('fgCrowd', 16, 0.08);
    if (cSil) {
      WA.plane(g, cam, 1.36, g => {
        const sc = mix(1.00, 1.06, span(tg, s22, S.e('s22')));
        cut(g, cSil, 540, 2190, 820 * sc, { shadow: false, alpha: 0.96 });
        cut(g, cSil, 0,   2230, 780 * sc, { shadow: false, alpha: 0.94, flip: true });
        cut(g, cSil, 1080, 2230, 780 * sc, { shadow: false, alpha: 0.94, flip: true });
        g.fillStyle = '#070607'; g.fillRect(-600, 1920, 2400, 800);
      });
    }
  },
});
})();

// W4 — Act IV: Waller Unison, Causes, Ergot, Fear Bookend & Dry CTA (f1457..1992):
//   WALLER (s23_waller f1457..1555) — market crowd locks smoothly into haunting unison on "mass stress"
//   FAMINE (s24_famine f1555..1600) — BG1 cold, withered wheat sheaf + tolling tarnished bronze handbell
//   CURSE  (s25_curse f1600..1667)  — Saverne chapel, looming push-in on St Vitus statue
//   ERGOT  (s26_ergot f1667..1737)  — BG2 dark oak, ergot-spurred rye ears + antique brass magnifier loupe
//   FEAR   (s27_fear f1737..1864)   — BOOKEND on BG1 cold: red shoes perfectly STILL + candle -> boxcollapse @1846
//   CTA    (s28_cta f1864..1992)    — BG1 warm, Hourglass Eye crest + type.js CTA
(function () {
'use strict';
const { W, H, FPS, E, DEG, clamp, mix, span, smooth, hash, flicker, h12, sin12, cut, crest, IMG: A } = WA;
const K = WA.K;

// ------------------------------------------------------------------ 17. WALLER: s23_waller (1457..1555)
const CROWD_S23 = WA.CROWD_SPEC([
  // Sized & positioned cleanly into the vertical center eye-line (faces across screen y ~480..780, clear above captions!)
  { n: 6, x0: 95,  x1: 985, y: 1475, h: 760,  variant: 'far',   d: 1.02, jx: 34, jy: 18, seed: 21 },
  { n: 6, x0: 85,  x1: 995, y: 1650, h: 990,  variant: 'dim',   d: 1.06, jx: 38, jy: 20, seed: 22 },
  { n: 6, x0: 90,  x1: 990, y: 1890, h: 1240, variant: 'sharp', d: 1.10, jx: 34, jy: 22, seed: 23 },
]);

WA.set('WALLER', {
  shots: ['s23_waller'],
  assets: Object.assign({
    market: WA.PLATES.market,
    farRow: 'cutouts/cut_crowd_far_row.png',
    fgLantern: 'cutouts/fg_hanging_lantern.png',
    fgBaskets: 'cutouts/fg_empty_baskets.png',
    fgStraw: 'cutouts/fg_cobble_straw_edge.png',
  }, K.rigAssets(['troffea', 'dancer_a', 'dancer_b', 'dancer_c'])),
  bounds: K.PLATE,
  track: () => [
    // Tilt camera down onto the square so the crowd fills the golden center band rather than sitting in the bottom half!
    [1457, 1.04, 0, 185, 0.0],
    [1555, 1.16, 0, 140, 0.0, 'cubicInOut'],
  ],
  prepare() {
    K.plateBlur('market', 2.5, 0.5);
    K.bakeCrowdBank(['dancer_a', 'dancer_b', 'dancer_c', 'troffea']);
    K.fgProp('farRow', 6, 0.48);
    K.fgProp('fgLantern', 4, 0.86);
    K.fgProp('fgBaskets', 5, 0.80);
    K.fgProp('fgStraw', 5, 0.74);
  },
  draw(g, tg, cam, S) {
    const msF = S.b('mass_stress'); // 1516
    // Over 64 frames straddling "mass stress" (f1478..1542), every dancer advances monotonically forward into locked UNISON (zero backward reversion!).
    const syncK = E.easeInOut(span(tg, msF - 38, msF + 26));
    const t12f = tg * 0.4;
    const t12 = Math.floor(t12f);
    const unisonKey = ((t12 % 6) + 6) % 6;
    const isUnisonStomp = syncK > 0.72 && (unisonKey === 0 || unisonKey === 3);

    // Smooth damped floor thud once synchronized (never toggles abruptly)
    const stompAge = t12f - t12;
    const thud = isUnisonStomp ? 3.5 * smooth(0.72, 0.92, syncK) * Math.exp(-stompAge * 3.2) : 0;
    const camS = thud > 0.05 ? Object.assign({}, cam, { y: cam.y + thud }) : cam;

    WA.PLATES.drawMarket(g, tg, camS, { dark: 0.10, torch: 0.24 });

    const farIm = K.fgProp('farRow', 6, 0.48);
    if (farIm) {
      WA.plane(g, camS, 1.01, g => {
        const bob = mix(3, 6.5, syncK) * Math.abs(sin12(h12(tg), 1.6));
        cut(g, farIm, 300, 1340 - bob, 370, { shadow: false, alpha: 0.78 });
        cut(g, farIm, 780, 1342 - bob, 370, { flip: true, shadow: false, alpha: 0.78 });
      });
    }

    WA.plane(g, camS, 0.96, g => K.fogGroundBack(g, tg, 0.65, true));

    // Draw all 18 dancers converging strictly forward (mod 6) from individual phases -> locked hypnotic unison!
    CROWD_S23.forEach(c => {
      const p0 = ((c.phase % 6) + 6) % 6;
      const catchup = (6 - p0) % 6; // >= 0: always accelerates gently forward to meet 6 === 0 (mod 6)
      const k = Math.floor(t12f + p0 + catchup * syncK) % 6;
      WA.plane(g, camS, c.d, g => {
        K.drawCrowdSprite(g, c.rig, k, c.variant, { x: c.x, y: c.y, h: c.h, flip: c.flip, alpha: 0.96 });
        if (c.variant === 'sharp' && (k === 0 || k === 3)) {
          K.dustPuff(g, c.x, c.y - 6, mix(62, 92, syncK), mix(0.28, 0.48, syncK));
        }
      });
    });

    const lan = K.fgProp('fgLantern', 4, 0.86);
    const bsk = K.fgProp('fgBaskets', 5, 0.80);
    const stw = K.fgProp('fgStraw', 5, 0.74);
    WA.plane(g, camS, 1.24, g => {
      if (lan) {
        cut(g, lan, 22, -10, 620, { ax: 0.38, ay: 0, rot: 3.2 * Math.sin((tg / FPS) * 1.5), shadow: false, alpha: 0.88 });
        K.lightWash(g, 75, 420, 380, 'warm', 0.22 * flicker(tg / FPS, 53, 0.08));
      }
      if (bsk) cut(g, bsk, 1085, 2220, 470, { ax: 0.85, ay: 1, shadow: false, alpha: 0.86 });
      if (stw) cut(g, stw, 540, 2245, 300, { ax: 0.5, ay: 1, shadow: false, alpha: 0.76 });
    });
  },
});

// ------------------------------------------------------------------ 18. FAMINE: s24_famine (1555..1600) on BG1 Cold
WA.set('FAMINE', {
  shots: ['s24_famine'],
  assets: {
    bg1: WA.BG.bg1,
    wheat: 'props/prop_wheat_sheaf.png',
    bell: 'props/prop_handbell.png',
    fgCandle: 'cutouts/fg_tallow_candle.png',
  },
  bounds: K.SURF,
  track: () => [
    [1555, 1.00, 0,   0, 0.0],
    [1600, 1.06, 0, -10, 0.0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
    WA.graded('bg1', 'cold');
    K.fgProp('fgCandle', 5, 0.72);
  },
  draw(g, tg, cam, S) {
    const famF = Math.round(S.b('famine'));   // 1556
    const disF = Math.round(S.b('disease'));  // 1575
    WA.BG.drawBG1(g, tg, cam, { cold: true, lx: 540, ly: 860, lr: 860, la: 0.16, dark: 0.40 });

    WA.plane(g, cam, 1.08, g => {
      // 1) Withered rye wheat sheaf rises cleanly on "famine" (left-center)
      const wk = E.expoOut(span(tg, famF - 2, famF + 12));
      if (wk > 0.01 && A.wheat) {
        const sw = 1.8 * sin12(h12(tg), 0.7);
        const wx = 345, wy = mix(1320, 1245, wk);
        K.contactShadow(g, wx, wy + 12, 340 * wk, 0.62 * wk);
        cut(g, A.wheat, wx, wy, 820, { ay: 1, rot: -4 + sw, alpha: wk, shadow: false });
      }

      // 2) Tarnished bronze plague handbell enters on "disease" (right-center), tolling on 12-fps swing!
      if (tg >= disF - 3 && A.bell) {
        const bk = E.outBack(span(tg, disF - 3, disF + 8));
        const toll = 15 * sin12(h12(tg - disF), 2.1) * Math.exp(-Math.max(0, (tg - disF) / 36));
        const bx = 735, by = 620;
        K.lightWash(g, bx, by + 320, 420, 'cool', 0.22 * clamp(bk));
        K.contactShadow(g, bx, by + 635, 300 * clamp(bk), 0.58 * clamp(bk));
        cut(g, A.bell, bx, by, 660 * clamp(bk, 0.25, 1.08), { ax: 0.5, ay: 0.12, rot: toll, alpha: clamp(bk), shadow: false });
        const gk = Math.sin(clamp(span(tg, disF, disF + 14)) * Math.PI);
        if (gk > 0.02) K.pinGlint(g, bx + 45, by + 480, 56, gk * 0.88, false);
      }
    });

    const cd = K.fgProp('fgCandle', 5, 0.72);
    if (cd) {
      WA.plane(g, cam, 1.22, g => {
        cut(g, cd, 96, 2060, 500, { ay: 1, flip: true, shadow: false, alpha: 0.88 });
        K.lightWash(g, 114, 1630, 380, 'cool', 0.18 * flicker(tg / FPS, 56, 0.08));
      });
    }
  },
});

// ------------------------------------------------------------------ 19. CURSE: s25_curse (1600..1667)
// Smooth 120-pt outer silhouette contour of prop_vitus_statue.png (index 0 = halo crown, 58 = plinth center)
const VITUS_CONTOUR = [
  [0.5007,0.0045], [0.4229,0.0064], [0.3858,0.0098], [0.3174,0.0211], [0.2600,0.0385], [0.2375,0.0491], [0.2065,0.0726], [0.1947,0.0985], [0.1963,0.1117], [0.2149,0.1369], [0.2521,0.1595], [0.2743,0.1700],
  [0.3133,0.1905], [0.3213,0.2075], [0.3026,0.2138], [0.2397,0.2254], [0.1810,0.2414], [0.1586,0.2518], [0.1247,0.2748], [0.0951,0.2986], [0.0799,0.3105], [0.0475,0.3338], [0.0206,0.3577], [0.0158,0.3702],
  [0.0252,0.3958], [0.0561,0.4183], [0.0745,0.4280], [0.0878,0.4495], [0.0775,0.4749], [0.0754,0.4880], [0.0923,0.5124], [0.1205,0.5348], [0.1248,0.5469], [0.1192,0.5732], [0.1121,0.6001], [0.1094,0.6137],
  [0.1063,0.6412], [0.1069,0.6688], [0.1096,0.6824], [0.1155,0.7089], [0.1111,0.7353], [0.1066,0.7486], [0.0974,0.7752], [0.0888,0.8020], [0.0849,0.8154], [0.0753,0.8420], [0.0628,0.8680], [0.0603,0.8806],
  [0.0802,0.9022], [0.1032,0.9212], [0.1023,0.9327], [0.0993,0.9584], [0.1272,0.9798], [0.1562,0.9862], [0.2288,0.9933], [0.3073,0.9962], [0.3475,0.9965], [0.4284,0.9966], [0.5101,0.9965], [0.5511,0.9964],
  [0.6326,0.9959], [0.7104,0.9924], [0.7474,0.9891], [0.8122,0.9786], [0.8421,0.9583], [0.8423,0.9456], [0.8350,0.9212], [0.8314,0.8979], [0.8259,0.8856], [0.8139,0.8597], [0.8126,0.8326], [0.8174,0.8195],
  [0.8432,0.7953], [0.8788,0.7723], [0.8976,0.7610], [0.9265,0.7373], [0.9328,0.7109], [0.9332,0.6973], [0.9438,0.6714], [0.9694,0.6472], [0.9805,0.6349], [0.9871,0.6084], [0.9835,0.5811], [0.9815,0.5674],
  [0.9781,0.5400], [0.9748,0.5125], [0.9729,0.4988], [0.9710,0.4716], [0.9761,0.4448], [0.9793,0.4314], [0.9808,0.4042], [0.9739,0.3773], [0.9641,0.3647], [0.9309,0.3415], [0.9075,0.3191], [0.9108,0.3080],
  [0.9315,0.2869], [0.9463,0.2661], [0.9503,0.2550], [0.9465,0.2324], [0.9237,0.2218], [0.9055,0.2255], [0.8702,0.2420], [0.8344,0.2517], [0.8126,0.2484], [0.7613,0.2328], [0.7021,0.2173], [0.6744,0.2108],
  [0.6542,0.1974], [0.6836,0.1798], [0.7021,0.1695], [0.7372,0.1471], [0.7633,0.1229], [0.7695,0.1100], [0.7669,0.0836], [0.7456,0.0588], [0.7276,0.0474], [0.6769,0.0277], [0.6122,0.0139], [0.5767,0.0092],
];
const VITUS_LEFT  = VITUS_CONTOUR.slice(0, 59);
const VITUS_RIGHT = [VITUS_CONTOUR[0], ...VITUS_CONTOUR.slice(58).reverse()];

function drawVitusOutline(g, im, cx, by, h, pTrace, tg) {
  if (pTrace <= 0.004 || !im) return;
  const [iw, ih] = WA.isz(im);
  const sw = iw * (h / ih);
  const x0 = cx - sw * 0.5, y0 = by - h;
  const pt = p => [x0 + p[0] * sw, y0 + p[1] * h];

  const traceHalf = (arr, frac) => {
    const fIdx = clamp(frac) * (arr.length - 1);
    const full = Math.floor(fIdx), rem = fIdx - full;
    g.beginPath();
    const p0 = pt(arr[0]);
    g.moveTo(p0[0], p0[1]);
    let tx = p0[0], ty = p0[1];
    for (let i = 1; i <= full; i++) {
      const p = pt(arr[i]);
      g.lineTo(p[0], p[1]);
      tx = p[0]; ty = p[1];
    }
    if (rem > 0.001 && full + 1 < arr.length) {
      const pa = pt(arr[full]), pb = pt(arr[full + 1]);
      tx = mix(pa[0], pb[0], rem);
      ty = mix(pa[1], pb[1], rem);
      g.lineTo(tx, ty);
    }
    return [tx, ty];
  };

  const alphaIn = smooth(0.0, 0.08, pTrace);
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';

  const tips = [];
  for (const half of [VITUS_LEFT, VITUS_RIGHT]) {
    const tip = traceHalf(half, pTrace);
    tips.push(tip);
    // 1) Soft warm gilded outer aura
    g.strokeStyle = `rgba(232,186,86,${(0.24 * alphaIn).toFixed(3)})`;
    g.lineWidth = 8.5;
    g.stroke();
    // 2) Crisp antique-gold contour line
    g.strokeStyle = `rgba(248,224,152,${(0.90 * alphaIn).toFixed(3)})`;
    g.lineWidth = 2.6;
    g.stroke();
    // 3) Smoothly flowing luminous shimmer gliding continuously along the outline
    g.save();
    g.setLineDash([140, 260]);
    g.lineDashOffset = -(tg - 1600) * 14;
    g.strokeStyle = `rgba(255,248,218,${(0.68 * alphaIn).toFixed(3)})`;
    g.lineWidth = 3.2;
    g.stroke();
    g.restore();
  }

  // Soft golden leading spark right on each smoothly descending tip
  const tipA = smooth(0.02, 0.10, pTrace) * (1 - smooth(0.88, 0.99, pTrace));
  if (tipA > 0.02) {
    tips.forEach(([tx, ty]) => K.pinGlint(g, tx, ty, 30, tipA * 0.72, true));
  }
  g.restore();
}

WA.set('CURSE', {
  shots: ['s25_curse'],
  assets: {
    shrine: WA.PLATES.shrine,
    statue: 'props/prop_vitus_statue.png',
    fgCenser: 'cutouts/fg_incense_censer.png',
    fgVotive: 'cutouts/fg_votive_candles.png',
    fgRock: 'cutouts/fg_cave_rock_edge.png',
  },
  bounds: K.PLATE,
  track: () => [
    // Dramatic looming push-in on Saint Vitus's gilded statue!
    [1600, 1.00, 0,  20, 0.0],
    [1651, 1.18, 0, -55, 0.0, 'cubicInOut'],
    [1667, 1.22, 0, -68, 0.0, 'linear'],
  ],
  prepare() {
    K.plateBlur('shrine', 2.5, 0.5);
    K.fgProp('fgCenser', 4, 0.84);
    K.fgProp('fgVotive', 4, 0.88);
    K.fgProp('fgRock', 7, 0.66);
  },
  draw(g, tg, cam, S) {
    const curF = S.b('curse'); // 1651
    const traceP = E.cubicInOut(span(tg, 1602, curF + 5));
    WA.PLATES.drawShrine(g, tg, cam, { dark: 0.08, torch: 0.28 });
    WA.plane(g, cam, 0.96, g => K.fogGroundBack(g, tg, 0.72, true));

    // Large looming Saint Vitus devotional statue with smooth animated gold-leaf outline trace!
    WA.plane(g, cam, 1.08, g => {
      const breathe = 2.5 * sin12(h12(tg), 0.35);
      // Subtle steady candlelight ambient aura (no jarring flash pulse!)
      K.lightWash(g, 540, 620, 620, 'warm', 0.20 * flicker(tg / FPS, 58, 0.06));
      K.contactShadow(g, 540, 1935, 560, 0.72);
      if (A.statue) {
        cut(g, A.statue, 540, 1945 + breathe, 1540, { shadow: false });
        drawVitusOutline(g, A.statue, 540, 1945 + breathe, 1540, traceP, tg);
      }
    });

    const cen = K.fgProp('fgCenser', 4, 0.84);
    const vot = K.fgProp('fgVotive', 4, 0.88);
    const rck = K.fgProp('fgRock', 7, 0.66);
    WA.plane(g, cam, 1.24, g => {
      if (cen) cut(g, cen, 955, -50, 840, { ay: 0, rot: 4.4 * Math.sin((tg / FPS) * 1.45), shadow: false, alpha: 0.90 });
      if (vot) {
        cut(g, vot, 115, 2080, 560, { ay: 1, shadow: false, alpha: 0.90 });
        K.lightWash(g, 130, 1630, 440, 'warm', 0.26 * flicker(tg / FPS, 59, 0.08));
      }
    });
    if (rck) {
      WA.plane(g, cam, 1.28, g => {
        cut(g, rck, -180, 2120, 2400, { ay: 1, shadow: false, alpha: 0.88 });
        cut(g, rck, 1260, 2120, 2400, { ay: 1, flip: true, shadow: false, alpha: 0.88 });
      });
    }
  },
});

// ------------------------------------------------------------------ 20. ERGOT: s26_ergot (1667..1737) on BG2
WA.set('ERGOT', {
  shots: ['s26_ergot'],
  assets: {
    bg2: WA.BG.bg2,
    ergot: 'props/prop_rye_ergot.png',
    fgQuill: 'cutouts/fg_quill_inkwell.png',
    fgCandle: 'cutouts/fg_tallow_candle.png',
  },
  bounds: K.SURF,
  track: () => [
    [1667, 1.00, -16, 0, 0.0],
    [1737, 1.06,  24, 0, 0.0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg2', 3, 0.5);
    K.fgProp('fgQuill', 4, 0.86);
    K.fgProp('fgCandle', 5, 0.84);
  },
  draw(g, tg, cam, S) {
    const s26 = S.f('s26'), e26 = S.e('s26');
    WA.BG.drawBG2(g, tg, cam, { lx: 460, ly: 580, lr: 940, la: 0.20, dark: 0.16 });

    const drawRye = gg => {
      if (A.ergot) cut(gg, A.ergot, 540, 1005, 960, { ay: 0.5, rot: -8, shadow: false });
    };

    WA.plane(g, cam, 1.08, g => {
      K.contactShadow(g, 540, 1465, 560, 0.68);
      drawRye(g);

      // Antique brass magnifier loupe inspecting the dark purple-black ergot spurs on the rye!
      const lk = E.cubicInOut(span(tg, s26 + 4, e26 - 8));
      const lx = mix(415, 650, lk);
      const ly = mix(1060, 770, lk);
      const inA = smooth(s26, s26 + 10, tg);
      K.drawLoupe(g, lx, ly, 152, drawRye, { zoom: 1.48, alpha: inA, angle: 44, tg });
    });

    const cd = K.fgProp('fgCandle', 5, 0.84);
    const ql = K.fgProp('fgQuill', 4, 0.86);
    WA.plane(g, cam, 1.22, g => {
      if (cd) {
        cut(g, cd, 96, 2050, 490, { ay: 1, flip: true, shadow: false, alpha: 0.90 });
        K.lightWash(g, 114, 1620, 400, 'warm', 0.22 * flicker(tg / FPS, 61, 0.08));
      }
      if (ql) cut(g, ql, 920, 1935, 430, { ay: 1, shadow: false, alpha: 0.90 });
    });
  },
});

// ------------------------------------------------------------------ 21. FEAR: s27_fear (1737..1864) — BOOKEND on BG1 Cold
WA.set('FEAR', {
  shots: ['s27_fear'],
  assets: {
    bg1: WA.BG.bg1,
    shoesPair: 'props/prop_red_shoes_pair.png',
    fgCandle: 'cutouts/fg_tallow_candle.png',
  },
  bounds: K.SURF,
  track: () => [
    // Slow solemn push-in on the perfectly motionless red shoes; collapses via b28 boxcollapse @1846!
    [1737, 1.00, 0,   0, 0.0],
    [1846, 1.05, 0, -10, 0.0, 'cubicOut'],
    [1864, 1.05, 0, -10, 0.0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
    WA.graded('bg1', 'cold');
    K.fgProp('fgCandle', 5, 0.78);
  },
  draw(g, tg, cam, S) {
    const fearF = Math.round(S.b('fear')); // 1817
    const fearBloom = E.expoOut(span(tg, fearF - 2, fearF + 14));
    const endDim = smooth(1836, 1858, tg) * 0.16;

    WA.BG.drawBG1(g, tg, cam, { cold: true, lx: 540, ly: 960, lr: 860, la: 0.14 - endDim * 0.3, dark: 0.42 + endDim });

    // BOOKEND: Hero crimson red shoes pair — PERFECTLY STILL with smooth animated crimson-gold silhouette outline!
    WA.plane(g, cam, 1.06, g => {
      // Quiet steady mood aura (no sudden lighting flash!)
      K.lightWash(g, 540, 920, 600, 'crimson', 0.14 * flicker(tg / FPS, 64, 0.04));
      K.lightWash(g, 540, 780, 540, 'cool', 0.10);
      K.contactShadow(g, 540, 1265, 640, 0.76);
      if (A.shoesPair) {
        cut(g, A.shoesPair, 540, 920, 690, { ay: 0.5, shadow: false });
        // Smooth silhouette outline tracing around BOTH red shoes across the shot, climaxing cleanly on "Fear was."
        const traceP = E.cubicInOut(span(tg, 1742, fearF + 8));
        const outFade = 1 - smooth(1842, 1852, tg);
        if (traceP > 0.005 && outFade > 0.01) {
          K.outlineSprite(g, A.shoesPair, 540, 920, 690, traceP, { ay: 0.5, tg, tone: 'crimson', width: 2.6, alpha: 0.92 * outFade });
        }
      }
    });

    const cd = K.fgProp('fgCandle', 5, 0.78);
    if (cd) {
      WA.plane(g, cam, 1.22, g => {
        cut(g, cd, 965, 2070, 560, { ay: 1, shadow: false, alpha: 0.90 });
        K.lightWash(g, 950, 1570, 440, 'warm', 0.22 * flicker(tg / FPS, 65, 0.08));
      });
    }
  },
});

// ------------------------------------------------------------------ 22. CTA: s28_cta (1864..1992) on BG1 Warm
WA.set('CTA', {
  shots: ['s28_cta'],
  assets: {
    bg1: WA.BG.bg1,
  },
  bounds: K.SURF,
  track: () => [
    [1864, 1.00, 0, 0, 0],
    [1992, 1.02, 0, 0, 0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
  },
  draw(g, tg, cam, S) {
    const s28 = S.f('s28_cta');
    WA.BG.drawBG1(g, tg, cam, { lx: 540, ly: 620, lr: 880, la: 0.20 });

    if (tg >= s28) {
      const ek = E.expoOut(span(tg, s28, s28 + 38));
      WA.plane(g, cam, 1.04, g => {
        K.lightWash(g, 540, 560, 620, 'warm', 0.22 * ek);
        g.save();
        g.globalAlpha = clamp(span(tg, s28, s28 + 8));
        crest(g, 540, 560, 420 * mix(0.84, 1, ek), { glow: 0.55 * ek });
        g.restore();
      });
    }
  },
});
})();

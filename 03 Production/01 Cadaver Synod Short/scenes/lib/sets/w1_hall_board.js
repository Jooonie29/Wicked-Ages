// W1 (tg 0–178): HALL1 (s01_hall, s02_corpse, s03_judges on plate_basilica_A) + BOARD1 (s04_year on BG1 dark umber).
// V2: zero runtime ctx.filter, articulated 12-fps formosus rig, near-black passing clerics strictly in bottom 24%, BG1 only.
(function () {
'use strict';
const { W, H, FPS, E, DEG, clamp, mix, span, smooth, flicker, h12, sin12, lerpKeys, cut, IMG: A } = WA, K = WA.K;

// Shared BG1 (dark church umber) & BG2 (dark church oak wood) drawers with baked depth blur & subtle 0.05 px/f ambient drift
WA.BG = {
  bg1: 'surfaces/bg_dark_umber.jpg',
  bg2: 'surfaces/bg_dark_church_wood.jpg',
  drawBG1(g, tg, cam, o = {}) {
    WA.plane(g, cam, 1, g => {
      const im = o.cold ? WA.graded('bg1', 'cold') : K.plateBlur('bg1', 2, 0.5);
      const dx = Math.sin(tg * 0.003) * 18;
      g.save(); g.translate(dx, 0);
      K.plate(g, im || A.bg1, K.SURF);
      g.restore();
      // Keep BG1 rich dark-church umber (Y ≈ 0.14) matching the interior plates
      K.fill(g, o.cold ? '#0b121c' : '#080605', o.cold ? 0.36 : 0.34);
      K.lightWash(g, o.lx ?? 540, o.ly ?? 760, o.lr ?? 820, o.cold ? 'cool' : 'warm', (o.la ?? 0.12) * flicker(tg / FPS, 41, 0.05));
    });
  },
  drawBG2(g, tg, cam, o = {}) {
    WA.plane(g, cam, 1, g => {
      const im = K.plateBlur('bg2', 3, 0.5);
      const dx = Math.sin(tg * 0.003) * 18;
      g.save(); g.translate(dx, 0);
      K.plate(g, im || A.bg2, K.SURF);
      g.restore();
      if (o.dark) K.fill(g, '#070504', o.dark);
      K.lightWash(g, o.lx ?? 340, o.ly ?? 520, o.lr ?? 920, 'warm', (o.la ?? 0.22) * flicker(tg / FPS, 42, 0.05));
    });
  },
};

// Shared Lateran basilica plate base (flat stair-free stone floor, baked σ3 depth blur, wide radial warm washes)
WA.HALL = {
  torches: [[0.10, 0.45, 1], [0.25, 0.49, 2], [0.75, 0.49, 3], [0.90, 0.45, 4]],
  throne: K.pp(0.50, 0.55),
  base(g, tg, cam, o = {}) {
    WA.plane(g, cam, 1, g => {
      K.plate(g, K.plateBlur('hall', o.sigma ?? 3, 0.5) || A.hall, K.PLATE);
      WA.HALL.torches.forEach(([u, v, s]) => {
        const [x, y] = K.pp(u, v);
        K.lightWash(g, x, y, 520, 'warm', (o.torch ?? 0.18) * flicker(tg / FPS, s, 0.08));
      });
      if (o.dark) K.fill(g, '#060504', o.dark);
    });
  },
};

// Shared Formosus continuous head slump across s02 (0->1.0°), s09 (1.0->1.9°), s10 (1.9->3.5°)
WA.formosusPose = t => ({
  body: { dy: 2 * sin12(t, 0.4) },
  head: { rot: lerpKeys([[26, 0], [64, 1.0], [326, 1.0], [443, 1.9], [496, 3.5]], t) },
});

// ------------------------------------------------------------------ HALL1: s01_hall (0–26), s02_corpse (26–64), s03_judges (64–99)
WA.set('HALL1', {
  shots: ['s01_hall', 's02_corpse', 's03_judges'],
  assets: Object.assign({
    hall: 'plates/plate_lateran_clean.jpg',
    clerics: 'cutouts/cut_clerics_row.png',
    fgPillar: 'cutouts/fg_stone_pillar.png',
    fgCenser: 'cutouts/fg_incense_censer.png',
    fgCandelabra: 'cutouts/fg_candelabra.png',
  }, K.RIG_ASSETS.formosus),
  bounds: K.PLATE,
  track: () => [
    // s01 -> s02 continuous smooth dolly zoom-in down the flat basilica nave straight onto Formosus!
    [0,  1.00,   0,   10,  0.0],
    [14, 1.05,  18,    2, -0.1, 'cubicInOut'],
    [38, 1.24,  96,  -16, -0.4, 'cubicInOut'],
    [64, 1.28, 118,  -22, -0.5, 'linear'],
    // b02 synchronized horizontal whip-pan left across the flat nave floor to the seated judges (s03)
    [72, 1.14, -145,   0,  0.0, 'easeInOut'],
    [99, 1.22, -180, -16,  0.4, 'linear'],
  ],
  prepare() {
    K.plateBlur('hall', 3, 0.5);
    K.rimLight('rigFormosusBody', true);
    K.fgProp('fgPillar', 8, 0.62);
    K.fgProp('fgCenser', 4, 0.84);
    K.fgProp('fgCandelabra', 6, 0.78);
  },
  draw(g, tg, cam) {
    // Dim smoothly over last 8 f of s03 into b03 so luma matches BG1 (0.12)
    const dimOut = smooth(91, 99, tg) * 0.24;
    WA.HALL.base(g, tg, cam, { dark: 0.04 + dimOut, torch: 0.18 });

    // Back ground fog behind rigs (d=0.95)
    WA.plane(g, cam, 0.95, g => K.fogGroundBack(g, tg, 0.65, true));

    // ONE SINGLE continuous Formosus rig smoothly zooming from distant wide (s01) -> dramatic close-up (s02) — ZERO size pop!
    // Then glides cleanly off right on pan23 (b02) as judges glide in from left!
    const kZoom = E.cubicInOut(span(tg, 12, 38));
    const pan23 = E.cubicInOut(span(tg, 60, 72));
    if (pan23 < 0.995) {
      WA.plane(g, cam, 1.08, g => {
        const fx = mix(540, 720, kZoom) + pan23 * 1180;
        const fy = mix(1420, 2000, kZoom);
        const fh = mix(620, 1540, kZoom);
        // Subtle cathedral god-ray on wide opening transitioning into warm close-up chiaroscuro rim
        if (kZoom < 0.95) K.lightWash(g, 280, 320, 880, 'warm', 0.18 * (1 - kZoom));
        K.lightWash(g, fx - 30, fy - fh * 0.62, mix(460, 700, kZoom), 'warm', mix(0.14, 0.24, kZoom) * (1 - pan23) * flicker(tg / FPS, 4, 0.06));
        K.drawRig(g, 'formosus', {
          x: fx, y: fy, h: fh,
          rim: kZoom > 0.25 ? 'warm' : null,
          alpha: 1,
        }, WA.formosusPose, tg);
        // Atmospheric cathedral distance haze veil gently lifting as camera flies close into Formosus!
        const hazeA = (1 - kZoom) * 0.34;
        if (hazeA > 0.01) K.inkPool(g, fx, fy - fh * 0.48, fh * 0.36, fh * 0.52, hazeA);
      });
    }

    // s03: Larger, closer seated clerics/judges (h=1360 grounded at y=2020) so their faces & miters rise cleanly ABOVE "they DID."!
    if (pan23 > 0.005) {
      WA.plane(g, cam, 1.08, g => {
        const bob = 3 * sin12(h12(tg), 0.5);
        const jx = 350 - (1 - pan23) * 1180;
        K.lightWash(g, jx + 310, 960, 740, 'warm', 0.22 * pan23 * flicker(tg / FPS, 5, 0.06));
        K.contactShadow(g, jx, 2000, 920, 0.62 * pan23);
        if (A.clerics) cut(g, A.clerics, jx, 2020 + bob, 1360, { shadow: false });
      });
    }

    // Real painted shallow-DOF foreground depth props (pillars, swinging Byzantine censer, church candelabra!)
    const cen = K.fgProp('fgCenser', 4, 0.84);
    if (cen && pan23 < 0.995) {
      WA.plane(g, cam, 1.24, g => {
        const swing = 4.2 * Math.sin(tg / FPS * 1.65 + 0.4);
        const cx = mix(145, 70, kZoom) + pan23 * 1240;
        const cy = mix(-55, -180, kZoom);
        cut(g, cen, cx, cy, 860, { ay: 0, rot: swing, shadow: false, alpha: (1 - pan23) * 0.90 });
      });
    }
    const cand = K.fgProp('fgCandelabra', 6, 0.78);
    if (cand) {
      WA.plane(g, cam, 1.24, g => {
        // Left church candelabra slides past smoothly during s01->s02; right candelabra anchors s03!
        const c1x = mix(75, -110, kZoom) + pan23 * 1240;
        if (pan23 < 0.995) {
          cut(g, cand, c1x, 2170, 1140, { ay: 1, shadow: false, alpha: (1 - pan23) * 0.90 });
          K.lightWash(g, c1x + 20, 1190, 380, 'warm', 0.22 * (1 - pan23) * flicker(tg / FPS, 8, 0.08));
        }
        if (pan23 > 0.005) {
          const c2x = 1015 - (1 - pan23) * 1240;
          cut(g, cand, c2x, 2160, 1120, { ay: 1, flip: true, shadow: false, alpha: pan23 * 0.88 });
          K.lightWash(g, c2x - 20, 1190, 380, 'warm', 0.22 * pan23 * flicker(tg / FPS, 9, 0.08));
        }
      });
    }
    const pil = K.fgProp('fgPillar', 8, 0.62);
    if (pil) {
      WA.plane(g, cam, 1.28, g => {
        cut(g, pil, -225, 2240, 2680, { ay: 1, shadow: false, alpha: 0.92 });
        cut(g, pil, 1305, 2240, 2680, { ay: 1, flip: true, shadow: false, alpha: 0.92 });
      });
    }
  },
});

// ------------------------------------------------------------------ BOARD1: s04_year (99–178) on BG1 Dark Umber!
WA.set('BOARD1', {
  shots: ['s04_year'],
  assets: {
    bg1: WA.BG.bg1,
    fgCandle: 'cutouts/fg_tallow_candle.png',
  },
  bounds: K.SURF,
  track: () => [
    [99,  1.16, 0, 0, 0],
    [126, 1.04, 0, 0, 0, 'expoOut'],
    [178, 1.00, 0, 0, 0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
    K.fgProp('fgCandle', 6, 0.82);
  },
  draw(g, tg, cam) {
    // §2.1 BG1 warm dark umber (clean plain backdrop for JANUARY / 897 / THE CADAVER SYNOD)
    WA.BG.drawBG1(g, tg, cam, { lx: 540, ly: 880, lr: 880, la: 0.18 });
    // Shallow-DOF flickering tallow candle in bottom-right corner giving tactile warmth without touching type
    const cd = K.fgProp('fgCandle', 6, 0.82);
    if (cd) {
      WA.plane(g, cam, 1.22, g => {
        cut(g, cd, 965, 2070, 640, { ay: 1, shadow: false, alpha: 0.90 });
        K.lightWash(g, 950, 1520, 480, 'warm', 0.24 * flicker(tg / FPS, 11, 0.08));
      });
    }
  },
});
})();

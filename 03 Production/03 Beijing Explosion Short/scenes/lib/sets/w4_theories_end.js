// W4 — Act IV Theories, Bookend & Dry CTA (f1499..2004):
//   POWDER  (s19_powder  f1499..1581) — Gunpowder kegs + sulfur/saltpeter/charcoal bowls with flickering spark glint
//   METEOR  (s20_meteor  f1581..1703) — Cold midnight sky, iron-stone meteorite streaking diagonally with silver shock trail
//   GAS     (s21_gas     f1703..1740) — Cold deep-earth BG1, crater rim venting ghostly pale subterranean vapor plumes
//   BOOKEND (s22_bookend f1740..1880) — Towering dark smoke plume slowly thinning & clearing over steady Ming oil lamp -> boxcollapse
//   CTA     (s23_cta     f1880..2004) — Warm BG1, Hourglass Eye crest, WICKED AGES / Follow / for more., 100% dry audio
(function () {
'use strict';
const { W, H, FPS, E, DEG, TAU, clamp, mix, span, smooth, hash, flicker, h12, sin12, cut, crest, IMG: A } = WA;
const K = WA.K;

// ------------------------------------------------------------------ 14. POWDER: s19_powder (1499..1581)
WA.set('POWDER', {
  shots: ['s19_powder'],
  assets: {
    armory: WA.PLATES.armory,
    kegs: 'props/prop_gunpowder_kegs.png',
    bowls: 'props/prop_sulfur_saltpeter.png',
    fgLamp: 'cutouts/fg_ming_oil_lamp.png',
    fgPillar: 'cutouts/fg_ming_pillar.png',
  },
  bounds: K.PLATE,
  track: () => [
    [1499, 1.02, -16, 12, 0.0],
    [1581, 1.14,  18, -8, 0.3, 'cubicInOut'],
  ],
  prepare() {
    K.plateBlur('armory', 4.0, 0.5);
    K.fgProp('fgLamp', 5, 0.86);
    K.fgProp('fgPillar', 7, 0.68);
  },
  draw(g, tg, cam, S) {
    const gunF = Math.round(S.b('gunpowder')); // ~1541
    WA.PLATES.drawArmoryInt(g, tg, cam, { sigma: 4.0, dark: 0.24, torch: 0.20 });

    WA.plane(g, cam, 1.06, g => {
      if (A.kegs) {
        K.contactShadow(g, 375, 1180, 520, 0.72);
        cut(g, A.kegs, 375, 925, 620, { ay: 0.5, shadow: false });
      }
      if (A.bowls) {
        K.contactShadow(g, 715, 1220, 480, 0.74);
        cut(g, A.bowls, 715, 1020, 480, { ay: 0.5, shadow: false });
      }
      // Subtle ember spark glint right over the spilled black gunpowder on "gunpowder accident"!
      const spA = smooth(gunF - 8, gunF + 6, tg) * flicker(tg / FPS, 33, 0.35);
      if (spA > 0.02) {
        K.lightWash(g, 415, 1165, 340, 'warm', 0.34 * spA);
        K.pinGlint(g, 415, 1165, 64, 0.92 * spA, true);
      }
    });

    const lp = K.fgProp('fgLamp', 5, 0.86);
    const pil = K.fgProp('fgPillar', 7, 0.68);
    WA.plane(g, cam, 1.24, g => {
      if (pil) cut(g, pil, 1110, 2070, 2200, { ax: 0.8, ay: 1, shadow: false, alpha: 0.88 });
      if (lp) {
        cut(g, lp, 112, 2055, 510, { ay: 1, shadow: false, alpha: 0.90 });
        K.lightWash(g, 112, 1655, 420, 'warm', 0.24 * flicker(tg / FPS, 34, 0.09));
      }
    });
  },
});

// ------------------------------------------------------------------ 15. METEOR: s20_meteor (1581..1703)
WA.set('METEOR', {
  shots: ['s20_meteor'],
  assets: {
    sky: WA.PLATES.sky,
    meteor: 'props/prop_meteor_stone.png',
    fgEave: 'cutouts/fg_ming_roof_eave.png',
  },
  bounds: K.PLATE,
  track: () => [
    [1581, 1.00,  22, -24,  0.0],
    [1703, 1.12, -28,  20, -0.5, 'cubicInOut'],
  ],
  prepare() {
    K.plateBlur('sky', 2.0, 0.5);
    WA.graded('sky', 'cold');
    K.fgProp('fgEave', 6, 0.62);
  },
  draw(g, tg, cam, S) {
    const s20 = S.f('s20'), metF = Math.round(S.b('meteor')); // ~1688
    WA.PLATES.drawSky(g, tg, cam, { cold: true, coldA: 0.48, dark: 0.36 });

    // Iron-stone meteorite gliding & accelerating diagonally downward on "a meteor"!
    WA.plane(g, cam, 1.08, g => {
      const pSlow = span(tg, s20, metF - 8);
      const pFast = E.cubicIn(span(tg, metF - 8, 1703));
      const mx = mix(mix(740, 560, pSlow), 340, pFast);
      const my = mix(mix(640, 810, pSlow), 1060, pFast);
      const rot = mix(8, -14, pSlow * 0.5 + pFast * 0.5);

      // Luminous cold-silver + amber-gold atmospheric entry streak behind the rock
      const tx0 = mx + 290, ty0 = my - 310;
      g.save();
      const trG = g.createLinearGradient(mx, my, tx0, ty0);
      trG.addColorStop(0, 'rgba(255,244,210,0.68)');
      trG.addColorStop(0.35, 'rgba(150,192,232,0.34)');
      trG.addColorStop(1, 'rgba(110,150,198,0)');
      g.strokeStyle = trG; g.lineWidth = mix(44, 72, pFast); g.lineCap = 'round';
      g.beginPath(); g.moveTo(mx, my); g.lineTo(tx0, ty0); g.stroke();
      g.restore();

      // Trailing ember sparks along entry tail
      for (let i = 0; i < 10; i++) {
        const u = ((i / 10) + (tg * 0.03)) % 1;
        const sx = mix(mx, tx0, u) + (hash(i * 19.3) - 0.5) * 44;
        const sy = mix(my, ty0, u) + (hash(i * 27.1) - 0.5) * 44;
        K.pinGlint(g, sx, sy, 20 * (1 - u), 0.72 * (1 - u), i % 2 === 0);
      }

      K.lightWash(g, mx, my, 480, 'cool', 0.28);
      K.lightWash(g, mx - 25, my + 25, 280, 'warm', 0.26 * flicker(tg / FPS, 36, 0.12));
      if (A.meteor) {
        cut(g, A.meteor, mx, my, mix(520, 620, pFast), { ay: 0.5, rot, shadow: false });
      }
    });

    const eave = K.fgProp('fgEave', 6, 0.62);
    if (eave) {
      WA.plane(g, cam, 1.24, g => {
        cut(g, eave, -85, -40, 420, { ax: 0, ay: 0, shadow: false, alpha: 0.78 });
      });
    }
  },
});

// ------------------------------------------------------------------ 16. GAS: s21_gas (1703..1740) on BG1 Cold
WA.set('GAS', {
  shots: ['s21_gas'],
  assets: {
    bg1: WA.BG.bg1,
    crater: 'props/prop_charred_crater_earth.png',
  },
  bounds: K.SURF,
  track: () => [
    [1703, 1.00, 0,  16, 0.0],
    [1740, 1.12, 0, -24, 0.0, 'cubicOut'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
    WA.graded('bg1', 'cold');
  },
  draw(g, tg, cam, S) {
    const s21 = S.f('s21');
    const p = span(tg, s21, 1740);
    WA.BG.drawBG1(g, tg, cam, { cold: true, lx: 540, ly: 920, lr: 860, la: 0.16, dark: 0.42 });

    WA.plane(g, cam, 1.07, g => {
      // Ghostly subterranean vapor jets venting upward out of the fractured crater!
      K.lightWash(g, 540, 820, 620, 'cool', 0.26 * (0.6 + 0.4 * p));
      if (A.crater) {
        K.contactShadow(g, 540, 1280, 780, 0.78);
        cut(g, A.crater, 540, 1020, 580, { ay: 0.5, shadow: false });
      }
      for (let i = 0; i < 16; i++) {
        const sd = i * 17.9 + 3;
        const u = ((p * 1.4) + hash(sd)) % 1;
        const gx = 540 + (hash(sd + 1) - 0.5) * mix(160, 440, u);
        const gy = mix(995, 360, u);
        K.dustPuff(g, gx, gy, mix(54, 150, u), 0.36 * Math.sin(u * Math.PI));
      }
    });
  },
});

// ------------------------------------------------------------------ 17. BOOKEND: s22_bookend (1740..1880) on BG1 Cold
WA.set('BOOKEND', {
  shots: ['s22_bookend'],
  assets: {
    bg1: WA.BG.bg1,
    cloud: 'cutouts/cut_mushroom_cloud.png',
    fgLamp: 'cutouts/fg_ming_oil_lamp.png',
  },
  bounds: K.SURF,
  track: () => [
    // Solemn slow push-in as the dark smoke slowly clears, leaving an unsolved void; b23 boxcollapse starts f1862!
    [1740, 1.00, 0,   0, 0.0],
    [1862, 1.06, 0, -14, 0.0, 'cubicOut'],
    [1880, 1.06, 0, -14, 0.0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
    WA.graded('bg1', 'cold');
    K.fgProp('fgLamp', 5, 0.80);
  },
  draw(g, tg, cam, S) {
    const clearedF = Math.round(S.b('cleared')); // ~1798 ("the smoke has cleared.")
    const didF = Math.round(S.b('never_did'));   // ~1847 ("The cause never did.")
    const clearP = E.cubicInOut(span(tg, clearedF - 18, clearedF + 26));
    const endDim = smooth(1852, 1874, tg) * 0.18;

    WA.BG.drawBG1(g, tg, cam, { cold: true, lx: 540, ly: 820, lr: 880, la: mix(0.14, 0.18, clearP) - endDim * 0.3, dark: 0.42 + endDim });

    // BOOKEND: The towering dark cloud slowly lifts and thins out — revealing a faint pale cold sky halo & crimson dread pulse on "never did."
    WA.plane(g, cam, 1.06, g => {
      K.lightWash(g, 540, 720, 680, 'cool', mix(0.12, 0.24, clearP));
      const didPulse = smooth(didF - 4, didF + 8, tg) * (1 - smooth(1856, 1868, tg));
      if (didPulse > 0.01) K.lightWash(g, 540, 860, 560, 'crimson', 0.18 * didPulse);
      if (A.cloud) {
        const cAlpha = mix(0.92, 0.24, clearP);
        const cy = mix(1285, 1140, clearP);
        const ch = mix(980, 1080, clearP);
        cut(g, A.cloud, 540, cy, ch, { ay: 1, shadow: false, alpha: cAlpha });
      }
    });

    const lp = K.fgProp('fgLamp', 5, 0.80);
    if (lp) {
      WA.plane(g, cam, 1.22, g => {
        cut(g, lp, 945, 2060, 540, { ay: 1, shadow: false, alpha: 0.90 });
        K.lightWash(g, 940, 1625, 440, 'warm', 0.24 * flicker(tg / FPS, 40, 0.08));
      });
    }
  },
});

// ------------------------------------------------------------------ 18. CTA: s23_cta (1880..2004) on BG1 Warm
WA.set('CTA', {
  shots: ['s23_cta'],
  assets: {
    bg1: WA.BG.bg1,
  },
  bounds: K.SURF,
  track: () => [
    [1880, 1.00, 0, 0, 0],
    [2004, 1.02, 0, 0, 0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
  },
  draw(g, tg, cam, S) {
    const s23 = S.f('s23_cta');
    WA.BG.drawBG1(g, tg, cam, { lx: 540, ly: 620, lr: 880, la: 0.20 });

    if (tg >= s23) {
      const ek = E.expoOut(span(tg, s23, s23 + 38));
      WA.plane(g, cam, 1.04, g => {
        K.lightWash(g, 540, 560, 620, 'warm', 0.22 * ek);
        g.save();
        g.globalAlpha = clamp(span(tg, s23, s23 + 8));
        crest(g, 540, 560, 420 * mix(0.84, 1, ek), { glow: 0.55 * ek });
        g.restore();
      });
    }
  },
});
})();

// W3 — Act III: Banishment, Saverne Cure, Fade & Disputed Records (f1025..1457):
//   WAGON  (s16_wagon f1025..1077)  — cold night lane, live wagon rig rolling left + spectators
//   MAP    (s17_map f1077..1148)    — BG2 Alsace parchment card, gold dashed route Strasbourg -> Saverne
//   SHRINE (s18_shrine f1148..1209) — Saverne cave chapel, St Vitus statue, red shoes pop onto dancers
//   SHOES  (s19_shoes f1209..1250)  — BG2 tapping red shoes pair, wooden crosses, aspergillum droplets
//   FADED  (s20_faded f1250..1309)  — cold pale dawn lane, 6 dancers slowing to stillness
//   DEATH  (s21_death f1309..1385)  — BG1 cold dim exhausted Troffea sag + shrinking candle
//   RECORD (s22_record f1385..1457) — BG2 open council ledger + gliding antique gold magnifier loupe
(function () {
'use strict';
const { W, H, FPS, E, DEG, TAU, clamp, mix, span, smooth, hash, flicker, h12, sin12, cut, canvas, IMG: A } = WA;
const K = WA.K;

function catmullRom(pts, steps = 32) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([x, y]);
    }
  }
  out.push(pts[pts.length - 1]);
  const lens = [0];
  for (let i = 1; i < out.length; i++) lens.push(lens[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { pts: out, lens, total: lens[lens.length - 1] };
}

// Verified exact ink road UV coordinates on the cropped surf_map_alsace card (u 0.105..0.895, v 0.145..0.585)
const ALSACE_ROUTE_UV = [
  [0.700, 0.720], // Strasbourg city gate
  [0.635, 0.695],
  [0.545, 0.600],
  [0.455, 0.545],
  [0.350, 0.490],
  [0.240, 0.415],
  [0.165, 0.345],
  [0.255, 0.295],
  [0.345, 0.260], // Saverne hilltop shrine
];

// ------------------------------------------------------------------ 10. WAGON: s16_wagon (1025..1077)
WA.set('WAGON', {
  shots: ['s16_wagon'],
  assets: Object.assign({
    lane: WA.PLATES.lane,
    bystanders: 'cutouts/fg_bystanders_reburial.png',
    fgEave: 'cutouts/fg_timber_eave.png',
    fgSign: 'cutouts/fg_iron_shop_sign.png',
    fgWheel: 'cutouts/fg_broken_cart_wheel.png',
  }, K.rigAssets(['wagon'])),
  bounds: K.PLATE,
  track: () => [
    // Centered lane framing with raised cobble background so wagon wheels + horses ride solidly on the street!
    [1025, 1.06,  45, 165, 0.0],
    [1077, 1.12, -55, 150, 0.0, 'linear'],
  ],
  prepare() {
    K.plateBlur('lane', 2.5, 0.5);
    K.prebakeRigGrade('wagon', 'cold');
    K.fgProp('bystanders', 9, 0.46);
    K.fgProp('fgEave', 6, 0.68);
    K.fgProp('fgSign', 4, 0.78);
    K.fgProp('fgWheel', 5, 0.76);
  },
  draw(g, tg, cam, S) {
    const s16 = S.f('s16'), e16 = S.e('s16');
    // Shift lane plate UP (-520 px, aspect-preserved) so textured cobblestones rise directly beneath the hooves & wheels!
    WA.PLATES.drawLane(g, tg, cam, { cold: true, coldA: 0.24, torch: 0.24, yOff: -520 });
    WA.plane(g, cam, 0.96, g => K.fogGroundBack(g, tg, 0.38, false));

    // Live wagon rig centered in the eye-line, wheels & hooves firmly planted on the raised cobblestone road!
    const rollK = span(tg, s16 - 4, e16 + 4);
    const wx = mix(860, 200, rollK);
    const wy = 1605;
    const wh = 760;
    const pose = K.wagonPose(tg, { speed: 1.15, h: wh });

    WA.plane(g, cam, 1.08, g => {
      K.lightWash(g, wx - 40, wy - 320, 740, 'warm', 0.26 * flicker(tg / FPS, 34, 0.06));
      K.lightWash(g, wx - 60, wy + 10, 680, 'cool', 0.18, 0.42);
      // Grounding wheel/hoof shadows right onto the cobbles
      K.contactShadow(g, wx + 135, wy - 4, 620, 0.78);
      K.contactShadow(g, wx - 260, wy - 8, 420, 0.70);
      K.drawRig(g, 'wagon', { x: wx, y: wy, h: wh, shadow: false }, pose, tg);
      // Trailing cobble dust behind rolling wheels & hooves
      const t12 = Math.floor(tg * 0.4);
      if (t12 % 2 === 0) K.dustPuff(g, wx + 250, wy - 12, 125, 0.34);
      if (t12 % 3 === 0) K.dustPuff(g, wx - 270, wy - 10, 98, 0.28);
    });

    // Foreground props (looming bokeh-blurred over-the-shoulder spectator silhouettes for deep foreground DOF)
    const eave = K.fgProp('fgEave', 6, 0.68);
    const sign = K.fgProp('fgSign', 4, 0.78);
    const whl  = K.fgProp('fgWheel', 5, 0.76);
    const bys  = K.fgProp('bystanders', 9, 0.46);
    WA.plane(g, cam, 1.24, g => {
      if (eave) cut(g, eave, -85, 30, 460, { ax: 0, ay: 0, shadow: false, alpha: 0.84 });
      if (sign) cut(g, sign, 1110, 190, 540, { ax: 0.88, ay: 0.15, flip: true, rot: 2.2 * Math.sin((tg / FPS) * 1.4), shadow: false, alpha: 0.86 });
      if (whl)  cut(g, whl, 1085, 2045, 490, { ax: 0.85, ay: 1, shadow: false, alpha: 0.86 });
      if (bys)  cut(g, bys, 605, 2260, 840, { ay: 1, shadow: false, alpha: 0.96 });
    });
  },
});

// ------------------------------------------------------------------ 11. MAP: s17_map (1077..1148) on BG2
WA.set('MAP', {
  shots: ['s17_map'],
  assets: {
    bg2: WA.BG.bg2,
    map: 'surfaces/surf_map_alsace.jpg',
    fgQuill: 'cutouts/fg_quill_inkwell.png',
    fgCandle: 'cutouts/fg_tallow_candle.png',
  },
  bounds: K.SURF,
  track: () => [
    [1077, 1.00, 0,   6, 0.0],
    [1148, 1.06, 0, -14, 0.0, 'linear'],
  ],
  prepare(IMG) {
    K.plateBlur('bg2', 3, 0.5);
    K.fgProp('fgQuill', 4, 0.86);
    K.fgProp('fgCandle', 5, 0.84);

    // Pre-bake Alsace parchment map CARD (860x740) cropped cleanly inside the parchment (ZERO grey margin!)
    if (IMG.map) {
      const mw = 860, mh = 740, mc = canvas(mw + 24, mh + 24), mg = mc.getContext('2d');
      mg.translate(12, 12);
      mg.save();
      mg.beginPath(); mg.roundRect(0, 0, mw, mh, 14); mg.clip();
      const iw = IMG.map.width, ih = IMG.map.height;
      mg.drawImage(IMG.map, iw * 0.105, ih * 0.145, iw * 0.790, ih * 0.440, 0, 0, mw, mh);
      // Warm antique edge vignette inside the card
      const cb = mg.createRadialGradient(mw / 2, mh / 2, mw * 0.30, mw / 2, mh / 2, mw * 0.64);
      cb.addColorStop(0, 'rgba(18,12,8,0)'); cb.addColorStop(1, 'rgba(18,12,8,0.44)');
      mg.fillStyle = cb; mg.fillRect(0, 0, mw, mh);
      mg.restore();
      mg.strokeStyle = 'rgba(221,191,115,0.52)'; mg.lineWidth = 3;
      mg.beginPath(); mg.roundRect(0, 0, mw, mh, 14); mg.stroke();
      this._mapCard = mc; this._mw = mw; this._mh = mh;
      this._route = catmullRom(ALSACE_ROUTE_UV.map(([u, v]) => [u * mw, v * mh]), 32);
    }
  },
  draw(g, tg, cam, S) {
    const s17 = S.f('s17');
    const saintF = Math.round(S.b('saint1'));   // 1084
    const savF   = Math.round(S.b('saverne'));  // 1125
    WA.BG.drawBG2(g, tg, cam, { lx: 420, ly: 600, lr: 960, la: 0.22, dark: 0.14 });

    // Centered Alsace map card (y = 975 -> 605..1345, completely clear of y = 470 caption band!)
    WA.plane(g, cam, 1.06, g => {
      if (!this._mapCard) return;
      const mw = this._mw, mh = this._mh;
      const mx = 540, my = 975;
      K.contactShadow(g, mx, my + mh * 0.50, mw * 0.92, 0.72);
      g.save();
      g.translate(mx, my);
      g.rotate(-1.0 * DEG);
      g.drawImage(this._mapCard, -mw / 2 - 12, -mh / 2 - 12);
      g.translate(-mw / 2, -mh / 2);

      // Animated dashed burnished-gold route Strasbourg -> Saverne (f1082..1128)
      const rk = E.cubicInOut(span(tg, s17 + 4, savF + 5));
      const R = this._route;
      if (rk > 0.005 && R) {
        const targetLen = R.total * rk;
        let endIdx = 1;
        while (endIdx < R.pts.length - 1 && R.lens[endIdx] < targetLen) endIdx++;
        g.save();
        // Soft warm route glow halo
        g.strokeStyle = 'rgba(232,193,100,0.34)'; g.lineWidth = 22; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); for (let i = 0; i <= endIdx; i++) i ? g.lineTo(...R.pts[i]) : g.moveTo(...R.pts[i]); g.stroke();
        // Dark ink under-stroke for crisp contrast over sunlit parchment
        g.strokeStyle = 'rgba(20,12,8,0.88)'; g.lineWidth = 10; g.setLineDash([18, 13]);
        g.beginPath(); for (let i = 0; i <= endIdx; i++) i ? g.lineTo(...R.pts[i]) : g.moveTo(...R.pts[i]); g.stroke();
        // Luminous antique gold dashed trail
        g.strokeStyle = '#F6DC8C'; g.lineWidth = 5.5; g.setLineDash([18, 13]);
        g.beginPath(); for (let i = 0; i <= endIdx; i++) i ? g.lineTo(...R.pts[i]) : g.moveTo(...R.pts[i]); g.stroke();
        g.setLineDash([]);

        // Tiny silhouette wagon icon gliding along the moving route head!
        const tip = R.pts[endIdx];
        const prev = R.pts[Math.max(0, endIdx - 3)];
        const ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
        g.save();
        g.translate(tip[0], tip[1]);
        g.rotate(ang);
        g.fillStyle = '#1a110a'; g.strokeStyle = '#F6DC8C'; g.lineWidth = 2.2;
        g.beginPath(); g.roundRect(-16, -11, 32, 16, 4); g.fill(); g.stroke();
        g.beginPath(); g.arc(-9, 8, 5, 0, TAU); g.arc(9, 8, 5, 0, TAU); g.fill(); g.stroke();
        g.restore();
        g.restore();
      }

      // §5.1 Locked high-contrast map labels: drop shadow + 8px espresso outline + cream-to-gold vertical gradient fill!
      const drawPin = (uv, label, col, atF, ox, oy, highlight) => {
        if (tg < atF) return;
        const pk = E.outBack(span(tg, atF, atF + 7));
        const px = uv[0] * mw, py = uv[1] * mh;
        g.save();
        if (highlight) {
          const glowA = clamp(span(tg, atF, atF + 14)) * (0.42 + 0.14 * Math.sin(tg * 0.25));
          K.lightWash(g, px, py, 160, 'warm', glowA);
        }
        g.shadowColor = 'rgba(10,6,4,0.82)'; g.shadowBlur = 10; g.shadowOffsetY = 3;
        g.fillStyle = col; g.strokeStyle = '#1b110d'; g.lineWidth = 3;
        g.beginPath(); g.arc(px, py - (1 - pk) * 32, 14 * clamp(pk, 0.2, 1.15), 0, TAU); g.fill(); g.stroke();

        const lx = px + ox, ly = py + oy;
        g.font = WA.F.sc(44); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        g.lineJoin = 'round'; g.miterLimit = 2;
        g.shadowColor = 'rgba(8,5,3,0.96)'; g.shadowBlur = 14; g.shadowOffsetX = 0; g.shadowOffsetY = 4;
        g.strokeStyle = 'rgba(16,10,7,0.96)'; g.lineWidth = 8;
        g.strokeText(label, lx, ly);
        g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
        const tgr = g.createLinearGradient(0, ly - 36, 0, ly + 4);
        tgr.addColorStop(0, '#FFFDF2'); tgr.addColorStop(0.55, '#F5DC93'); tgr.addColorStop(1, '#D1A045');
        g.fillStyle = tgr;
        g.fillText(label, lx, ly);
        g.restore();

        const gk = Math.sin(clamp(span(tg, atF, atF + 16)) * Math.PI);
        if (gk > 0.02) K.pinGlint(g, px, py, 64, gk * 0.94, true);
      };

      drawPin(ALSACE_ROUTE_UV[0], 'STRASBOURG', '#DDBF73', saintF - 5, -72, 82, false);
      drawPin(ALSACE_ROUTE_UV[ALSACE_ROUTE_UV.length - 1], 'SAVERNE', '#F6DC92', savF - 6, 18, -82, true);
      g.restore();
    });

    const cd = K.fgProp('fgCandle', 5, 0.84);
    const ql = K.fgProp('fgQuill', 4, 0.86);
    WA.plane(g, cam, 1.22, g => {
      if (cd) {
        cut(g, cd, 96, 2050, 490, { ay: 1, flip: true, shadow: false, alpha: 0.90 });
        K.lightWash(g, 114, 1620, 400, 'warm', 0.22 * flicker(tg / FPS, 36, 0.08));
      }
      if (ql) cut(g, ql, 920, 1935, 430, { ay: 1, shadow: false, alpha: 0.90 });
    });
  },
});

// ------------------------------------------------------------------ 12. SHRINE: s18_shrine (1148..1209)
WA.set('SHRINE', {
  shots: ['s18_shrine'],
  assets: Object.assign({
    shrine: WA.PLATES.shrine,
    statue: 'props/prop_vitus_statue.png',
    redShoe: 'props/prop_red_shoe_single.png',
    fgVotive: 'cutouts/fg_votive_candles.png',
    fgCenser: 'cutouts/fg_incense_censer.png',
    fgRock: 'cutouts/fg_cave_rock_edge.png',
  }, K.rigAssets(['troffea', 'dancer_a', 'dancer_b'])),
  bounds: K.PLATE,
  track: () => [
    [1148, 0.98, 0,  16, 0.0],
    [1209, 1.12, 0,  40, 0.0, 'cubicInOut'],
  ],
  prepare() {
    K.plateBlur('shrine', 2.5, 0.5);
    K.fgProp('fgVotive', 4, 0.88);
    K.fgProp('fgCenser', 4, 0.84);
    K.fgProp('fgRock', 7, 0.68);
  },
  draw(g, tg, cam, S) {
    const redF = Math.round(S.b('red_shoes')); // 1192
    WA.PLATES.drawShrine(g, tg, cam, { dark: 0.08, torch: 0.30 });
    WA.plane(g, cam, 0.96, g => K.fogGroundBack(g, tg, 0.72, true));

    // St Vitus devotional wooden statue standing solemnly center-back in the vaulted cave chapel
    WA.plane(g, cam, 1.03, g => {
      K.lightWash(g, 540, 740, 620, 'warm', 0.28 * flicker(tg / FPS, 38, 0.07));
      K.contactShadow(g, 540, 1345, 380, 0.64);
      if (A.statue) cut(g, A.statue, 540, 1350, 940, { shadow: false });
    });

    // Three dancers swaying slowly in ritual trance; vivid crimson red shoes pop cleanly visible at y=1690..1720!
    const trio = [
      { rig: 'dancer_a', x: 255, y: 1705, h: 830, ph: 0, popAt: redF - 7, flip: false },
      { rig: 'troffea',  x: 540, y: 1725, h: 860, ph: 2, popAt: redF - 1, flip: false },
      { rig: 'dancer_b', x: 825, y: 1705, h: 830, ph: 4, popAt: redF + 5, flip: true  },
    ];
    WA.plane(g, cam, 1.09, g => {
      trio.forEach(d => {
        const rs = E.outBack(span(tg, d.popAt, d.popAt + 6));
        const pose = K.dancePose(d.rig, tg, { frenzy: 0.34, phase: d.ph, rate: 0.78, h: d.h, holdJerk: false });
        K.drawRig(g, d.rig, { x: d.x, y: d.y, h: d.h, flip: d.flip, redShoes: clamp(rs) }, pose, tg);
        const gk = Math.sin(clamp(span(tg, d.popAt, d.popAt + 14)) * Math.PI);
        if (gk > 0.02) {
          K.lightWash(g, d.x, d.y - 40, 220, 'crimson', 0.34 * gk);
          K.pinGlint(g, d.x - 55, d.y - 30, 48, gk * 0.90, true);
          K.pinGlint(g, d.x + 55, d.y - 30, 48, gk * 0.90, true);
        }
      });
    });

    const vot = K.fgProp('fgVotive', 4, 0.88);
    const cen = K.fgProp('fgCenser', 4, 0.84);
    const rck = K.fgProp('fgRock', 7, 0.68);
    WA.plane(g, cam, 1.24, g => {
      if (cen) {
        const sw = 4.2 * Math.sin((tg / FPS) * 1.4 + 0.7);
        cut(g, cen, 955, -55, 840, { ay: 0, rot: sw, shadow: false, alpha: 0.90 });
      }
      if (vot) {
        cut(g, vot, 115, 2075, 580, { ay: 1, shadow: false, alpha: 0.92 });
        K.lightWash(g, 130, 1620, 460, 'warm', 0.28 * flicker(tg / FPS, 39, 0.09));
      }
    });
    if (rck) {
      WA.plane(g, cam, 1.28, g => {
        cut(g, rck, -175, 2120, 2400, { ay: 1, shadow: false, alpha: 0.88 });
        cut(g, rck, 1255, 2120, 2400, { ay: 1, flip: true, shadow: false, alpha: 0.88 });
      });
    }
  },
});

// ------------------------------------------------------------------ 13. SHOES: s19_shoes (1209..1250) on BG2
WA.set('SHOES', {
  shots: ['s19_shoes'],
  assets: {
    bg2: WA.BG.bg2,
    shoesPair: 'props/prop_red_shoes_pair.png',
    crosses: 'props/prop_wooden_crosses.png',
    asperg: 'props/prop_aspergillum.png',
    fgCandle: 'cutouts/fg_tallow_candle.png',
  },
  bounds: K.SURF,
  track: () => [
    [1209, 1.00, 0,   0, 0.0],
    [1250, 1.08, 0, -14, 0.0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg2', 3, 0.5);
    K.fgProp('fgCandle', 5, 0.84);
  },
  draw(g, tg, cam, S) {
    const s19 = S.f('s19'), crF = Math.round(S.b('crosses')); // 1225
    WA.BG.drawBG2(g, tg, cam, { lx: 540, ly: 960, lr: 880, la: 0.20, dark: 0.18 });

    const t12 = Math.floor(tg * 0.4);
    const tap = (t12 % 4 === 0) ? -10 : (t12 % 4 === 2) ? -6 : 0;
    const tilt = (t12 % 4 === 0) ? -2.2 : (t12 % 4 === 2) ? 2.2 : 0;

    WA.plane(g, cam, 1.08, g => {
      // Subtle warm + crimson ground halo making the painted red leather glow
      K.lightWash(g, 515, 1060, 540, 'crimson', 0.16 * flicker(tg / FPS, 43, 0.06));
      K.contactShadow(g, 515, 1360, 590, 0.72);
      if (A.shoesPair) {
        cut(g, A.shoesPair, 515, 1060 + tap, 620, { ay: 0.5, rot: tilt, shadow: false });
      }

      // Aspergillum dipping gently from upper-left + falling holy-water droplets!
      if (A.asperg) {
        const dip = 6 * Math.sin((tg - s19) * 0.22);
        cut(g, A.asperg, 200, 625, 420, { ay: 0.5, rot: 22 + dip, shadow: false, alpha: 0.92 });
        // 12-fps glistening holy-water droplets falling over the shoes
        const lt = (tg - s19) / FPS;
        for (let i = 0; i < 8; i++) {
          const ph = ((lt * 1.15 + hash(i * 4.3)) % 1);
          const dx = 270 + ph * 220 + (hash(i * 7.1) - 0.5) * 90;
          const dy = 520 + ph * ph * 560;
          const da = Math.sin(ph * Math.PI) * 0.85;
          if (da > 0.05) K.pinGlint(g, dx, dy, 16 + hash(i * 2.9) * 12, da, false);
        }
      }

      // Bundle of little wooden crosses popping smoothly in on crosses@1225 (cleanly separated from shoes)!
      if (tg >= crF - 4 && A.crosses) {
        const ck = E.outBack(span(tg, crF - 4, crF + 7));
        const sway = 3.2 * Math.sin((tg - crF) * 0.16);
        const cx = 815, cy = 600 - (1 - ck) * 60;
        K.contactShadow(g, cx, cy + 200, 300 * ck, 0.55 * clamp(ck));
        cut(g, A.crosses, cx, cy, 415 * clamp(ck, 0.2, 1.08), { ay: 0.5, rot: -4 + sway, alpha: clamp(ck), shadow: false });
      }
    });

    const cd = K.fgProp('fgCandle', 5, 0.84);
    if (cd) {
      WA.plane(g, cam, 1.22, g => {
        cut(g, cd, 96, 2055, 500, { ay: 1, flip: true, shadow: false, alpha: 0.90 });
        K.lightWash(g, 114, 1625, 400, 'warm', 0.20 * flicker(tg / FPS, 44, 0.08));
      });
    }
  },
});

// ------------------------------------------------------------------ 14. FADED: s20_faded (1250..1309)
const CROWD_S20 = [
  { rig: 'dancer_a', x: 225, y: 1560, h: 860, ph: 0, flip: false },
  { rig: 'dancer_b', x: 425, y: 1500, h: 800, ph: 2, flip: true  },
  { rig: 'dancer_c', x: 665, y: 1515, h: 820, ph: 4, flip: false },
  { rig: 'troffea',  x: 540, y: 1710, h: 1020, ph: 1, flip: false },
  { rig: 'dancer_a', x: 845, y: 1620, h: 920, ph: 3, flip: true  },
  { rig: 'dancer_c', x: 315, y: 1740, h: 1040, ph: 5, flip: false },
];

WA.set('FADED', {
  shots: ['s20_faded'],
  assets: Object.assign({
    lane: WA.PLATES.lane,
    fgEave: 'cutouts/fg_timber_eave.png',
    fgWheel: 'cutouts/fg_broken_cart_wheel.png',
    fgStraw: 'cutouts/fg_cobble_straw_edge.png',
  }, K.rigAssets(['troffea', 'dancer_a', 'dancer_b', 'dancer_c'])),
  bounds: K.PLATE,
  track: () => [
    [1250, 1.12, 0, 145, 0.0],
    [1309, 1.00, 0, 130, 0.0, 'cubicOut'],
  ],
  prepare() {
    K.plateBlur('lane', 2.5, 0.5);
    K.bakeCrowdBank(['dancer_a', 'dancer_b', 'dancer_c', 'troffea']);
    K.fgProp('fgEave', 6, 0.66);
    K.fgProp('fgWheel', 5, 0.72);
    K.fgProp('fgStraw', 5, 0.70);
  },
  draw(g, tg, cam, S) {
    const s20 = S.f('s20'), fadF = S.b('faded'); // 1284
    // Shift lane plate UP (-260 px) so the cobble street rises right under all 6 slowing dancers!
    WA.PLATES.drawLane(g, tg, cam, { cold: true, coldA: 0.34, torch: 0.16, yOff: -260 });
    WA.plane(g, cam, 0.96, g => K.fogGroundBack(g, tg, 0.84, false));

    // Decelerating integrated step phase: dancers slow smoothly from brisk -> halt by faded@1284!
    const u = clamp((tg - s20) / Math.max(1, fadF - s20));
    const stepIntegral = (fadF - s20) * 0.4 * (u - 0.46 * u * u); // smoothly reaches 0 speed at u=1!
    const fadeOutA = mix(0.92, 0.58, smooth(fadF - 4, S.e('s20'), tg));

    WA.plane(g, cam, 1.05, g => {
      CROWD_S20.forEach(d => {
        const k = Math.floor(stepIntegral + d.ph) % 6;
        K.drawCrowdSprite(g, d.rig, k, 'cold', { x: d.x, y: d.y, h: d.h, flip: d.flip, alpha: fadeOutA });
      });
    });

    const eave = K.fgProp('fgEave', 6, 0.66);
    const whl  = K.fgProp('fgWheel', 5, 0.72);
    const stw  = K.fgProp('fgStraw', 5, 0.70);
    WA.plane(g, cam, 1.24, g => {
      if (eave) cut(g, eave, -85, 35, 480, { ax: 0, ay: 0, shadow: false, alpha: 0.84 });
      if (whl)  cut(g, whl, 1085, 2210, 480, { ax: 0.86, ay: 1, shadow: false, alpha: 0.84 });
      if (stw)  cut(g, stw, 540, 2215, 300, { ax: 0.5, ay: 1, shadow: false, alpha: 0.78 });
    });
  },
});

// ------------------------------------------------------------------ 15. DEATH: s21_death (1309..1385) on BG1 Cold
WA.set('DEATH', {
  shots: ['s21_death'],
  assets: Object.assign({
    bg1: WA.BG.bg1,
    fgCandle: 'cutouts/fg_tallow_candle.png',
  }, K.rigAssets(['troffea'])),
  bounds: K.SURF,
  track: () => [
    [1309, 1.02, 0,   0, 0.0],
    [1385, 1.09, 0, -16, 0.0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
    WA.graded('bg1', 'cold');
    K.prebakeRigGrade('troffea', 'cold');
    K.rimLight('rig_troffea_body', false);
    K.fgProp('fgCandle', 5, 0.72);
  },
  draw(g, tg, cam, S) {
    const s21 = S.f('s21'), dthF = S.b('death'); // 1369
    const sagMore = smooth(s21 + 10, dthF + 12, tg);

    WA.BG.drawBG1(g, tg, cam, { cold: true, lx: 540, ly: 760, lr: 820, la: mix(0.18, 0.09, sagMore), dark: 0.42 });

    // Exhausted Troffea rig in cold sag mode (head bowed, arms drooping, NO blood/death on screen)
    const fh = 1660;
    const pose = K.dancePose('troffea', tg, { sag: true, h: fh });
    pose.body.dy += sagMore * 44;
    pose.parts.head.rot += sagMore * 3.8;

    WA.plane(g, cam, 1.06, g => {
      K.lightWash(g, 540, 820, 620, 'cool', 0.16 * (1 - sagMore * 0.35));
      K.drawRig(g, 'troffea', { x: 540, y: 2070, h: fh, grade: 'cold', rim: 'cool' }, pose, tg);
    });

    // Tallow candle shrinking softly without ever going completely out
    const cd = K.fgProp('fgCandle', 5, 0.72);
    if (cd) {
      WA.plane(g, cam, 1.22, g => {
        const flameA = mix(0.95, 0.34, sagMore);
        cut(g, cd, 965, 2070, 560, { ay: 1, shadow: false, alpha: 0.88 });
        K.lightWash(g, 950, 1590, 420 * mix(1, 0.62, sagMore), 'warm', 0.24 * flameA * flicker(tg / FPS, 47, 0.11));
      });
    }
  },
});

// ------------------------------------------------------------------ 16. RECORD: s22_record (1385..1457) on BG2
WA.set('RECORD', {
  shots: ['s22_record'],
  assets: {
    bg2: WA.BG.bg2,
    ledger: 'props/prop_council_ledger.png',
    fgQuill: 'cutouts/fg_quill_inkwell.png',
    fgCandle: 'cutouts/fg_tallow_candle.png',
  },
  bounds: K.SURF,
  track: () => [
    [1385, 1.00, -18, 0, 0.0],
    [1457, 1.06,  24, 0, 0.0, 'linear'],
  ],
  prepare(IMG) {
    K.plateBlur('bg2', 3, 0.5);
    K.fgProp('fgQuill', 4, 0.86);
    K.fgProp('fgCandle', 5, 0.84);
    // Rotate open council ledger +90° CW so spine is vertical, ribbon hangs down, and writing reads horizontally L->R;
    // slightly dim once at ready so captions at y=1500 & loupe contrast pop!
    if (IMG.ledger) {
      const im = IMG.ledger, cw = im.height, ch = im.width;
      const c = canvas(cw, ch), g = c.getContext('2d');
      g.filter = 'brightness(0.76) contrast(1.06)';
      g.translate(cw, 0);
      g.rotate(Math.PI / 2);
      g.drawImage(im, 0, 0);
      g.filter = 'none';
      this._dimLedger = c;
    }
  },
  draw(g, tg, cam, S) {
    const s22 = S.f('s22'), e22 = S.e('s22');
    WA.BG.drawBG2(g, tg, cam, { lx: 460, ly: 580, lr: 940, la: 0.20, dark: 0.15 });

    const led = this._dimLedger || A.ledger;
    const drawLedger = gg => {
      if (led) cut(gg, led, 540, 965, 740, { ay: 0.5, rot: -1.4, shadow: false });
    };

    WA.plane(g, cam, 1.08, g => {
      K.contactShadow(g, 540, 1345, 920, 0.70);
      drawLedger(g);

      // Antique brass magnifier loupe scanning L->R across the open two-page 1518 council ledger — finding no death count!
      const lk = E.cubicInOut(span(tg, s22 + 4, e22 - 8));
      const lx = mix(295, 770, lk);
      const ly = mix(855, 1020, lk) + Math.sin(lk * Math.PI * 2) * 32;
      const inA = smooth(s22, s22 + 10, tg);
      K.drawLoupe(g, lx, ly, 148, drawLedger, { zoom: 1.42, alpha: inA, angle: 38, tg });
    });

    const cd = K.fgProp('fgCandle', 5, 0.84);
    const ql = K.fgProp('fgQuill', 4, 0.86);
    WA.plane(g, cam, 1.22, g => {
      if (cd) {
        cut(g, cd, 96, 2050, 490, { ay: 1, flip: true, shadow: false, alpha: 0.90 });
        K.lightWash(g, 114, 1620, 400, 'warm', 0.22 * flicker(tg / FPS, 50, 0.08));
      }
      if (ql) cut(g, ql, 920, 1935, 430, { ay: 1, shadow: false, alpha: 0.90 });
    });
  },
});
})();

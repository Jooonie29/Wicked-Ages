// W1 — Shared BG/Plate drawers + Act I (f0..547):
//   LANE   (s01_lane f0..61, s02_did f61..91)         — single-rig Troffea dolly zoom on dusk lane
//   YEAR   (s03_year f91..194)                        — JULY 1518 STRASBOURG on BG1 + candle & quill
//   STREET (s04_street f194..247, s05_dance f247..294)— Troffea steps out, starts first stomps
//   BUST   (s06_bust f294..423)                       — close bust on BG1, day/night light cycle, DAY 1->6 odometer
//   CROWD  (s07_dozens f423..477, s08_crowd f477..547)— market square crowd grows from dozens to hundreds
(function () {
'use strict';
const { W, H, FPS, E, DEG, clamp, mix, span, smooth, hash, flicker, h12, sin12, cut, IMG: A } = WA;
const K = WA.K;

// ---------------------------------------------------------------- Shared BG1 / BG2 surface drawers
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
      K.fill(g, o.cold ? '#0b121c' : '#080605', o.dark ?? (o.cold ? 0.36 : 0.34));
      K.lightWash(g, o.lx ?? 540, o.ly ?? 760, o.lr ?? 820, o.cold ? 'cool' : 'warm', (o.la ?? 0.14) * flicker(tg / FPS, 41, 0.05));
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
      K.lightWash(g, o.lx ?? 340, o.ly ?? 520, o.lr ?? 920, o.cold ? 'cool' : 'warm', (o.la ?? 0.22) * flicker(tg / FPS, 42, 0.05));
    });
  },
};

// ---------------------------------------------------------------- Shared Plate drawers with exact lantern coordinates
WA.PLATES = {
  lane:      'plates/plate_lane_dusk.jpg',
  market:    'plates/plate_market_square.jpg',
  guildhall: 'plates/plate_guildhall_interior.jpg',
  shrine:    'plates/plate_shrine_chapel.jpg',

  drawLane(g, tg, cam, o = {}) {
    WA.plane(g, cam, 1, g => {
      const yOff = o.yOff || 0;
      const sc = yOff < 0 ? 1 + Math.abs(yOff) / 2200 : 1;
      const rw = (K.PLATE[2] - K.PLATE[0]) * sc;
      const rh = (K.PLATE[3] - K.PLATE[1]) * sc;
      const cx = (K.PLATE[0] + K.PLATE[2]) * 0.5;
      const R = yOff
        ? [cx - rw * 0.5, K.PLATE[1] + yOff, cx + rw * 0.5, K.PLATE[1] + yOff + rh]
        : K.PLATE;
      K.plate(g, K.plateBlur('lane', o.sigma ?? 2.5, 0.5) || A.lane, R);
      const kind = o.cold ? 'cool' : 'warm';
      const [lx, ly] = K.pp(0.058, 0.505, R);
      const [rx, ry] = K.pp(0.942, 0.525, R);
      K.lightWash(g, lx, ly, 560, kind, (o.torch ?? 0.24) * flicker(tg / FPS, 1, 0.08));
      K.lightWash(g, rx, ry, 560, kind, (o.torch ?? 0.24) * flicker(tg / FPS, 2, 0.08));
      if (o.cold) {
        K.fill(g, '#0a1422', o.coldA ?? 0.30);
        K.lightWash(g, 540, 320, 780, 'cool', 0.16);
      } else if (o.dark) {
        K.fill(g, '#070504', o.dark);
      }
    });
  },

  drawMarket(g, tg, cam, o = {}) {
    WA.plane(g, cam, 1, g => {
      K.plate(g, K.plateBlur('market', o.sigma ?? 2.5, 0.5) || A.market, K.PLATE);
      const kind = o.cold ? 'cool' : 'warm';
      const [lx, ly] = K.pp(0.088, 0.440);
      const [rx, ry] = K.pp(0.915, 0.445);
      K.lightWash(g, lx, ly, 580, kind, (o.torch ?? 0.26) * flicker(tg / FPS, 3, 0.09));
      K.lightWash(g, rx, ry, 580, kind, (o.torch ?? 0.26) * flicker(tg / FPS, 4, 0.09));
      if (o.cold) {
        K.fill(g, '#0a1422', o.coldA ?? 0.34);
        K.lightWash(g, 540, 420, 920, 'cool', 0.18);
      } else if (o.dark) {
        K.fill(g, '#070504', o.dark);
      }
    });
  },

  drawGuildhall(g, tg, cam, o = {}) {
    WA.plane(g, cam, 1, g => {
      K.plate(g, K.plateBlur('guildhall', o.sigma ?? 2.5, 0.5) || A.guildhall, K.PLATE);
      const [lx, ly] = K.pp(0.075, 0.440);
      const [rx, ry] = K.pp(0.925, 0.440);
      K.lightWash(g, lx, ly, 600, 'warm', (o.torch ?? 0.26) * flicker(tg / FPS, 5, 0.08));
      K.lightWash(g, rx, ry, 600, 'warm', (o.torch ?? 0.26) * flicker(tg / FPS, 6, 0.08));
      if (o.dark) K.fill(g, '#070504', o.dark);
    });
  },

  drawShrine(g, tg, cam, o = {}) {
    WA.plane(g, cam, 1, g => {
      K.plate(g, K.plateBlur('shrine', o.sigma ?? 2.5, 0.5) || A.shrine, K.PLATE);
      const [rx, ry] = K.pp(0.848, 0.390);
      K.lightWash(g, rx, ry, 640, 'warm', (o.torch ?? 0.30) * flicker(tg / FPS, 7, 0.09));
      if (o.dark) K.fill(g, '#070504', o.dark);
    });
  },
};

// Shared deterministic crowd specification generator (back-to-front rows with rack focus & round-robin costume diversity)
WA.CROWD_SPEC = function buildCrowd(rows) {
  const defaultRigs = ['dancer_a', 'dancer_b', 'dancer_c', 'troffea'];
  const out = [];
  rows.forEach((row, ri) => {
    const pool = row.rigs || defaultRigs;
    const startIdx = Math.floor(hash((ri + 1) * 19.3 + (row.seed || 0) * 7.1) * pool.length);
    for (let i = 0; i < row.n; i++) {
      const seed = (ri + 1) * 97 + (i + 1) * 31.7 + (row.seed || 0);
      const u = row.n === 1 ? 0.5 : i / (row.n - 1);
      const jitterX = (hash(seed * 1.3) - 0.5) * (row.jx ?? 54);
      const jitterY = (hash(seed * 2.7) - 0.5) * (row.jy ?? 26);
      const x = mix(row.x0, row.x1, u) + jitterX;
      const y = row.y + jitterY;
      const h = row.h * mix(0.90, 1.10, hash(seed * 4.1));
      const rig = pool[(startIdx + i) % pool.length];
      out.push({
        rig, x, y, h,
        variant: row.variant || 'sharp',
        d: row.d ?? 1.06,
        flip: hash(seed * 7.3) > 0.5,
        phase: Math.floor(hash(seed * 11.1) * 6),
        rate: mix(0.88, 1.12, hash(seed * 13.7)),
        enterF: row.enterF ? mix(row.enterF[0], row.enterF[1], hash(seed * 17.3)) : 0,
        seed,
      });
    }
  });
  return out;
};

// ------------------------------------------------------------------ 1. LANE: s01_lane (0..61) + s02_did (61..91)
WA.set('LANE', {
  shots: ['s01_lane', 's02_did'],
  assets: Object.assign({
    lane: WA.PLATES.lane,
    fgLantern: 'cutouts/fg_hanging_lantern.png',
    fgEave: 'cutouts/fg_timber_eave.png',
  }, K.rigAssets(['troffea'])),
  bounds: K.PLATE,
  track: () => [
    // One continuous uninterrupted dolly push-in across s01 -> s02 (zero mid-zoom velocity pause!)
    [0,  1.02,  0,  95,  0.0],
    [91, 1.26, 12,   0, -0.4, 'cubicInOut'],
  ],
  prepare() {
    K.plateBlur('lane', 2.5, 0.5);
    K.rimLight('rig_troffea_body', true);
    K.fgProp('fgLantern', 4, 0.88);
    K.fgProp('fgEave', 6, 0.72);
  },
  draw(g, tg, cam) {
    const dimOut = smooth(84, 91, tg) * 0.22;
    WA.PLATES.drawLane(g, tg, cam, { dark: 0.06 + dimOut, torch: 0.24 });

    WA.plane(g, cam, 0.95, g => K.fogGroundBack(g, tg, 0.72, true));

    // ONE SINGLE articulated Troffea rig zooming smoothly h: 820 -> 1180 -> 1560 (centered eye-line, ZERO size swap!)
    const k1 = E.cubicInOut(span(tg, 6, 61));
    const k2 = E.cubicInOut(span(tg, 61, 86));
    const fh = mix(mix(820, 1180, k1), 1560, k2);
    const fy = mix(mix(1540, 1780, k1), 1960, k2);
    const frenzy = mix(0.32, 0.58, span(tg, 8, 86));
    const pose = K.dancePose('troffea', tg, { frenzy, rate: 0.95, h: fh });

    WA.plane(g, cam, 1.08, g => {
      // Lantern rim halo behind Troffea
      K.lightWash(g, 540, fy - fh * 0.62, mix(360, 680, k1 * 0.6 + k2 * 0.4), 'warm', mix(0.14, 0.26, k1) * flicker(tg / FPS, 10, 0.07));
      K.drawRig(g, 'troffea', { x: 540, y: fy, h: fh, rim: k1 > 0.25 ? 'warm' : null }, pose, tg);
      // Cobble dust puffs on stomps
      if (pose.stompL) K.dustPuff(g, 540 - fh * 0.14, fy - 6, fh * 0.09, 0.40);
      if (pose.stompR) K.dustPuff(g, 540 + fh * 0.14, fy - 6, fh * 0.09, 0.40);
      // Distance atmosphere veil lifting smoothly as camera moves close
      const hazeA = (1 - k1 * 0.75 - k2 * 0.25) * 0.32;
      if (hazeA > 0.01) K.inkPool(g, 540, fy - fh * 0.48, fh * 0.36, fh * 0.52, hazeA);
    });

    // Foreground depth props: timber eave upper-right + pendulum hanging lantern upper-left
    const eave = K.fgProp('fgEave', 6, 0.72);
    if (eave) {
      WA.plane(g, cam, 1.24, g => {
        cut(g, eave, 1180, -35, 520, { ax: 1, ay: 0, flip: true, shadow: false, alpha: 0.90 });
      });
    }
    const lan = K.fgProp('fgLantern', 4, 0.88);
    if (lan) {
      WA.plane(g, cam, 1.26, g => {
        const swing = 3.4 * Math.sin((tg / FPS) * 1.55 + 0.5);
        const lx = mix(118, 42, k1 * 0.7 + k2 * 0.3);
        const ly = mix(-40, -145, k1 * 0.6 + k2 * 0.4);
        cut(g, lan, lx, ly, 760, { ax: 0.38, ay: 0, rot: swing, shadow: false, alpha: 0.92 });
        K.lightWash(g, lx + 55, ly + 520, 440, 'warm', 0.24 * flicker(tg / FPS, 12, 0.09));
      });
    }
  },
});

// ------------------------------------------------------------------ 2. YEAR: s03_year (91..194) on BG1 Dark Umber
WA.set('YEAR', {
  shots: ['s03_year'],
  assets: {
    bg1: WA.BG.bg1,
    fgCandle: 'cutouts/fg_tallow_candle.png',
    fgQuill: 'cutouts/fg_quill_inkwell.png',
  },
  bounds: K.SURF,
  track: () => [
    [91,  1.15, 0, 0, 0],
    [120, 1.04, 0, 0, 0, 'expoOut'],
    [194, 1.00, 0, 0, 0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
    K.fgProp('fgCandle', 6, 0.84);
    K.fgProp('fgQuill', 5, 0.82);
  },
  draw(g, tg, cam) {
    WA.BG.drawBG1(g, tg, cam, { lx: 540, ly: 900, lr: 900, la: 0.18 });
    const cd = K.fgProp('fgCandle', 6, 0.84);
    const ql = K.fgProp('fgQuill', 5, 0.82);
    WA.plane(g, cam, 1.22, g => {
      if (cd) {
        cut(g, cd, 965, 2070, 620, { ay: 1, shadow: false, alpha: 0.90 });
        K.lightWash(g, 950, 1525, 480, 'warm', 0.24 * flicker(tg / FPS, 13, 0.08));
      }
      if (ql) {
        cut(g, ql, 120, 2010, 460, { ay: 1, flip: true, shadow: false, alpha: 0.86 });
      }
    });
  },
});

// ------------------------------------------------------------------ 3. STREET: s04_street (194..247) + s05_dance (247..294)
WA.set('STREET', {
  shots: ['s04_street', 's05_dance'],
  assets: Object.assign({
    lane: WA.PLATES.lane,
    fgEave: 'cutouts/fg_timber_eave.png',
    fgSign: 'cutouts/fg_iron_shop_sign.png',
    fgBarrels: 'cutouts/fg_barrel_crates.png',
    fgStraw: 'cutouts/fg_cobble_straw_edge.png',
  }, K.rigAssets(['troffea'])),
  bounds: K.PLATE,
  track: () => [
    // Single uninterrupted glide from Troffea stepping out (s04) into her first stomps (s05) — zero f247 hitch!
    [194, 1.04, -20, 110,  0.0],
    [294, 1.20,   0,  25,  0.2, 'easeInOut'],
  ],
  prepare() {
    K.plateBlur('lane', 2.5, 0.5);
    K.rimLight('rig_troffea_body', true);
    K.fgProp('fgEave', 6, 0.72);
    K.fgProp('fgSign', 4, 0.82);
    K.fgProp('fgBarrels', 5, 0.78);
    K.fgProp('fgStraw', 5, 0.75);
  },
  draw(g, tg, cam, S) {
    const s05 = S.f('s05'), danceF = S.b('dance');
    WA.PLATES.drawLane(g, tg, cam, { dark: 0.06, torch: 0.24, yOff: -140 });
    WA.plane(g, cam, 0.95, g => K.fogGroundBack(g, tg, 0.65, true));

    // s04: Troffea drifts out from left in blank walk; s05: pushes closer and breaks into compulsive dance at `dance@272`!
    const stepK = E.cubicOut(span(tg, 198, 245));
    const pushK = E.cubicInOut(span(tg, s05 - 6, s05 + 24));
    const tx = mix(240, 540, stepK);
    const th = mix(mix(1140, 1280, stepK), 1500, pushK);
    const ty = mix(mix(1740, 1820, stepK), 1940, pushK);

    const dancing = tg >= danceF - 4;
    const frenzy = dancing ? mix(0.18, 0.76, E.outQuad(span(tg, danceF - 4, danceF + 14))) : 0;
    const pose = dancing
      ? K.dancePose('troffea', tg, { frenzy, rate: 1.0, h: th })
      : K.dancePose('troffea', tg, { walk: true, rate: 0.75, h: th });

    WA.plane(g, cam, 1.08, g => {
      K.lightWash(g, tx, ty - th * 0.60, 560, 'warm', 0.22 * flicker(tg / FPS, 15, 0.07));
      K.drawRig(g, 'troffea', { x: tx, y: ty, h: th, rim: 'warm' }, pose, tg);
      if (dancing && pose.stompL) K.dustPuff(g, tx - th * 0.14, ty - 6, th * 0.10, 0.52 * frenzy);
      if (dancing && pose.stompR) K.dustPuff(g, tx + th * 0.14, ty - 6, th * 0.10, 0.52 * frenzy);
    });

    // Foreground depth props framing the cobbled lane
    const eave = K.fgProp('fgEave', 6, 0.72);
    const sign = K.fgProp('fgSign', 4, 0.82);
    const bar  = K.fgProp('fgBarrels', 5, 0.78);
    const stw  = K.fgProp('fgStraw', 5, 0.75);
    WA.plane(g, cam, 1.24, g => {
      if (eave) cut(g, eave, -80, -35, 500, { ax: 0, ay: 0, shadow: false, alpha: 0.88 });
      if (sign) {
        const sw = 2.6 * Math.sin((tg / FPS) * 1.4 + 0.8);
        cut(g, sign, 1100, 130, 620, { ax: 0.88, ay: 0.15, flip: true, rot: sw, shadow: false, alpha: 0.90 });
      }
      if (bar) cut(g, bar, -35, 2060, 560, { ax: 0.18, ay: 1, shadow: false, alpha: 0.90 });
      if (stw) cut(g, stw, 600, 2055, 340, { ax: 0.5, ay: 1, shadow: false, alpha: 0.85 });
    });
  },
});

// ------------------------------------------------------------------ 4. BUST: s06_bust (294..423) on BG1 Dark Umber
WA.set('BUST', {
  shots: ['s06_bust'],
  assets: Object.assign({
    bg1: WA.BG.bg1,
    fgCandle: 'cutouts/fg_tallow_candle.png',
  }, K.rigAssets(['troffea'])),
  bounds: K.SURF,
  track: () => [
    [294, 1.00, 0,   0,  0.0],
    [423, 1.06, 0, -14, -0.2, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
    K.rimLight('rig_troffea_body', true);
    K.rimLight('rig_troffea_body', false);
    K.fgProp('fgCandle', 5, 0.82);
  },
  draw(g, tg, cam) {
    // Day -> night -> dawn lighting cycle across f300..418 (warm amber -> cold blue night -> warm dawn!)
    const nightWave = Math.sin(span(tg, 315, 405) * Math.PI);
    const coolK = smooth(0.15, 0.85, nightWave);

    WA.BG.drawBG1(g, tg, cam, { lx: 540, ly: 820, lr: 880, la: mix(0.20, 0.10, coolK) });
    if (coolK > 0.02) {
      WA.plane(g, cam, 1.01, g => {
        K.fill(g, '#091524', 0.34 * coolK);
        K.lightWash(g, 760, 580, 740, 'cool', 0.26 * coolK);
      });
    }

    // Centered portrait framing of live Troffea rig; glides smoothly down slightly ahead of DAY 1->6 so they never touch!
    const odoDrop = E.cubicOut(span(tg, 366, 382));
    const odoIn = E.cubicOut(span(tg, 372, 386));
    const fh = mix(2120, 2040, odoDrop);
    const fy = mix(2340, 2640, odoDrop);
    const pose = K.dancePose('troffea', tg, { frenzy: 0.44, rate: 0.92, h: fh });

    WA.plane(g, cam, 1.06, g => {
      K.lightWash(g, 540, mix(650, 860, odoDrop), 680, coolK > 0.5 ? 'cool' : 'warm', 0.22 * flicker(tg / FPS, 18, 0.06));
      K.drawRig(g, 'troffea', { x: 540, y: fy, h: fh, shadow: false, rim: coolK > 0.5 ? 'cool' : 'warm' }, pose, tg);
    });

    // Brass mechanical odometer rolling DAY 1 -> DAY 6 cleanly above Troffea's lowered head
    if (tg >= 372) {
      WA.plane(g, cam, 1.12, g => {
        g.save();
        g.globalAlpha = odoIn;
        const oy = mix(240, 395, odoIn);
        K.brassOdometer(g, ['DAY 1', 'DAY 2', 'DAY 3', 'DAY 4', 'DAY 5', 'DAY 6'], 540, oy, tg, 381, 417, {
          w: 600, h: 210, font: WA.F.sc(118), lineH: 152, dy: 6,
        });
        g.restore();
      });
    }

    const cd = K.fgProp('fgCandle', 5, 0.82);
    if (cd) {
      WA.plane(g, cam, 1.22, g => {
        cut(g, cd, 96, 2060, 520, { ay: 1, flip: true, shadow: false, alpha: 0.90 });
        K.lightWash(g, 112, 1615, 420, coolK > 0.55 ? 'cool' : 'warm', 0.20 * flicker(tg / FPS, 19, 0.08));
      });
    }
  },
});

// ------------------------------------------------------------------ 5. CROWD: s07_dozens (423..477) + s08_crowd (477..547)
const CROWD_S78 = WA.CROWD_SPEC([
  // Far rack-focus row (enters in s08) — sized & grounded cleanly into upper-middle eye-line
  { n: 6, x0: 110, x1: 970, y: 1470, h: 740, variant: 'far',   d: 1.02, jx: 40, jy: 20, enterF: [472, 505], seed: 1 },
  // Mid row (part enters late s07, fills in s08)
  { n: 5, x0: 95,  x1: 985, y: 1645, h: 980, variant: 'dim',   d: 1.05, jx: 46, jy: 22, enterF: [446, 492], seed: 2 },
  // Front-side dancers joining Troffea in s07
  { n: 4, x0: 110, x1: 970, y: 1850, h: 1220, variant: 'sharp', d: 1.09, jx: 34, jy: 18, enterF: [425, 456], seed: 3, rigs: ['dancer_a', 'dancer_b', 'dancer_c', 'dancer_a'] },
]);

WA.set('CROWD', {
  shots: ['s07_dozens', 's08_crowd'],
  assets: Object.assign({
    market: WA.PLATES.market,
    farRow: 'cutouts/cut_crowd_far_row.png',
    bystanders: 'cutouts/fg_bystanders_reburial.png',
    fgStraw: 'cutouts/fg_cobble_straw_edge.png',
    fgEave: 'cutouts/fg_timber_eave.png',
  }, K.rigAssets(['troffea', 'dancer_a', 'dancer_b', 'dancer_c'])),
  bounds: K.PLATE,
  track: () => [
    // R2 single continuous smooth pull-out across s07 -> s08 (zero f477 pause!)
    [423, 1.16, 0, 120,  0.0],
    [547, 0.98, 0, 150, -0.3, 'cubicInOut'],
  ],
  prepare() {
    K.plateBlur('market', 2.5, 0.5);
    K.bakeCrowdBank(['dancer_a', 'dancer_b', 'dancer_c', 'troffea']);
    K.fgProp('farRow', 6, 0.52);
    K.fgProp('bystanders', 9, 0.48);
    K.fgProp('fgStraw', 5, 0.72);
    K.fgProp('fgEave', 6, 0.70);
  },
  draw(g, tg, cam, S) {
    const s08 = S.f('s08');
    WA.PLATES.drawMarket(g, tg, cam, { dark: 0.08, torch: 0.25 });

    // Distant far-row horizon crowd emerging during s08 pull-out!
    const farIm = K.fgProp('farRow', 6, 0.52);
    const farA = smooth(s08 - 6, s08 + 20, tg);
    if (farIm && farA > 0.01) {
      WA.plane(g, cam, 1.01, g => {
        const bob = 4 * Math.abs(sin12(h12(tg), 1.6));
        cut(g, farIm, 340, 1340 - bob, 370, { shadow: false, alpha: 0.82 * farA });
        cut(g, farIm, 760, 1345 - bob * 0.8, 370, { flip: true, shadow: false, alpha: 0.82 * farA });
      });
    }

    WA.plane(g, cam, 0.96, g => K.fogGroundBack(g, tg, 0.65, true));

    // Draw back & mid crowd rows first
    const t12Base = tg * 0.4;
    CROWD_S78.forEach(c => {
      if (c.variant === 'sharp') return;
      const a = smooth(c.enterF, c.enterF + 12, tg);
      if (a <= 0.01) return;
      const k = Math.floor(t12Base * c.rate + c.phase) % 6;
      WA.plane(g, cam, c.d, g => {
        K.drawCrowdSprite(g, c.rig, k, c.variant, { x: c.x, y: c.y, h: c.h, flip: c.flip, alpha: a * 0.95 });
      });
    });

    // Center hero Frau Troffea flanked by front sharp crowd dancers!
    WA.plane(g, cam, 1.09, g => {
      CROWD_S78.forEach(c => {
        if (c.variant !== 'sharp') return;
        const a = smooth(c.enterF, c.enterF + 12, tg);
        if (a <= 0.01) return;
        // Keep a natural breathing lane around center Troffea
        const cx = Math.abs(c.x - 540) < 130 ? (c.x < 540 ? 290 : 790) : c.x;
        const k = Math.floor(t12Base * c.rate + c.phase) % 6;
        K.drawCrowdSprite(g, c.rig, k, 'sharp', { x: cx, y: c.y, h: c.h, flip: c.flip, alpha: a });
        if ((k === 0 || k === 3) && a > 0.7) K.dustPuff(g, cx, c.y - 6, 84, 0.34);
      });
      const pose = K.dancePose('troffea', tg, { frenzy: 0.96, rate: 1.02, h: 1340 });
      K.drawRig(g, 'troffea', { x: 540, y: 1920, h: 1340, rim: 'warm' }, pose, tg);
      if (pose.stompL || pose.stompR) K.dustPuff(g, 540, 1912, 110, 0.44);
    });

    // Spectator foreground (fg_bystanders_reburial allowed in S7, S8, S13, S16!): looming bokeh-blurred over-the-shoulder silhouettes
    const bys = K.fgProp('bystanders', 9, 0.48);
    const stw = K.fgProp('fgStraw', 5, 0.72);
    const eave = K.fgProp('fgEave', 6, 0.70);
    WA.plane(g, cam, 1.24, g => {
      if (eave) cut(g, eave, -85, -40, 460, { ax: 0, ay: 0, shadow: false, alpha: 0.84 });
      if (stw)  cut(g, stw, 540, 2170, 300, { ax: 0.5, ay: 1, shadow: false, alpha: 0.78 });
      if (bys) {
        const sway = 4 * Math.sin((tg / FPS) * 1.15);
        cut(g, bys, 605 + sway, 2280, 840, { ay: 1, shadow: false, alpha: 0.96 });
      }
    });
  },
});
})();

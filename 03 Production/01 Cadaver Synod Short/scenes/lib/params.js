// V2 tunables & continuity tables (SHOT_DESIGN_V2.md §1–§4).
(function () {
'use strict';
WA.P = {
  TEX: {
    // High-pass neutral-grey scanned halftone paper overlay + fine cinema micro-grain (sharp, zero fade!)
    grainTile: 256, grainA: 0.028,
    halftoneA: 0.34,
    fibreA: 0.0,
    cutA: 0,
    // §1.3: ONE uniform elliptical vignette across all 64.5 s
    vignette: { r0: 0.60, r1: 1.0, side: 0.77, top: 0.80, bottom: 0.53 },
  },
  GRADE: {
    whiteCap: 'rgb(236,230,220)',
    looks: {
      warm:    { hi: '#ffb560', hiA: 0.14, lo: 'rgb(10,8,7)',   moteScale: 1.45, fogWarm: 1.0 },
      neutral: { hi: '#ffd9a8', hiA: 0.07, lo: 'rgb(10,9,8)',   moteScale: 1.15, fogWarm: 0.55 },
      cold:    { hi: '#7fa2c4', hiA: 0.18, lo: 'rgb(7,9,11)',   moteScale: 0.65, fogWarm: 0.0 },
      night:   { hi: '#8aa6c8', hiA: 0.13, lo: 'rgb(6,8,10)',   moteScale: 0.80, fogWarm: 0.15 },
    },
  },
  // §2.1 & §4.1: Per-shot look & target mean luma Y (cross-faded 12 f across cuts; lumaBridge keeps |dY| <= 0.02)
  SHOT_META: {
    s01_hall:     { look: 'warm',    Y: 0.14 },
    s02_corpse:   { look: 'warm',    Y: 0.15 },
    s03_judges:   { look: 'warm',    Y: 0.15 },
    s04_year:     { look: 'warm',    Y: 0.12 },
    s05_portrait: { look: 'warm',    Y: 0.12 },
    s06_odometer: { look: 'warm',    Y: 0.12 },
    s07_stephen:  { look: 'neutral', Y: 0.13 },
    s08_exhume:   { look: 'night',   Y: 0.13 },
    s09_enthroned:{ look: 'warm',    Y: 0.15 },
    s10_trial:    { look: 'warm',    Y: 0.14 },
    s11_deacon:   { look: 'warm',    Y: 0.15 },
    s12_charges:  { look: 'neutral', Y: 0.10 },
    s13_porto:    { look: 'neutral', Y: 0.10 },
    s14_law:      { look: 'neutral', Y: 0.10 },
    s15_guilty:   { look: 'neutral', Y: 0.10 },
    s16_hand:     { look: 'neutral', Y: 0.10 },
    s17_cut:      { look: 'cold',    Y: 0.08 },
    s18_grave:    { look: 'night',   Y: 0.13 },
    s19_tiber:    { look: 'night',   Y: 0.12 },
    s20_monk:     { look: 'night',   Y: 0.14 },
    s21_collapse: { look: 'night',   Y: 0.12 },
    s22_outrage:  { look: 'cold',    Y: 0.09 },
    s23_prison:   { look: 'cold',    Y: 0.10 },
    s24_reburial: { look: 'warm',    Y: 0.18 },
    s25_banned:   { look: 'warm',    Y: 0.16 },
    s25b_legacy:  { look: 'warm',    Y: 0.14 },
    s26_end:      { look: 'warm',    Y: 0.10 },
  },
  CAM: { driftX: 5, driftY: 4, driftR: 0.22, mbMinPx: 2.2, mbMinZ: 0.0022, mbMinRot: 0.12 },

  // §3.2: Unified monotonic velocity-matched boundary table b00–b25b
  // v = [vx px/f, vy px/f, dlnS %/f, omega deg/f] (exit reaches v at cut; enter begins at EXACTLY v and decays to 0 — never reverses!)
  BND: {
    b00:  { cut: 0,    to: 's01_hall',     dev: 'fogreveal',   v: [0, 0, 0, 0],         pre: 0,  N: 24, sigma: 0 },
    b01:  { cut: 26,   to: 's02_corpse',   dev: 'internal',    v: [0, 0, 0.70, 0],      pre: 4,  N: 10, sigma: 8,  blurKind: 'radial' },
    b02:  { cut: 64,   to: 's03_judges',   dev: 'internal',    v: [38, 0, 0, 0],        pre: 4,  N: 8,  sigma: 14, blurKind: 'dirX' },
    b03:  { cut: 99,   to: 's04_year',     dev: 'pushblur',    v: [0, 0, 1.80, 0],      pre: 6,  N: 8,  sigma: 16, blurKind: 'radial' },
    b04:  { cut: 178,  to: 's05_portrait', dev: 'blurpull',    v: [0, 0, -1.40, -2.0],  pre: 8,  N: 10, sigma: 12, blurKind: 'gauss' },
    b05:  { cut: 222,  to: 's06_odometer', dev: 'internal',    v: [-42, 0, 0, 0],       pre: 4,  N: 8,  sigma: 14, blurKind: 'dirX' },
    b06:  { cut: 250,  to: 's07_stephen',  dev: 'rotwhip',     v: [-36, 0, 0.50, -6.5], pre: 6,  N: 6,  sigma: 24, blurKind: 'radial' },
    b07:  { cut: 286,  to: 's08_exhume',   dev: 'darkzoom',    v: [0, 0, 1.90, 0],      pre: 6,  N: 6,  sigma: 14, blurKind: 'radial', dip: 0.28 },
    b08:  { cut: 326,  to: 's09_enthroned',dev: 'vwhip',       v: [0, -76, 0, 0],       pre: 5,  N: 6,  sigma: 26, blurKind: 'dirY' },
    b09:  { cut: 443,  to: 's10_trial',    dev: 'smoke',       v: [0, 0, 2.20, 0],      pre: 6,  N: 8,  sigma: 20, blurKind: 'radial' },
    b10:  { cut: 496,  to: 's11_deacon',   dev: 'internal',    v: [-42, 0, 0.40, 0],    pre: 4,  N: 8,  sigma: 16, blurKind: 'dirX' },
    b11:  { cut: 554,  to: 's12_charges',  dev: 'rotwhip',     v: [-34, 0, 0, -6.0],    pre: 8,  N: 8,  sigma: 26, blurKind: 'radial' },
    b12:  { cut: 621,  to: 's13_porto',    dev: 'internal',    v: [0, -40, 0, 0],       pre: 4,  N: 8,  sigma: 14, blurKind: 'dirY' },
    b13:  { cut: 711,  to: 's14_law',      dev: 'internal',    v: [42, 0, 0, 0],        pre: 4,  N: 8,  sigma: 14, blurKind: 'dirX' },
    b14:  { cut: 786,  to: 's15_guilty',   dev: 'internal',    v: [0, 0, 1.10, 0],      pre: 3,  N: 6,  sigma: 7,  blurKind: 'radial' },
    b15:  { cut: 898,  to: 's16_hand',     dev: 'blurpull',    v: [0, 0, -1.10, -1.5],  pre: 8,  N: 10, sigma: 8,  blurKind: 'gauss' },
    b16:  { cut: 971,  to: 's17_cut',      dev: 'internal',    v: [0, 0, 0, 0],         pre: 0,  N: 8,  sigma: 0 },
    b17:  { cut: 1005, to: 's18_grave',    dev: 'rotwhip',     v: [-28, 0, 0, -6.0],    pre: 8,  N: 8,  sigma: 24, blurKind: 'radial' },
    b18:  { cut: 1051, to: 's19_tiber',    dev: 'vwhip',       v: [0, -68, 0, 0],       pre: 5,  N: 6,  sigma: 24, blurKind: 'dirY' },
    b19:  { cut: 1107, to: 's20_monk',     dev: 'smoke',       v: [-44, 0, 0, 0],       pre: 7,  N: 7,  sigma: 16, blurKind: 'dirX' },
    b20:  { cut: 1192, to: 's21_collapse', dev: 'darkzoom',    v: [0, 0, 1.85, 0],      pre: 6,  N: 6,  sigma: 14, blurKind: 'radial', dip: 0.28 },
    b21:  { cut: 1305, to: 's22_outrage',  dev: 'smoke',       v: [40, -10, 0, 0],      pre: 10, N: 10, sigma: 14, blurKind: 'dirX' },
    b22:  { cut: 1356, to: 's23_prison',   dev: 'smoke',       v: [0, 0, 1.85, 0],      pre: 6,  N: 8,  sigma: 18, blurKind: 'radial' },
    b23:  { cut: 1468, to: 's24_reburial', dev: 'rotwhip',     v: [-36, 0, 0, -7.5],    pre: 8,  N: 14, sigma: 28, blurKind: 'radial' },
    b24:  { cut: 1582, to: 's25_banned',   dev: 'lightmatch',  v: [0, 0, 0.30, 0],      pre: 8,  N: 8,  sigma: 0 },
    b25a: { cut: 1669, to: 's25b_legacy',  dev: 'blurpull',    v: [0, 0, -1.25, 0],     pre: 8,  N: 10, sigma: 10, blurKind: 'gauss' },
    b25b: { cut: 1812, to: 's26_end',      dev: 'boxcollapse', v: [0, 0, -2.80, 0],     pre: 6,  N: 6,  sigma: 10, blurKind: 'radial' },
  },

  // §2.3: Global continuous 6-fog photographic plate stack (Resource Boy plates in assets/fx/)
  FOG: {
    assets: {
      fogBillow:  'fx/fog_billow.jpg',
      fogVeil:    'fx/fog_veil.jpg',
      fogGround:  'fx/fog_ground.jpg',
      fogHorizon: 'fx/fog_horizon.jpg',
      fogWisps:   'fx/fog_wisps.jpg',
      fogSoft:    'fx/fog_soft.jpg',
    },
    // Continuous screen-space velocity (px/f) & placement band [y, h] + continuous alpha envelope [[tg, alpha], ...]
    layers: {
      fogSoft: {
        drift: [-0.12, -0.05], y: -120, h: 2160,
        keys: [[0, 0.03], [95, 0.03], [105, 0.02], [244, 0.02], [254, 0.03], [548, 0.03], [560, 0.02],
               [998, 0.02], [1010, 0.03], [1298, 0.03], [1312, 0.02], [1350, 0.02], [1362, 0.03],
               [1576, 0.03], [1588, 0.02], [1662, 0.02], [1676, 0.03], [1806, 0.03], [1820, 0.02], [1934, 0.02]],
      },
      fogGround: {
        drift: [-0.60, 0], y: 1120, h: 920,
        keys: [[0, 0.0], [10, 0.20], [26, 0.28], [91, 0.28], [104, 0.0], [244, 0.0], [254, 0.22],
               [284, 0.22], [294, 0.30], [326, 0.28], [443, 0.24], [546, 0.24], [560, 0.0],
               [996, 0.0], [1008, 0.32], [1046, 0.32], [1058, 0.0], [1102, 0.0], [1114, 0.20],
               [1192, 0.18], [1296, 0.18], [1310, 0.0], [1350, 0.0], [1364, 0.20], [1574, 0.20], [1588, 0.0],
               [1662, 0.0], [1678, 0.28], [1804, 0.28], [1818, 0.0], [1934, 0.0]],
      },
      fogHorizon: {
        drift: [-0.30, 0], y: 760, h: 680,
        keys: [[0, 0.0], [1042, 0.0], [1056, 0.30], [1107, 0.34], [1186, 0.34], [1200, 0.20], [1298, 0.20], [1312, 0.0], [1934, 0.0]],
      },
      fogVeil: {
        drift: [-0.45, -0.15], y: -120, h: 1560,
        keys: [[0, 0.55], [26, 0.30], [99, 0.18], [112, 0.12], [244, 0.12], [256, 0.0], [318, 0.0], [332, 0.10],
               [443, 0.14], [546, 0.14], [560, 0.0], [886, 0.0], [898, 0.45], [914, 0.0],
               [1042, 0.0], [1051, 0.20], [1107, 0.48], [1186, 0.40], [1200, 0.0], [1460, 0.0], [1476, 0.12], [1576, 0.12], [1588, 0.0],
               [1662, 0.0], [1680, 0.28], [1804, 0.34], [1820, 0.0], [1934, 0.0]],
      },
      fogWisps: {
        drift: [0.20, -0.90], y: 180, h: 1580,
        keys: [[0, 0.0], [244, 0.0], [250, 0.46], [258, 0.30], [286, 0.18], [294, 0.28], [322, 0.28], [334, 0.0],
               [890, 0.0], [904, 0.30], [998, 0.30], [1012, 0.0], [1186, 0.0], [1200, 0.22], [1305, 0.30],
               [1350, 0.30], [1362, 0.0], [1576, 0.0], [1590, 0.18], [1670, 0.24], [1812, 0.22], [1934, 0.18]],
      },
      fogBillow: {
        drift: [-0.90, -0.50], y: -140, h: 2180,
        keys: [[0, 0.95], [24, 0.0], [93, 0.0], [103, 0.55], [120, 0.12], [136, 0.0],
               [437, 0.0], [443, 0.55], [458, 0.10], [472, 0.0],
               [550, 0.0], [554, 0.25], [566, 0.0],
               [885, 0.0], [898, 0.50], [916, 0.10], [930, 0.0],
               [1098, 0.0], [1107, 0.46], [1122, 0.0],
               [1245, 0.0], [1262, 0.60], [1305, 0.38], [1320, 0.0],
               [1346, 0.0], [1356, 0.42], [1370, 0.0],
               [1462, 0.0], [1478, 0.45], [1500, 0.10], [1514, 0.0],
               [1660, 0.0], [1669, 0.42], [1686, 0.0],
               [1804, 0.0], [1813, 0.38], [1832, 0.0], [1934, 0.0]],
      },
    },
  },

  // §1.6: Crisp caption palette (ZERO RGB split on captions!)
  CAP: {
    size: 88, smallSize: 72, heroSize: 132,
    bone: '#ECE4D4', gold: '#DDBF73', crimson: '#B82E28', cream: '#F9E8CF',
    inkAlpha: 0.55,
  },
};
})();

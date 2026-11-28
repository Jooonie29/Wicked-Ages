// Short #3 "The 1626 Explosion That Flattened Beijing" (Wanggongchang, 1626) — tunables & continuity tables.
(function () {
'use strict';
WA.P = {
  TEX: {
    grainTile: 256, grainA: 0.028,
    halftoneA: 0.34,
    fibreA: 0.0,
    cutA: 0,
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
  // Per-shot look & target mean luma (12 f smooth cross-fade across every cut)
  SHOT_META: {
    s01_hook:    { look: 'night',   Y: 0.12 },
    s02_did:     { look: 'night',   Y: 0.11 },
    s03_year:    { look: 'warm',    Y: 0.12 },
    s04_calm:    { look: 'warm',    Y: 0.14 },
    s05_armory:  { look: 'warm',    Y: 0.13 },
    s06_blast:   { look: 'warm',    Y: 0.15 },
    s07_black:   { look: 'night',   Y: 0.09 },
    s08_cloud:   { look: 'neutral', Y: 0.12 },
    s09_map:     { look: 'warm',    Y: 0.14 },
    s10_lion:    { look: 'neutral', Y: 0.13 },
    s11_nofire:  { look: 'cold',    Y: 0.10 },
    s12_robes:   { look: 'night',   Y: 0.11 },
    s13_xishan:  { look: 'cold',    Y: 0.11 },
    s14_palace:  { look: 'warm',    Y: 0.13 },
    s15_heir:    { look: 'cold',    Y: 0.09 },
    s16_shilu:   { look: 'warm',    Y: 0.13 },
    s17_gazette: { look: 'neutral', Y: 0.13 },
    s18_apology: { look: 'warm',    Y: 0.13 },
    s19_powder:  { look: 'warm',    Y: 0.12 },
    s20_meteor:  { look: 'cold',    Y: 0.10 },
    s21_gas:     { look: 'cold',    Y: 0.10 },
    s22_bookend: { look: 'cold',    Y: 0.10 },
    s23_cta:     { look: 'warm',    Y: 0.12 },
  },
  CAM: { driftX: 5, driftY: 4, driftR: 0.22, mbMinPx: 2.2, mbMinZ: 0.0022, mbMinRot: 0.12 },

  // Velocity-matched C1 boundaries covering EVERY inter-set transition (zero raw hard cuts!)
  // Remember: `to` MUST be the FIRST shot of a set (or `internal` within a set).
  BND: {
    b00: { cut: 0,    to: 's01_hook',    dev: 'fogreveal',   v: [0, 0, 0, 0],         pre: 0,  N: 24, sigma: 0 },
    b02: { cut: 114,  to: 's02_did',     dev: 'internal',    v: [0, 0, 0.85, 0],      pre: 3,  N: 6,  sigma: 5,  blurKind: 'radial' },
    b03: { cut: 138,  to: 's03_year',    dev: 'darkzoom',    v: [0, 0, 2.00, 0],      pre: 6,  N: 6,  sigma: 14, blurKind: 'radial', dip: 0.28 },
    b04: { cut: 248,  to: 's04_calm',    dev: 'smoke',       v: [0, 0, 1.95, 0],      pre: 6,  N: 8,  sigma: 20, blurKind: 'radial' },
    b05: { cut: 310,  to: 's05_armory',  dev: 'pushblur',    v: [0, 0, 2.05, 0],      pre: 6,  N: 8,  sigma: 16, blurKind: 'radial' },
    b06: { cut: 411,  to: 's06_blast',   dev: 'rotwhip',     v: [-64, 0, 0.65, -7.0], pre: 6,  N: 7,  sigma: 26, blurKind: 'radial' },
    b07: { cut: 479,  to: 's07_black',   dev: 'internal',    v: [0, 0, -0.90, 0],     pre: 3,  N: 6,  sigma: 8,  blurKind: 'radial' },
    b08: { cut: 536,  to: 's08_cloud',   dev: 'internal',    v: [0, -16, -0.75, 0],   pre: 3,  N: 6,  sigma: 6,  blurKind: 'radial' },
    b09: { cut: 648,  to: 's09_map',     dev: 'blurpull',    v: [0, 0, -1.75, -1.6],  pre: 7,  N: 9,  sigma: 14, blurKind: 'gauss' },
    b10: { cut: 711,  to: 's10_lion',    dev: 'vwhip',       v: [-84, 0, 0, 0],       pre: 5,  N: 6,  sigma: 28, blurKind: 'dirX' },
    b11: { cut: 802,  to: 's11_nofire',  dev: 'darkzoom',    v: [0, 0, 1.90, 0],      pre: 6,  N: 6,  sigma: 14, blurKind: 'radial', dip: 0.28 },
    b12: { cut: 911,  to: 's12_robes',   dev: 'vwhip',       v: [0, -82, 0, 0],       pre: 5,  N: 6,  sigma: 26, blurKind: 'dirY' },
    b13: { cut: 1003, to: 's13_xishan',  dev: 'smoke',       v: [-70, 0, 0, 0],       pre: 6,  N: 8,  sigma: 22, blurKind: 'dirX' },
    b14: { cut: 1121, to: 's14_palace',  dev: 'rotwhip',     v: [-64, 0, 0, -7.0],    pre: 7,  N: 8,  sigma: 26, blurKind: 'radial' },
    b15: { cut: 1216, to: 's15_heir',    dev: 'darkzoom',    v: [0, 0, 1.85, 0],      pre: 6,  N: 6,  sigma: 14, blurKind: 'radial', dip: 0.30 },
    b16: { cut: 1294, to: 's16_shilu',   dev: 'blurpull',    v: [0, 0, -1.70, -1.4],  pre: 7,  N: 8,  sigma: 14, blurKind: 'gauss' },
    b19: { cut: 1499, to: 's19_powder',  dev: 'smoke',       v: [0, 0, 1.85, 0],      pre: 6,  N: 8,  sigma: 20, blurKind: 'radial' },
    b20: { cut: 1581, to: 's20_meteor',  dev: 'vwhip',       v: [-82, -24, 0, 0],     pre: 5,  N: 6,  sigma: 28, blurKind: 'dirX' },
    b21: { cut: 1703, to: 's21_gas',     dev: 'pushblur',    v: [0, 20, 1.95, 0],     pre: 5,  N: 7,  sigma: 16, blurKind: 'radial' },
    b22: { cut: 1740, to: 's22_bookend', dev: 'darkzoom',    v: [0, 0, 1.90, 0],      pre: 6,  N: 6,  sigma: 14, blurKind: 'radial', dip: 0.26 },
    b23: { cut: 1880, to: 's23_cta',     dev: 'boxcollapse', v: [0, 0, -2.80, 0],     pre: 18, N: 6,  sigma: 10, blurKind: 'radial' },
  },

  // Global continuous 6-fog plate stack over 0..2004
  FOG: {
    assets: {
      fogBillow:  'fx/fog_billow.jpg',
      fogVeil:    'fx/fog_veil.jpg',
      fogGround:  'fx/fog_ground.jpg',
      fogHorizon: 'fx/fog_horizon.jpg',
      fogWisps:   'fx/fog_wisps.jpg',
      fogSoft:    'fx/fog_soft.jpg',
    },
    layers: {
      fogSoft: {
        drift: [-0.12, -0.05], y: -120, h: 2160,
        keys: [[0, 0.03], [446, 0.03], [485, 0.04], [648, 0.02], [2004, 0.03]],
      },
      fogGround: {
        drift: [-0.62, 0], y: 1120, h: 920,
        keys: [[0, 0.0], [10, 0.24], [132, 0.24], [140, 0.0], [248, 0.0], [258, 0.18], [406, 0.22],
               [450, 0.36], [534, 0.34], [640, 0.28], [650, 0.0], [711, 0.0], [722, 0.24], [796, 0.24], [804, 0.0],
               [1003, 0.0], [1014, 0.30], [1114, 0.30], [1124, 0.0], [1740, 0.0], [1752, 0.24], [1860, 0.20], [1878, 0.0], [2004, 0.0]],
      },
      fogHorizon: {
        drift: [-0.34, 0], y: 740, h: 720,
        keys: [[0, 0.0], [450, 0.0], [478, 0.36], [642, 0.32], [652, 0.0], [711, 0.0], [722, 0.26], [798, 0.24], [806, 0.0],
               [1003, 0.0], [1014, 0.30], [1114, 0.28], [1124, 0.0], [2004, 0.0]],
      },
      fogVeil: {
        drift: [-0.46, -0.16], y: -120, h: 1560,
        keys: [[0, 0.48], [26, 0.26], [134, 0.16], [142, 0.08], [244, 0.08], [254, 0.12], [406, 0.14],
               [452, 0.48], [536, 0.36], [642, 0.22], [652, 0.0], [802, 0.0], [812, 0.22], [906, 0.22],
               [916, 0.32], [1114, 0.28], [1124, 0.0], [1216, 0.0], [1226, 0.24], [1288, 0.22], [1298, 0.0],
               [1581, 0.0], [1592, 0.26], [1736, 0.28], [1748, 0.24], [1860, 0.18], [1878, 0.0], [2004, 0.0]],
      },
      fogWisps: {
        drift: [0.22, -0.95], y: 160, h: 1620,
        keys: [[0, 0.0], [450, 0.0], [462, 0.38], [640, 0.24], [650, 0.0], [802, 0.0], [814, 0.26], [906, 0.24],
               [916, 0.32], [998, 0.28], [1006, 0.0], [1216, 0.0], [1226, 0.20], [1288, 0.20], [1296, 0.0],
               [1499, 0.0], [1510, 0.18], [1576, 0.18], [1586, 0.0], [1703, 0.0], [1710, 0.36], [1738, 0.38],
               [1752, 0.22], [1858, 0.14], [1878, 0.0], [1895, 0.08], [2004, 0.08]],
      },
      fogBillow: {
        drift: [-0.95, -0.52], y: -140, h: 2180,
        keys: [[0, 0.95], [24, 0.0], [134, 0.0], [140, 0.48], [156, 0.0],
               [242, 0.0], [248, 0.52], [266, 0.0],
               [446, 0.0], [458, 0.72], [488, 0.56], [534, 0.22], [560, 0.0],
               [997, 0.0], [1004, 0.50], [1022, 0.0],
               [1493, 0.0], [1500, 0.48], [1518, 0.0],
               [1734, 0.0], [1741, 0.40], [1758, 0.0], [2004, 0.0]],
      },
    },
  },

  CAP: {
    size: 88, smallSize: 72, heroSize: 132,
    bone: '#ECE4D4', gold: '#DDBF73', crimson: '#B82E28', cream: '#F9E8CF',
    inkAlpha: 0.55,
  },
};
})();

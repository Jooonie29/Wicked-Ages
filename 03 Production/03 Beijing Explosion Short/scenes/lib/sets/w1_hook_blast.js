// W1 — Shared BG/Plate drawers + Act I (f0..648):
//   HOOK       (s01_hook f0..114, s02_did f114..138)              — continuous single-rig scholar dolly zoom on Ming street
//   YEAR       (s03_year f138..248)                               — MAY 30 · 1626 · BEIJING on BG1 + Ming oil lamp & inkstone
//   CALM       (s04_calm f248..310)                               — clear bright morning hutong, scholar walking peacefully
//   ARMORY_INT (s05_armory f310..411)                             — inside Wanggongchang armory, worker & kegs, rising seismic rumble
//   BLAST_EXT  (s06_blast f411..479, s07_black f479..536, s08_cloud f536..648) — 7-piece armory detonation -> pitch-black sky -> towering black plume
(function () {
'use strict';
const { W, H, FPS, E, DEG, TAU, clamp, mix, span, smooth, hash, flicker, h12, sin12, cut, IMG: A } = WA;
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

// ---------------------------------------------------------------- Shared Ming Plate drawers
WA.PLATES = {
  street: 'plates/plate_beijing_street.jpg',
  sky:    'plates/plate_beijing_sky_morning.jpg',
  armory: 'plates/plate_armory_interior.jpg',
  palace: 'plates/plate_palace_hall.jpg',
  xishan: 'plates/plate_xishan_hills.jpg',

  drawStreet(g, tg, cam, o = {}) {
    WA.plane(g, cam, 1, g => {
      K.plate(g, K.plateBlur('street', o.sigma ?? 2.2, 0.5) || A.street, K.PLATE);
      const [lx, ly] = K.pp(0.145, 0.360);
      const [rx, ry] = K.pp(0.855, 0.360);
      K.lightWash(g, lx, ly, 560, 'warm', (o.torch ?? 0.24) * flicker(tg / FPS, 1, 0.08));
      K.lightWash(g, rx, ry, 560, 'warm', (o.torch ?? 0.24) * flicker(tg / FPS, 2, 0.08));
      if (o.morning) {
        K.lightWash(g, 540, 220, 760, 'warm', 0.20 * o.morning);
      }
      if (o.dark) K.fill(g, '#070504', o.dark);
    });
  },

  drawSky(g, tg, cam, o = {}) {
    WA.plane(g, cam, 1, g => {
      const im = o.cold ? WA.graded('sky', 'cold') : (K.plateBlur('sky', o.sigma ?? 1.8, 0.5) || A.sky);
      const dx = Math.sin(tg * 0.0025) * 20;
      g.save(); g.translate(dx, 0);
      K.plate(g, im || A.sky, K.PLATE);
      g.restore();
      if (o.cold) {
        K.fill(g, '#07101c', o.coldA ?? 0.38);
        K.lightWash(g, 540, 420, 920, 'cool', 0.16);
      }
      if (o.dark) K.fill(g, '#050404', o.dark);
    });
  },

  drawArmoryInt(g, tg, cam, o = {}) {
    WA.plane(g, cam, 1, g => {
      K.plate(g, K.plateBlur('armory', o.sigma ?? 2.4, 0.5) || A.armory, K.PLATE);
      const [lx, ly] = K.pp(0.08, 0.44);
      const [rx, ry] = K.pp(0.92, 0.44);
      const [cx, cy] = K.pp(0.50, 0.38);
      K.lightWash(g, lx, ly, 540, 'warm', (o.torch ?? 0.24) * flicker(tg / FPS, 3, 0.08));
      K.lightWash(g, rx, ry, 540, 'warm', (o.torch ?? 0.24) * flicker(tg / FPS, 4, 0.08));
      K.lightWash(g, cx, cy, 480, 'warm', (o.torch ?? 0.20) * flicker(tg / FPS, 5, 0.09));
      if (o.dark) K.fill(g, '#070504', o.dark);
    });
  },

  drawPalace(g, tg, cam, o = {}) {
    WA.plane(g, cam, 1, g => {
      K.plate(g, K.plateBlur('palace', o.sigma ?? 2.4, 0.5) || A.palace, K.PLATE);
      const [lx, ly] = K.pp(0.15, 0.50);
      const [rx, ry] = K.pp(0.86, 0.50);
      K.lightWash(g, lx, ly, 620, 'warm', (o.torch ?? 0.28) * flicker(tg / FPS, 6, 0.08));
      K.lightWash(g, rx, ry, 580, 'warm', (o.torch ?? 0.22) * flicker(tg / FPS, 7, 0.08));
      if (o.dark) K.fill(g, '#070504', o.dark);
    });
  },

  drawXishan(g, tg, cam, o = {}) {
    WA.plane(g, cam, 1, g => {
      K.plate(g, K.plateBlur('xishan', o.sigma ?? 2.0, 0.5) || A.xishan, K.PLATE);
      K.lightWash(g, 540, 380, 860, 'warm', 0.14 * flicker(tg / FPS, 8, 0.04));
      if (o.cold) K.fill(g, '#09131e', o.cold);
      if (o.dark) K.fill(g, '#070504', o.dark);
    });
  },
};

// ------------------------------------------------------------------ 1. HOOK: s01_hook (0..114) + s02_did (114..138)
WA.set('HOOK', {
  shots: ['s01_hook', 's02_did'],
  assets: Object.assign({
    street: WA.PLATES.street,
    cloud: 'cutouts/cut_mushroom_cloud.png',
    fgLantern: 'cutouts/fg_ming_lantern.png',
    fgEave: 'cutouts/fg_ming_roof_eave.png',
  }, K.rigAssets(['scholar'])),
  bounds: K.PLATE,
  track: () => [
    // Continuous single-rig dolly zoom into the stunned Ming scholar (ZERO mid-zoom hitch!)
    [0,   1.02,  0,  80,  0.0],
    [138, 1.26, 10, -10, -0.4, 'cubicInOut'],
  ],
  prepare() {
    K.plateBlur('street', 2.2, 0.5);
    K.rimLight('rig_scholar_body', true);
    K.fgProp('cloud', 6, 0.55);
    K.fgProp('fgLantern', 4, 0.88);
    K.fgProp('fgEave', 6, 0.72);
  },
  draw(g, tg, cam) {
    const k1 = E.cubicInOut(span(tg, 4, 114));
    const k2 = E.cubicInOut(span(tg, 114, 136));
    const dimOut = smooth(130, 138, tg) * 0.24;
    WA.PLATES.drawStreet(g, tg, cam, { dark: 0.10 + dimOut, torch: 0.24 });

    // Ominous dark plume rising subtly in the sky gap between Beijing courtyard roofs!
    const cl = K.fgProp('cloud', 6, 0.55);
    if (cl) {
      WA.plane(g, cam, 1.01, g => {
        const rise = E.cubicOut(span(tg, 18, 134));
        cut(g, cl, 540, mix(520, 340, rise), mix(580, 760, rise), {
          ay: 0.5, shadow: false, alpha: mix(0.28, 0.72, rise),
        });
      });
    }

    WA.plane(g, cam, 0.96, g => K.fogGroundBack(g, tg, 0.68, true));

    // ONE SINGLE articulated Ming scholar rig zooming smoothly h: 860 -> 1240 -> 1560 (ZERO size swap!)
    const fh = mix(mix(860, 1240, k1), 1560, k2);
    const fy = mix(mix(1570, 1810, k1), 1980, k2);
    const pose = K.witnessPose(tg, { tension: mix(0.25, 0.85, k1), lookUp: mix(0.2, 0.9, k1), h: fh });

    WA.plane(g, cam, 1.08, g => {
      K.lightWash(g, 540, fy - fh * 0.62, mix(380, 680, k1 * 0.7 + k2 * 0.3), 'warm', mix(0.14, 0.26, k1) * flicker(tg / FPS, 10, 0.07));
      K.drawRig(g, 'scholar', { x: 540, y: fy, h: fh, rim: k1 > 0.2 ? 'warm' : null }, pose, tg);
      const hazeA = (1 - k1 * 0.75 - k2 * 0.25) * 0.30;
      if (hazeA > 0.01) K.inkPool(g, 540, fy - fh * 0.48, fh * 0.36, fh * 0.52, hazeA);
    });

    // Authentic Ming foreground depth props: curved tile roof eave + hexagonal palace lantern pendulum
    const eave = K.fgProp('fgEave', 6, 0.72);
    if (eave) {
      WA.plane(g, cam, 1.24, g => {
        cut(g, eave, 1160, -25, 490, { ax: 1, ay: 0, flip: true, shadow: false, alpha: 0.90 });
      });
    }
    const lan = K.fgProp('fgLantern', 4, 0.88);
    if (lan) {
      WA.plane(g, cam, 1.26, g => {
        const swing = 3.2 * Math.sin((tg / FPS) * 1.45 + 0.4);
        const lx = mix(98, 22, k1 * 0.7 + k2 * 0.3);
        const ly = mix(-35, -135, k1 * 0.6 + k2 * 0.4);
        cut(g, lan, lx, ly, 720, { ax: 0.46, ay: 0, rot: swing, shadow: false, alpha: 0.92 });
        K.lightWash(g, lx + 42, ly + 465, 430, 'warm', 0.26 * flicker(tg / FPS, 12, 0.09));
      });
    }
  },
});

// ------------------------------------------------------------------ 2. YEAR: s03_year (138..248) on BG1 Dark Umber
WA.set('YEAR', {
  shots: ['s03_year'],
  assets: {
    bg1: WA.BG.bg1,
    fgLamp: 'cutouts/fg_ming_oil_lamp.png',
    fgInk: 'cutouts/fg_ming_brush_inkstone.png',
  },
  bounds: K.SURF,
  track: () => [
    [138, 1.15, 0, 0, 0],
    [168, 1.04, 0, 0, 0, 'expoOut'],
    [248, 1.00, 0, 0, 0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
    K.fgProp('fgLamp', 5, 0.86);
    K.fgProp('fgInk', 5, 0.82);
  },
  draw(g, tg, cam) {
    WA.BG.drawBG1(g, tg, cam, { lx: 540, ly: 900, lr: 900, la: 0.18 });
    const lp = K.fgProp('fgLamp', 5, 0.86);
    const ik = K.fgProp('fgInk', 5, 0.82);
    WA.plane(g, cam, 1.22, g => {
      if (lp) {
        cut(g, lp, 935, 2050, 560, { ay: 1, shadow: false, alpha: 0.92 });
        K.lightWash(g, 930, 1595, 480, 'warm', 0.25 * flicker(tg / FPS, 13, 0.08));
      }
      if (ik) {
        cut(g, ik, 175, 1985, 360, { ay: 1, shadow: false, alpha: 0.88 });
      }
    });
  },
});

// ------------------------------------------------------------------ 3. CALM: s04_calm (248..310)
WA.set('CALM', {
  shots: ['s04_calm'],
  assets: Object.assign({
    street: WA.PLATES.street,
    fgEave: 'cutouts/fg_ming_roof_eave.png',
    fgLantern: 'cutouts/fg_ming_lantern.png',
  }, K.rigAssets(['scholar'])),
  bounds: K.PLATE,
  track: () => [
    [248, 1.02, -24, 60, 0.0],
    [310, 1.14,  10, 10, 0.2, 'easeInOut'],
  ],
  prepare() {
    K.plateBlur('street', 2.0, 0.5);
    K.rimLight('rig_scholar_body', true);
    K.fgProp('fgEave', 6, 0.74);
    K.fgProp('fgLantern', 4, 0.88);
  },
  draw(g, tg, cam) {
    WA.PLATES.drawStreet(g, tg, cam, { dark: 0.03, torch: 0.20, morning: 1.0 });
    WA.plane(g, cam, 0.96, g => K.fogGroundBack(g, tg, 0.45, true));

    // Peaceful late-spring Beijing morning: scholar strolling steadily down the courtyard lane
    const wk = E.cubicOut(span(tg, 248, 308));
    const sx = mix(360, 540, wk);
    const sh = mix(1060, 1240, wk);
    const sy = mix(1720, 1840, wk);
    const pose = K.witnessPose(tg, { tension: 0.08, walk: 1, lookUp: 0.1, h: sh });

    WA.plane(g, cam, 1.08, g => {
      K.lightWash(g, 540, 320, 740, 'warm', 0.18);
      K.drawRig(g, 'scholar', { x: sx, y: sy, h: sh, rim: 'warm' }, pose, tg);
    });

    const eave = K.fgProp('fgEave', 6, 0.74);
    const lan = K.fgProp('fgLantern', 4, 0.88);
    WA.plane(g, cam, 1.24, g => {
      if (eave) cut(g, eave, -65, -20, 480, { ax: 0, ay: 0, shadow: false, alpha: 0.88 });
      if (lan) {
        const sw = 1.8 * Math.sin((tg / FPS) * 1.1);
        cut(g, lan, 1030, -35, 680, { ax: 0.54, ay: 0, flip: true, rot: sw, shadow: false, alpha: 0.90 });
        K.lightWash(g, 990, 420, 400, 'warm', 0.22 * flicker(tg / FPS, 15, 0.07));
      }
    });
  },
});

// ------------------------------------------------------------------ 4. ARMORY_INT: s05_armory (310..411)
WA.set('ARMORY_INT', {
  shots: ['s05_armory'],
  assets: Object.assign({
    armory: WA.PLATES.armory,
    kegs: 'props/prop_gunpowder_kegs.png',
    fgPillar: 'cutouts/fg_ming_pillar.png',
    fgLamp: 'cutouts/fg_ming_oil_lamp.png',
  }, K.rigAssets(['armory_worker'])),
  bounds: K.PLATE,
  track: () => [
    [310, 1.02, -14, 30,  0.0],
    [411, 1.20,  16, -24, 0.4, 'cubicInOut'],
  ],
  prepare() {
    K.plateBlur('armory', 2.4, 0.5);
    K.rimLight('rig_armory_worker_body', true);
    K.fgProp('fgPillar', 6, 0.70);
    K.fgProp('fgLamp', 5, 0.86);
  },
  draw(g, tg, cam, S) {
    const roarF = Math.round(S.b('roar')); // ~322
    const rumble = smooth(roarF - 2, 405, tg);
    const shX = rumble * (hash(Math.floor(tg) * 7.3) - 0.5) * 14;
    const shY = rumble * (hash(Math.floor(tg) * 11.1 + 3) - 0.5) * 14;

    g.save();
    g.translate(shX, shY);
    WA.PLATES.drawArmoryInt(g, tg, cam, { dark: 0.08, torch: 0.24 });

    // Gunpowder casks stacked in the armory + worker startling as the underground roar builds!
    WA.plane(g, cam, 1.06, g => {
      if (A.kegs) {
        K.contactShadow(g, 790, 1805, 480, 0.72);
        cut(g, A.kegs, 790, 1810, 620, { ay: 1, shadow: false });
      }
    });

    WA.plane(g, cam, 1.09, g => {
      const alert = smooth(roarF, roarF + 30, tg);
      const pose = K.workerPose(tg, { alert, h: 1320 });
      K.lightWash(g, 415, 1100, 560, 'warm', 0.22 * flicker(tg / FPS, 17, 0.09));
      K.drawRig(g, 'armory_worker', { x: 425, y: 1895, h: 1320, rim: 'warm' }, pose, tg);
    });

    // Seismic falling ceiling dust motes once the underground roar hits!
    if (rumble > 0.05) {
      WA.plane(g, cam, 1.16, g => {
        for (let i = 0; i < 16; i++) {
          const seed = i * 29.7 + 11;
          const px = 140 + hash(seed) * 800;
          const speed = 14 + hash(seed + 1) * 18;
          const py = ((tg - roarF) * speed + hash(seed + 2) * 1800) % 1920;
          const r = 18 + hash(seed + 3) * 32;
          K.dustPuff(g, px, py, r, 0.24 * rumble);
        }
      });
    }

    const pil = K.fgProp('fgPillar', 6, 0.70);
    const lp  = K.fgProp('fgLamp', 5, 0.86);
    WA.plane(g, cam, 1.26, g => {
      if (pil) cut(g, pil, -25, 2060, 2180, { ax: 0.2, ay: 1, shadow: false, alpha: 0.90 });
      if (lp) {
        cut(g, lp, 965, 2050, 490, { ay: 1, shadow: false, alpha: 0.90 });
        K.lightWash(g, 960, 1650, 400, 'warm', 0.24 * flicker(tg / FPS, 18, 0.12));
      }
    });
    g.restore();
  },
});

// ------------------------------------------------------------------ 5. BLAST_EXT: s06_blast (411..479) + s07_black (479..536) + s08_cloud (536..648)
WA.set('BLAST_EXT', {
  shots: ['s06_blast', 's07_black', 's08_cloud'],
  assets: Object.assign({
    sky: WA.PLATES.sky,
    cloud: 'cutouts/cut_mushroom_cloud.png',
    rubble: 'props/fx_rubble.png',
    farCrowd: 'cutouts/cut_crowd_ming_far.png',
    bystanders: 'cutouts/fg_ming_bystanders.png',
    fgEave: 'cutouts/fg_ming_roof_eave.png',
  }, K.rigAssets(['armory'])),
  bounds: K.PLATE,
  track: () => [
    // Intact armory -> explosive pull-back -> dramatic tilt up onto the towering black plume!
    [411, 1.06, 0,   90, 0.0],
    [445, 1.12, 0,   60, 0.0, 'easeIn'],
    [479, 0.98, 0,   20, 0.0, 'expoOut'],
    [536, 0.96, 0,  -40, 0.0, 'easeInOut'],
    [648, 1.05, 0, -110, 0.0, 'cubicInOut'],
  ],
  prepare() {
    K.plateBlur('sky', 1.8, 0.5);
    K.fgProp('farCrowd', 5, 0.54);
    K.fgProp('bystanders', 8, 0.50);
    K.fgProp('fgEave', 6, 0.70);
  },
  draw(g, tg, cam, S) {
    const splitF = Math.round(S.b('split')); // 446: "split the air." — EXACT DETONATION FRAME!
    const s07 = S.f('s07'), s08 = S.f('s08');
    const explodeT = span(tg, splitF, splitF + 42);
    const explodeP = explodeT > 0 ? E.expoOut(explodeT) * 1.15 : 0;

    // Sky plunges from bright morning amber -> pitch black in s07 -> brooding smoky twilight in s08
    const blackIn = E.cubicInOut(span(tg, s07 - 6, s07 + 28));
    const cloudLift = E.cubicInOut(span(tg, s08 - 4, s08 + 26));
    const skyDark = mix(mix(0.08, 0.84, blackIn), 0.52, cloudLift);

    // Camera blast shockwave jolt peaking right at splitF..splitF+22
    const shockDec = tg >= splitF && tg < splitF + 28 ? Math.pow(1 - (tg - splitF) / 28, 1.6) : 0;
    const preTrem = tg < splitF ? smooth(411, splitF, tg) * 4 : 0;
    const shX = (shockDec * 26 + preTrem) * (hash(Math.floor(tg) * 9.3) - 0.5) * 2;
    const shY = (shockDec * 24 + preTrem) * (hash(Math.floor(tg) * 13.7 + 4) - 0.5) * 2;

    g.save();
    g.translate(shX, shY);
    WA.PLATES.drawSky(g, tg, cam, { dark: skyDark });

    // Ground/horizon shadow band grounding the armory & crowd cleanly
    WA.plane(g, cam, 1.01, g => {
      const gh = g.createLinearGradient(0, 1280, 0, 1980);
      gh.addColorStop(0, 'rgba(12,9,7,0)');
      gh.addColorStop(0.45, 'rgba(12,9,7,0.78)');
      gh.addColorStop(1, 'rgba(8,6,5,0.98)');
      g.fillStyle = gh; g.fillRect(-300, 1280, 1680, 740);
    });

    // Towering black lingzhi-shaped smoke plume rising behind the exploding armory and dominating s08!
    if (tg >= splitF + 4 && A.cloud) {
      const riseS6 = E.cubicOut(span(tg, splitF + 4, s08 + 24));
      const loomS8 = E.cubicInOut(span(tg, s08, 648));
      const ch = mix(mix(560, 1260, riseS6), 1440, loomS8);
      const cy = mix(mix(1420, 1240, riseS6), 1190, loomS8);
      const ca = smooth(splitF + 4, splitF + 16, tg) * mix(0.65, 0.98, cloudLift);
      WA.plane(g, cam, 1.03, g => {
        // Subtle eerie tarnished-amber backlight rimming the dark charcoal plume so it pops off pitch-black sky!
        K.lightWash(g, 540, cy - ch * 0.45, 720, 'warm', mix(0.28, 0.22, cloudLift) * ca);
        cut(g, A.cloud, 540, cy, ch, { ay: 1, shadow: false, alpha: ca });
      });
    }

    // 7-PIECE DESTRUCTIBLE WANGGONGCHANG ARMORY (intact f411..445 -> blasts violently apart f446..490!)
    if (tg < s07 + 22) {
      WA.plane(g, cam, 1.07, g => {
        K.drawArmory(g, 540, 1465, 1080, { explodeP, alpha: 1 - smooth(s07 + 4, s07 + 20, tg) });
      });
    }

    // Blinding radial blast flash + expanding shockwave ring + flying rubble chunks at detonation!
    if (tg >= splitF - 2 && tg < splitF + 38) {
      const ft = tg - splitF;
      WA.plane(g, cam, 1.12, g => {
        // 1) Blinding white-gold-crimson blast core flash (peaks f446..450, decays rapidly)
        if (ft >= -2 && ft < 20) {
          const fa = ft < 3 ? smooth(-2, 3, ft) : Math.pow(1 - (ft - 3) / 17, 1.8);
          K.lightWash(g, 540, 1180, 960 * mix(0.5, 1.45, clamp(ft / 10)), 'warm', 0.92 * fa);
          K.lightWash(g, 540, 1180, 620, 'crimson', 0.42 * fa);
          if (ft >= 0 && ft <= 6) {
            K.fill(g, '#fff2d2', 0.55 * (1 - ft / 6));
          }
        }
        // 2) Expanding atmospheric shockwave ring
        if (ft >= 0 && ft < 26) {
          const rk = E.expoOut(ft / 26);
          const rr = mix(60, 1120, rk);
          g.save();
          g.strokeStyle = `rgba(255,236,192,${(0.70 * (1 - rk)).toFixed(3)})`;
          g.lineWidth = mix(24, 3, rk);
          g.beginPath(); g.arc(540, 1180, rr, 0, TAU); g.stroke();
          g.restore();
        }
        // 3) Erupting dark smoke puffs + flying painted rubble chunks from outer fracture lines!
        const rk2 = E.outQuad(clamp(ft / 36));
        const rubIn = smooth(4, 12, ft);
        for (let i = 0; i < 14; i++) {
          const ang = -Math.PI * (0.08 + 0.84 * hash(i * 17.3));
          const spd = 340 + hash(i * 31.1) * 620;
          const rx = 540 + Math.cos(ang) * (95 + spd * rk2);
          const ry = 1200 + Math.sin(ang) * (70 + spd * rk2) + 340 * rk2 * rk2;
          K.dustPuff(g, rx, ry, mix(65, 185, rk2), 0.50 * (1 - rk2 * 0.72), true);
          if (A.rubble && i < 6 && rubIn > 0.02) {
            cut(g, A.rubble, rx, ry, 105 + hash(i * 7.7) * 95, {
              ay: 0.5, rot: (i % 2 ? 1 : -1) * rk2 * 140, shadow: false, alpha: 0.78 * rubIn * clamp(1 - rk2 * 0.85, 0, 1),
            });
          }
        }
      });
    }

    // s08_cloud: Ming Beijing witnesses gazing up at the towering dark plume (rack focus + bokeh bystanders!)
    const crowdA = smooth(s08 - 4, s08 + 14, tg);
    if (crowdA > 0.01) {
      const farC = K.fgProp('farCrowd', 5, 0.54);
      if (farC) {
        WA.plane(g, cam, 1.06, g => {
          cut(g, farC, 540, 1660, 440, { ay: 1, shadow: false, alpha: 0.88 * crowdA });
        });
      }
      const bys = K.fgProp('bystanders', 8, 0.50);
      const eave = K.fgProp('fgEave', 6, 0.70);
      WA.plane(g, cam, 1.24, g => {
        if (eave) cut(g, eave, -75, -35, 450, { ax: 0, ay: 0, shadow: false, alpha: 0.86 * crowdA });
        if (bys) {
          const sw = 3 * Math.sin((tg / FPS) * 1.1);
          cut(g, bys, 540 + sw, 2140, 720, { ay: 1, shadow: false, alpha: 0.96 * crowdA });
        }
      });
    }
    g.restore();
  },
});
})();

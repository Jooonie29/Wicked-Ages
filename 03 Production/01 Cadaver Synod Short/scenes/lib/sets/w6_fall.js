// W6 (tg 1356–1788):
//   - PRISON (s23_prison on plate_prison_cell + articulated cold Stephen rig lowered/bowed + static FG iron bars & chain)
//   - REBURIAL (s24_reburial on plate_peters_nave + pallbearers + alpha-masked coffin glint + stained-window shaft)
//   - DESK2 (s25_banned on BG2 dark church wood + stained-window light-match + alpha-masked decree glint + wax seal)
//   - BOARD2 (s26_end on BG1 dark umber + Hourglass Eye crest emerging cleanly after b25 boxcollapse)
(function () {
'use strict';
const { W, H, FPS, C, E, DEG, clamp, mix, span, smooth, hash, flicker, h12, sin12, noise12, cut, crest, IMG: A } = WA, K = WA.K;

// ------------------------------------------------------------------ PRISON: s23_prison (1356–1468)
WA.set('PRISON', {
  shots: ['s23_prison'],
  assets: Object.assign({
    cell: 'flow_raw/plate_prison_cell.jpg',
    bars: 'props/prop_iron_bars.png',
    chain: 'props/prop_chain_shackle.png',
  }, K.RIG_ASSETS.stephen),
  bounds: K.PLATE,
  track: () => [
    [1356, 1.00, 0,   0, 0],
    [1468, 1.10, 0, -20, 0, 'linear'],
  ],
  prepare() {
    K.plateBlur('cell', 3, 0.5);
    K.plateBlur('bars', 4, 0.5);
    K.plateBlur('chain', 3, 0.5);
    WA.graded('rigStephenBody', 'cold');
    WA.graded('rigStephenHead', 'cold');
    WA.graded('rigStephenArm', 'cold');
    K.rimLight('rigStephenBody', false);
  },
  draw(g, tg, cam, S) {
    const jF = S.b('jailed') - 2, snF = S.b('strangled');
    const out = span(tg, snF, snF + 6);
    const sh = tg >= jF + 2 && tg < jF + 8 ? 10 * (1 - span(tg, jF + 2, jF + 8)) : 0;
    const camS = sh > 0 ? Object.assign({}, cam, {
      x: cam.x + (hash(Math.floor(tg) * 3.1) - 0.5) * sh * 2,
      y: cam.y + (hash(Math.floor(tg) * 6.7) - 0.5) * sh * 2,
    }) : cam;

    // Cell plate + cold shaft + candle snuffing cleanly at "strangled"
    WA.plane(g, camS, 1, g => {
      K.plate(g, K.plateBlur('cell', 3, 0.5) || A.cell, K.PLATE);
      const [cx, cy] = K.pp(0.255, 0.315);
      K.lightWash(g, cx, cy, 620, 'warm', 0.36 * (1 - out) * flicker(tg / FPS, 30, 0.09));
      K.lightShaft(g, 740, 480, 22, 240, 1180, 0.18, 'cool');
      if (out > 0.01) K.fill(g, '#05070a', 0.26 * out);
    });

    WA.plane(g, camS, 0.96, g => K.fogGroundBack(g, tg, 0.65, false));

    // §4.1 & §4.4 Cold Stephen rig {x:600, y:1990, h:1540}: lowered stiff arm (+14°), bowed head (-2°), NO jab!
    WA.plane(g, camS, 1.05, g => {
      K.drawRig(g, 'stephen', { x: 610, y: 1990, h: 1540, grade: 'cold', rim: 'cool' }, t => ({
        body: { dy: 1.5 * sin12(t, 0.25) },
        head: { rot: -2.0 + 0.5 * noise12(t, 3) },
        arm:  { rot: 14.0 + 0.5 * noise12(t, 5) },
      }), tg);
    });

    // Static foreground iron bars (d=1.12, pre-blurred σ4) positioned cleanly framing Stephen's face between vertical bars
    const bIm = K.plateBlur('bars', 4, 0.5) || A.bars;
    if (bIm) {
      WA.plane(g, camS, 1.12, g => {
        const slamK = E.inQuad(span(tg, jF, jF + 5));
        const oy = tg < jF ? -2100 : mix(-2100, 0, slamK);
        if (tg >= jF) cut(g, bIm, 535, 2200 + oy, 2340, { ay: 1, shadow: false, alpha: 0.90 });
      });
    }

    // Hanging iron chain & shackle gently swaying at upper-left (d=1.16)
    const cIm = K.plateBlur('chain', 3, 0.5) || A.chain;
    if (cIm) {
      WA.plane(g, camS, 1.16, g => {
        const swing = 2.0 * sin12(h12(tg), 0.35);
        cut(g, cIm, 115, -130, 1420, { ay: 0, rot: swing, shadow: false, alpha: 0.88 });
      });
    }
  },
});

// ------------------------------------------------------------------ REBURIAL: s24_reburial (1468–1582 = 48.93–52.73s)
WA.set('REBURIAL', {
  shots: ['s24_reburial'],
  assets: {
    nave: 'flow_raw/plate_peters_nave.jpg',
    bearers: 'cutouts/cut_pallbearers.png',
    bystanders: 'cutouts/fg_bystanders_reburial.png',
    fgCenser: 'cutouts/fg_incense_censer.png',
    fgPillar: 'cutouts/fg_stone_pillar.png',
  },
  bounds: K.PLATE,
  track: () => [
    [1468, 1.12, 0,  0, 0],
    [1582, 1.02, 0, 30, 0, 'linear'],
  ],
  prepare() {
    K.plateBlur('nave', 3, 0.5);
    K.fgProp('bystanders', 4, 0.72);
    K.fgProp('fgCenser', 4, 0.84);
    K.fgProp('fgPillar', 8, 0.60);
  },
  draw(g, tg, cam, S) {
    const s24 = S.f('s24'), lt = (tg - s24) / FPS;
    WA.plane(g, cam, 1, g => {
      K.plate(g, K.plateBlur('nave', 3, 0.5) || A.nave, K.PLATE);
      K.lightWash(g, 540, 1080, 740, 'warm', 0.24 * flicker(lt, 31, 0.06));
      // §4.5 Stained-window shaft at (720, 520) angle -28° — carries seamlessly across b24 light-match into s25!
      K.lightShaft(g, 720, 520, -28, 260, 1340, 0.28 * flicker(lt, 32, 0.05), 'warm');
    });

    WA.plane(g, cam, 0.96, g => K.fogGroundBack(g, tg, 0.65, true));

    // Pallbearers + coffin (540, 1840) h 1020 stepping at 12 fps
    WA.plane(g, cam, 1.08, g => {
      const bob = 5 * Math.abs(sin12(h12(tg), 1.35));
      const py = 1835;
      K.contactShadow(g, 540, py - 12, 820, 0.72);
      if (A.bearers) {
        cut(g, A.bearers, 540, py - bob, 1020, { shadow: false });
      }
    });

    // Solemn Roman mourners / bystanders watching from lower foreground (natural center opening keeps procession clear!)
    const bys = K.fgProp('bystanders', 4, 0.72);
    if (bys) {
      WA.plane(g, cam, 1.24, g => {
        const sway = 2.5 * Math.sin(lt * 1.1);
        cut(g, bys, 540 + sway, 2060, 620, { ay: 1, shadow: false, alpha: 0.94 });
      });
    }
    // Gently swinging Byzantine incense censer upper-right + carved stone columns outer edges
    const cen = K.fgProp('fgCenser', 4, 0.84);
    if (cen) {
      WA.plane(g, cam, 1.26, g => {
        const swing = 4.2 * Math.sin(lt * 1.45 + 0.6);
        cut(g, cen, 955, -50, 840, { ay: 0, rot: swing, shadow: false, alpha: 0.90 });
      });
    }
    const pil = K.fgProp('fgPillar', 8, 0.60);
    if (pil) {
      WA.plane(g, cam, 1.30, g => {
        cut(g, pil, -230, 2240, 2680, { ay: 1, shadow: false, alpha: 0.88 });
        cut(g, pil, 1310, 2240, 2680, { ay: 1, flip: true, shadow: false, alpha: 0.88 });
      });
    }
  },
});

// ------------------------------------------------------------------ DESK2: s25_banned (1582–1669) on BG2 Dark Church Wood!
WA.set('DESK2', {
  shots: ['s25_banned'],
  assets: {
    bg2: WA.BG.bg2,
    ms: 'cutouts/prop_charge_manuscript.png',
    seal: 'props/prop_wax_seal.png',
    fgCandle: 'cutouts/fg_tallow_candle.png',
    fgQuill: 'cutouts/fg_quill_inkwell.png',
  },
  bounds: K.SURF,
  track: () => [
    [1582, 1.06, 0, 0, 0],
    [1669, 1.00, 0, 0, 0, 'expoOut'],
  ],
  prepare(IMG) {
    K.plateBlur('bg2', 3, 0.5);
    K.fgProp('fgCandle', 5, 0.84);
    K.fgProp('fgQuill', 4, 0.86);
    // Clean single-sheet aged decree (cropped above hanging seal v<=0.795 + dimmed 65% once at ready -> high caption contrast!)
    if (IMG.ms) {
      const im = IMG.ms, cw = im.width, ch = Math.round(im.height * 0.795);
      const dc = WA.canvas(cw, ch), dg = dc.getContext('2d');
      dg.filter = 'brightness(0.66) saturate(0.85)';
      dg.drawImage(im, 0, 0, cw, ch, 0, 0, cw, ch);
      dg.filter = 'none';
      this._cleanDecree = dc;
    }
  },
  draw(g, tg, cam, S) {
    const s25 = S.f('s25'), bAt = Math.round(S.b('banned')) - 2;
    const sh = tg >= bAt && tg < bAt + 5 ? 7 * (1 - span(tg, bAt, bAt + 5)) : 0;
    const camS = sh > 0 ? Object.assign({}, cam, {
      x: cam.x + (hash(Math.floor(tg) * 5.9) - 0.5) * sh * 2,
      y: cam.y + (hash(Math.floor(tg) * 9.1) - 0.5) * sh * 2,
    }) : cam;

    // §2.1 BG2 dark church oak wood with warm stained-window bloom settling cleanly from b24 (Y 0.18 -> 0.10)
    const bloom = 1 - smooth(s25, s25 + 34, tg);
    WA.BG.drawBG2(g, tg, camS, { lx: 680, ly: 540, lr: 940, la: 0.16 + 0.14 * bloom, dark: 0.14 });

    // Stained-window shaft matching s24's (720, 520, -28°) fading softly after b24 handoff!
    WA.plane(g, camS, 1.02, g => {
      K.lightShaft(g, 720, 520, -28, 260, 1340, 0.10 + 0.16 * bloom, 'warm');
    });

    // §4.1 Single-sheet decree (540, 1080) + papal wax seal drop (6 f)!
    WA.plane(g, camS, 1.08, g => {
      const dec = this._cleanDecree || A.ms;
      if (dec) {
        K.contactShadow(g, 540, 1520, 720, 0.68);
        cut(g, dec, 540, 1080, 960, { ay: 0.5, rot: -1.6, shadow: false });
      }
      // Papal wax seal slams onto lower-right corner of decree in 6 f
      const sealAt = bAt - 4;
      if (tg >= sealAt && A.seal) {
        const k = E.inQuad(span(tg, sealAt, sealAt + 6));
        const sc = mix(1.55, 1.0, k);
        K.contactShadow(g, 785, 1465, 290 * sc, 0.65 * k);
        cut(g, A.seal, 780, 1410, 310 * sc, { ay: 0.5, rot: -5, alpha: mix(0.35, 1, k), shadow: false });
      }
    });

    // Matching physical desk corners (tallow candle bottom-left + quill & inkwell bottom-right — mirrors DESK1!)
    const cd = K.fgProp('fgCandle', 5, 0.84);
    const ql = K.fgProp('fgQuill', 4, 0.86);
    if (cd || ql) {
      WA.plane(g, camS, 1.22, g => {
        if (cd) {
          cut(g, cd, 98, 2045, 490, { ay: 1, flip: true, shadow: false, alpha: 0.90 });
          K.lightWash(g, 115, 1625, 400, 'warm', 0.22 * flicker(tg / FPS, 33, 0.08));
        }
        if (ql) {
          cut(g, ql, 918, 1935, 430, { ay: 1, shadow: false, alpha: 0.90 });
        }
      });
    }
  },
});

// ------------------------------------------------------------------ LEGACY: s25b_legacy (1669–1812) — Iconic close-up Formosus on plain BG1 dark umber!
// Clean dark church umber textured backdrop + close articulated Formosus rig + solemn pull-back into b25b boxcollapse -> s26_end!
WA.set('LEGACY', {
  shots: ['s25b_legacy'],
  assets: Object.assign({
    bg1: WA.BG.bg1,
  }, K.RIG_ASSETS.formosus),
  bounds: K.SURF,
  track: () => [
    [1669, 1.12, 0, -18, -0.3],
    [1812, 1.00, 0,   6,  0.0, 'cubicOut'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
    K.rimLight('rigFormosusBody', true);
  },
  draw(g, tg, cam, S) {
    const s25b = S.f('s25b_legacy'), lt = Math.max(0, (tg - s25b) / FPS);
    const endDim = smooth(1772, 1810, tg) * 0.14;

    // Plain cohesive BG1 dark umber church backdrop with warm chiaroscuro gallery halo behind Formosus
    WA.BG.drawBG1(g, tg, cam, { lx: 540, ly: 760, lr: 860, la: 0.22 - endDim * 0.4 });
    WA.plane(g, cam, 1, g => {
      if (endDim > 0.005) K.fill(g, '#070504', endDim);
      K.lightShaft(g, 380, 420, -24, 240, 1320, 0.20 * flicker(lt, 35, 0.05), 'warm');
    });

    // Subtle rising incense fog behind the close-up pope rig
    WA.plane(g, cam, 0.96, g => K.fogGroundBack(g, tg, 0.65, true));

    // Close-up majestic enthroned Formosus rig (h: 1620 -> huge iconic chiaroscuro portrait!)
    WA.plane(g, cam, 1.06, g => {
      K.lightWash(g, 540, 740, 680, 'warm', 0.22 * flicker(lt, 36, 0.06));
      K.drawRig(g, 'formosus', { x: 540, y: 2050, h: 1620, rim: 'warm' }, t => ({
        body: { dy: 2 * sin12(t, 0.35) },
        head: { rot: mix(2.2, 3.6, span(t, s25b, s25b + 140)) },
      }), tg);
    });
  },
});

// ------------------------------------------------------------------ BOARD2: s26_end (1812–1934) on BG1 Dark Umber!
WA.set('BOARD2', {
  shots: ['s26_end'],
  assets: {
    bg1: WA.BG.bg1,
  },
  bounds: K.SURF,
  track: () => [
    [1812, 1.00, 0, 0, 0],
    [1934, 1.02, 0, 0, 0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
  },
  draw(g, tg, cam, S) {
    const s26 = S.f('s26');
    // §2.1 BG1 warm dark umber — brings the whole film full-circle visually!
    WA.BG.drawBG1(g, tg, cam, { lx: 540, ly: 620, lr: 880, la: 0.20 });

    // Hourglass Eye crest blooms cleanly right on b25b implosion beat (f1812)!
    if (tg >= s26) {
      const ek = E.expoOut(span(tg, s26, s26 + 38));
      WA.plane(g, cam, 1.04, g => {
        K.lightWash(g, 540, 560, 620, 'warm', 0.22 * ek);
        g.save();
        g.globalAlpha = clamp(span(tg, s26, s26 + 8));
        crest(g, 540, 560, 420 * mix(0.84, 1, ek), { glow: 0.55 * ek });
        g.restore();
      });
    }
  },
});
})();

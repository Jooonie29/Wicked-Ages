// W2 — Act II: Escalation, Stage, Freeze & Ban (f547..1025):
//   DOCTOR (s09_doctor f547..600) — stern physician rig on BG2 + glowing amber urine flask
//   HALL   (s10_guildhall f600..666) — timber guildhall, council pair foreground, blurred dancers behind
//   STAGE  (s11_stage f666..714, s12_musicians f714..788, s13_spread f788..893, s14_reverse f893..949)
//   DECREE (s15_decree f949..1025) — BG2 parchment decree + Strasbourg city wax seal slam on "banned"
(function () {
'use strict';
const { W, H, FPS, E, DEG, clamp, mix, span, smooth, hash, flicker, h12, sin12, pulse, cut, IMG: A } = WA;
const K = WA.K;

// ------------------------------------------------------------------ 6. DOCTOR: s09_doctor (547..600) on BG2
WA.set('DOCTOR', {
  shots: ['s09_doctor'],
  assets: Object.assign({
    bg2: WA.BG.bg2,
    fgCandle: 'cutouts/fg_tallow_candle.png',
    fgQuill: 'cutouts/fg_quill_inkwell.png',
  }, K.rigAssets(['physician'])),
  bounds: K.SURF,
  track: () => [
    [547, 1.06,  0,   0,  0.0],
    [600, 1.14, 16, -24,  0.2, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg2', 3, 0.5);
    K.rimLight('rig_physician_body', true);
    K.fgProp('fgCandle', 5, 0.84);
    K.fgProp('fgQuill', 4, 0.84);
  },
  draw(g, tg, cam, S) {
    const hotF = S.b('hot_blood'); // f576
    const raiseK = E.expoOut(span(tg, hotF - 8, hotF + 8));

    WA.BG.drawBG2(g, tg, cam, { lx: 640, ly: 660, lr: 920, la: 0.22, dark: 0.16 });

    // Stern physician rig in black wool gown, lifting amber urine flask on "hot blood"!
    const ph = 1580, px = 505, py = 2040;
    const pose = t => ({
      body: { dy: 3 * sin12(t, 0.45), rot: mix(-0.8, 0.8, raiseK) },
      parts: {
        head:      { rot: mix(-1.8, 3.6, raiseK) + 0.8 * sin12(t, 0.35) },
        arm_flask: { rot: mix(4.5, -9.5, raiseK) + 1.2 * sin12(t, 0.55) },
      },
    });

    WA.plane(g, cam, 1.06, g => {
      // Warm golden backlight glow specifically illuminating the raised glass flask!
      const fx = px + 265, fy = py - ph * 0.78 - raiseK * 28;
      K.lightWash(g, fx, fy, 420, 'warm', (0.20 + 0.18 * raiseK) * flicker(tg / FPS, 21, 0.08));
      K.drawRig(g, 'physician', { x: px, y: py, h: ph, rim: 'warm' }, pose, tg);
      // Specular star glint right on the amber urine flask at "hot blood"
      const gl = Math.sin(clamp(span(tg, hotF - 4, hotF + 16)) * Math.PI);
      if (gl > 0.02) K.pinGlint(g, fx + 12, fy - 8, 66, gl * 0.92, true);
    });

    const cd = K.fgProp('fgCandle', 5, 0.84);
    const ql = K.fgProp('fgQuill', 4, 0.84);
    WA.plane(g, cam, 1.22, g => {
      if (cd) {
        cut(g, cd, 96, 2065, 520, { ay: 1, flip: true, shadow: false, alpha: 0.90 });
        K.lightWash(g, 114, 1620, 420, 'warm', 0.22 * flicker(tg / FPS, 22, 0.08));
      }
      if (ql) cut(g, ql, 935, 1955, 430, { ay: 1, shadow: false, alpha: 0.88 });
    });
  },
});

// ------------------------------------------------------------------ 7. HALL: s10_guildhall (600..666)
WA.set('HALL', {
  shots: ['s10_guildhall'],
  assets: Object.assign({
    guildhall: WA.PLATES.guildhall,
    council: 'cutouts/cut_council_pair.png',
    fgBanner: 'cutouts/fg_guild_banner.png',
    fgCandelabra: 'cutouts/fg_candelabra.png',
    fgPillar: 'cutouts/fg_stone_pillar.png',
  }, K.rigAssets(['troffea', 'dancer_a', 'dancer_b'])),
  bounds: K.PLATE,
  track: () => [
    [600, 1.00, 0,  16, 0.0],
    [666, 1.12, 0, -18, 0.3, 'linear'],
  ],
  prepare() {
    K.plateBlur('guildhall', 2.5, 0.5);
    K.bakeCrowdBank(['dancer_a', 'dancer_b', 'troffea']);
    K.fgProp('fgBanner', 4, 0.84);
    K.fgProp('fgCandelabra', 6, 0.80);
    K.fgProp('fgPillar', 8, 0.62);
  },
  draw(g, tg, cam) {
    WA.PLATES.drawGuildhall(g, tg, cam, { dark: 0.06, torch: 0.26 });
    WA.plane(g, cam, 0.96, g => K.fogGroundBack(g, tg, 0.62, true));

    // Glimpsed rack-focus dancers swaying in the shadowed center arcade behind the councillors
    const t12 = tg * 0.4;
    WA.plane(g, cam, 1.02, g => {
      [
        { rig: 'dancer_a', x: 405, y: 1580, h: 660, ph: 1, flip: false },
        { rig: 'troffea',  x: 540, y: 1560, h: 640, ph: 3, flip: false },
        { rig: 'dancer_b', x: 675, y: 1585, h: 660, ph: 5, flip: true  },
      ].forEach(d => {
        const k = Math.floor(t12 + d.ph) % 6;
        K.drawCrowdSprite(g, d.rig, k, 'far', { x: d.x, y: d.y, h: d.h, flip: d.flip, alpha: 0.90 });
      });
    });

    // Foreground Strasbourg councillors (tall h=1520 grounded y=1950 -> faces squarely upper-middle, clear above captions!)
    WA.plane(g, cam, 1.10, g => {
      const bob = 2.8 * sin12(h12(tg), 0.45);
      K.lightWash(g, 540, 960, 740, 'warm', 0.18 * flicker(tg / FPS, 24, 0.06));
      K.contactShadow(g, 540, 1935, 940, 0.68);
      if (A.council) cut(g, A.council, 540, 1950 + bob, 1520, { shadow: false });
    });

    // Timber guildhall depth props: banner upper-right, candelabra lower-left, carved stone pillars outer edges
    const ban = K.fgProp('fgBanner', 4, 0.84);
    const cnd = K.fgProp('fgCandelabra', 6, 0.80);
    const pil = K.fgProp('fgPillar', 8, 0.62);
    WA.plane(g, cam, 1.24, g => {
      if (ban) {
        const sw = 2.2 * Math.sin((tg / FPS) * 1.3 + 0.4);
        cut(g, ban, 975, -40, 860, { ay: 0, rot: sw, shadow: false, alpha: 0.90 });
      }
      if (cnd) {
        cut(g, cnd, 65, 2170, 1080, { ay: 1, shadow: false, alpha: 0.88 });
        K.lightWash(g, 85, 1210, 360, 'warm', 0.22 * flicker(tg / FPS, 25, 0.08));
      }
    });
    if (pil) {
      WA.plane(g, cam, 1.28, g => {
        cut(g, pil, -225, 2240, 2680, { ay: 1, shadow: false, alpha: 0.90 });
        cut(g, pil, 1305, 2240, 2680, { ay: 1, flip: true, shadow: false, alpha: 0.90 });
      });
    }
  },
});

// ------------------------------------------------------------------ 8. STAGE: s11..s14 (666..949)
const CROWD_S13 = WA.CROWD_SPEC([
  { n: 6, x0: 95,  x1: 985, y: 1510, h: 680, variant: 'far',   d: 1.03, jx: 34, jy: 16, enterF: [786, 845], seed: 10 },
  { n: 6, x0: 80,  x1: 1000, y: 1680, h: 900, variant: 'dim',  d: 1.07, jx: 42, jy: 20, enterF: [792, 866], seed: 11 },
  { n: 6, x0: 90,  x1: 990, y: 1890, h: 1120, variant: 'sharp', d: 1.11, jx: 36, jy: 22, enterF: [800, 874], seed: 12 },
]);

const DECK_DANCERS = [
  { rig: 'troffea',  x: 455, h: 620, ph: 0, flip: false },
  { rig: 'dancer_a', x: 545, h: 630, ph: 2, flip: false },
  { rig: 'dancer_b', x: 635, h: 615, ph: 4, flip: true  },
];

WA.set('STAGE', {
  shots: ['s11_stage', 's12_musicians', 's13_spread', 's14_reverse'],
  assets: Object.assign({
    market: WA.PLATES.market,
    farRow: 'cutouts/cut_crowd_far_row.png',
    bystanders: 'cutouts/fg_bystanders_reburial.png',
    fgLantern: 'cutouts/fg_hanging_lantern.png',
    fgBarrels: 'cutouts/fg_barrel_crates.png',
    fgBaskets: 'cutouts/fg_empty_baskets.png',
    fgStraw: 'cutouts/fg_cobble_straw_edge.png',
  }, K.rigAssets(['stage', 'drummer', 'piper', 'troffea', 'dancer_a', 'dancer_b', 'dancer_c'])),
  bounds: K.PLATE,
  track: () => [
    // R3 continuous camera flow: smooth stage rise (s11->s12) -> gentle musicians hold -> sweeping pull-out (s13) -> cold settle (s14)!
    [666, 1.02,  0,   95,  0.0],
    [762, 1.18,  0, -140, -0.2, 'cubicInOut'],
    [794, 1.19,  0, -148, -0.2, 'linear'],
    [893, 0.96,  0,  110,  0.3, 'cubicInOut'],
    [949, 1.00,  0,  100,  0.0, 'cubicOut'],
  ],
  prepare() {
    K.plateBlur('market', 2.5, 0.5);
    K.bakeCrowdBank(['dancer_a', 'dancer_b', 'dancer_c', 'troffea']);
    K.prebakeRigGrade('stage', 'cold');
    K.prebakeRigGrade('drummer', 'cold');
    K.prebakeRigGrade('piper', 'cold');
    K.fgProp('farRow', 6, 0.50);
    K.fgProp('bystanders', 9, 0.48);
    K.fgProp('fgLantern', 4, 0.86);
    K.fgProp('fgBarrels', 5, 0.78);
    K.fgProp('fgBaskets', 5, 0.80);
    K.fgProp('fgStraw', 5, 0.74);
  },
  draw(g, tg, cam, S) {
    const s12 = S.f('s12'), s13 = S.f('s13'), s14 = S.f('s14');
    const builtF = S.b('built');       // 696
    const stageF = S.b('stage');       // 706
    const hiredF = S.b('hired');       // 724
    const revF   = S.b('reversed');    // 919
    const isFreeze = tg >= s14;        // HARD FREEZE at f893!

    // Camera shake: subtle slam on stage deck drop, escalating frenzy shake in s13, sharp 10f jolt on s14 dismantle!
    let shake = 0;
    if (tg >= builtF && tg < builtF + 7) shake = 5.5 * (1 - span(tg, builtF, builtF + 7));
    if (tg >= s13 + 22 && tg < s14) shake = 3.6 * smooth(s13 + 22, s14 - 4, tg);
    if (tg >= revF && tg < revF + 12) shake = 9.5 * (1 - span(tg, revF, revF + 12));
    const camS = shake > 0.05 ? Object.assign({}, cam, {
      x: cam.x + (hash(Math.floor(tg) * 4.3) - 0.5) * 2 * shake,
      y: cam.y + (hash(Math.floor(tg) * 7.9 + 1) - 0.5) * 2 * shake,
    }) : cam;

    const coldK = smooth(s14 - 1, s14 + 4, tg);
    WA.PLATES.drawMarket(g, tg, camS, {
      dark: 0.06,
      torch: mix(0.28, 0.14, coldK),
      cold: coldK > 0.3,
      coldA: 0.36 * coldK,
    });

    // Distant crowd row during s13 & frozen s14
    const farIm = K.fgProp('farRow', 6, 0.50);
    const farA = smooth(s13 + 10, s13 + 38, tg);
    if (farIm && farA > 0.01) {
      WA.plane(g, camS, 1.01, g => {
        const tRef = isFreeze ? s14 - 1 : tg;
        const bob = 4 * Math.abs(sin12(h12(tRef), 1.8));
        cut(g, farIm, 280, 1440 - bob, 300, { shadow: false, alpha: 0.78 * farA });
        cut(g, farIm, 800, 1445 - bob * 0.8, 300, { flip: true, shadow: false, alpha: 0.78 * farA });
      });
    }

    WA.plane(g, camS, 0.96, g => K.fogGroundBack(g, tg, 0.65, !isFreeze));

    // ---- Stage 3-slice assembly (s11) -> steady deck (s12-13) -> fly-apart dismantle (s14 @ reversed 919!) ----
    const stX = 540, stY = 1465, stH = 920;
    const deckY = stY - stH * 0.445; // exact standing deck y (~1055)

    // s11 assembly curves
    const kLegs  = E.expoOut(span(tg, 672, 686));
    const kTop   = E.inQuad(span(tg, builtF - 6, builtF + 2));
    const kPosts = E.outBack(span(tg, stageF - 4, stageF + 8));

    // s14 fly-apart curves (at reversed@919)
    const dT = Math.max(0, (tg - revF) / FPS);
    const fly = tg >= revF;
    const slices = {
      legs: {
        dx: fly ? -190 * dT : 0,
        dy: fly ? 260 * dT * dT + 90 * dT : mix(260, 0, kLegs),
        rot: fly ? -34 * dT : mix(-5, 0, kLegs),
        alpha: fly ? clamp(1 - dT * 1.1, 0, 1) : kLegs,
      },
      top: {
        dx: fly ? 240 * dT : 0,
        dy: fly ? -210 * dT + 560 * dT * dT : mix(-520, 0, kTop),
        rot: fly ? 42 * dT : 0,
        alpha: fly ? clamp(1 - dT * 0.95, 0, 1) : clamp(span(tg, builtF - 7, builtF - 2)),
      },
      posts: {
        dx: fly ? -290 * dT : 0,
        dy: fly ? -320 * dT + 480 * dT * dT : mix(340, 0, clamp(kPosts, 0, 1.15)),
        rot: fly ? -58 * dT : mix(4, 0, clamp(kPosts)),
        alpha: fly ? clamp(1 - dT * 1.05, 0, 1) : clamp(span(tg, stageF - 5, stageF + 1)),
      },
    };

    WA.plane(g, camS, 1.04, g => {
      K.drawStage(g, stX, stY, stH, {
        grade: isFreeze ? 'cold' : null,
        shadow: !fly,
        slices,
      });

      // Hammering dust burst when stage deck slams down on built@696
      const buildDust = Math.sin(clamp(span(tg, builtF, builtF + 16)) * Math.PI);
      if (buildDust > 0.02) {
        K.dustPuff(g, stX - 240, stY - 220, 150 * (0.7 + 0.6 * span(tg, builtF, builtF + 16)), 0.62 * buildDust);
        K.dustPuff(g, stX + 240, stY - 220, 150 * (0.7 + 0.6 * span(tg, builtF, builtF + 16)), 0.62 * buildDust);
      }

      // Musicians (drummer left, piper right) + 3 deck dancers on the stage!
      const musIn = E.expoOut(span(tg, hiredF - 4, hiredF + 12));
      const stageFade = fly ? clamp(1 - dT * 2.4, 0, 1) : 1;
      if (musIn > 0.01 && stageFade > 0.01) {
        const freezeTg = isFreeze ? s14 - 1 : tg;
        const musAlpha = musIn * stageFade;
        const mGrade = isFreeze ? 'cold' : null;
        K.lightWash(g, stX, deckY - 320, 620, isFreeze ? 'cool' : 'warm', 0.24 * musAlpha * flicker(tg / FPS, 27, 0.08));

        // 3 deck dancers behind/between the musicians
        DECK_DANCERS.forEach(dd => {
          const k = Math.floor(freezeTg * 0.4 + dd.ph) % 6;
          const v = isFreeze ? 'cold' : 'sharp';
          K.drawCrowdSprite(g, dd.rig, k, v, { x: dd.x, y: deckY + 12, h: dd.h, flip: dd.flip, alpha: musAlpha * 0.94 });
        });

        // Live Drummer (left side of stage) & Piper (right side of stage) planted squarely ON the wooden deck!
        const dPose = K.drummerPose(freezeTg, { frenzy: 1.0, frozen: isFreeze, h: 650 });
        const pPose = K.piperPose(freezeTg, { frenzy: 1.0, frozen: isFreeze, h: 650 });
        K.drawRig(g, 'drummer', { x: 295 - (1 - musIn) * 160, y: deckY + 8, h: 650, grade: mGrade, alpha: musAlpha }, dPose, freezeTg);
        K.drawRig(g, 'piper',   { x: 785 + (1 - musIn) * 160, y: deckY + 8, h: 650, grade: mGrade, alpha: musAlpha }, pPose, freezeTg);
      }

      // Flying wood splinters & dust explosion during s14 dismantle!
      if (fly && dT < 1.1) {
        const dustA = clamp(1 - dT * 1.15, 0, 1);
        K.dustPuff(g, stX, deckY, 280 + dT * 340, 0.72 * dustA);
        K.dustPuff(g, stX - 180, deckY + 60, 210 + dT * 260, 0.55 * dustA);
        K.dustPuff(g, stX + 180, deckY + 60, 210 + dT * 260, 0.55 * dustA);
        g.save();
        for (let i = 0; i < 22; i++) {
          const ang = (hash(i * 5.1) - 0.5) * 2.8 - Math.PI * 0.5;
          const spd = 280 + hash(i * 9.3) * 520;
          const sx = stX + (hash(i * 3.7) - 0.5) * 540 + Math.cos(ang) * spd * dT;
          const sy = deckY + (hash(i * 2.9) - 0.5) * 160 + Math.sin(ang) * spd * dT + 680 * dT * dT;
          const rot = (hash(i * 11.7) - 0.5) * 380 * dT;
          const sw = 18 + hash(i * 7.1) * 38, sh = 6 + hash(i * 13.3) * 10;
          g.save();
          g.globalAlpha = dustA * 0.92;
          g.translate(sx, sy); g.rotate(rot * DEG);
          g.fillStyle = i % 2 ? '#593d24' : '#3d2817';
          g.fillRect(-sw / 2, -sh / 2, sw, sh);
          g.restore();
        }
        g.restore();
      }
    });

    // ---- Ground square surging crowd in s13 (and FROZEN cold in s14!) ----
    if (tg >= s13 - 4) {
      const freezeTg = isFreeze ? s14 - 1 : tg;
      const t12Base = freezeTg * 0.4;
      CROWD_S13.forEach(c => {
        const a = smooth(c.enterF, c.enterF + 14, Math.min(tg, s14));
        if (a <= 0.01) return;
        const k = Math.floor(t12Base * c.rate + c.phase) % 6;
        const v = isFreeze ? 'cold' : c.variant;
        WA.plane(g, camS, c.d, g => {
          K.drawCrowdSprite(g, c.rig, k, v, { x: c.x, y: c.y, h: c.h, flip: c.flip, alpha: a * (isFreeze ? 0.92 : 1) });
          if (!isFreeze && c.variant === 'sharp' && (k === 0 || k === 3) && a > 0.7) {
            K.dustPuff(g, c.x, c.y - 6, 68, 0.30);
          }
        });
      });
    }

    // Foreground depth props: hanging lantern + baskets + straw + S13 spectators (ONLY S13!)
    const lan = K.fgProp('fgLantern', 4, 0.86);
    const bar = K.fgProp('fgBarrels', 5, 0.78);
    const bsk = K.fgProp('fgBaskets', 5, 0.80);
    const stw = K.fgProp('fgStraw', 5, 0.74);
    const bys = K.fgProp('bystanders', 9, 0.48);
    const bysA = smooth(s13, s13 + 14, tg) * (1 - smooth(s14 - 2, s14 + 4, tg));

    WA.plane(g, camS, 1.24, g => {
      if (lan) {
        const sw = isFreeze ? 0.5 : 3.4 * Math.sin((tg / FPS) * 1.7 + 0.3);
        cut(g, lan, 26, -125, 650, { ax: 0.38, ay: 0, rot: sw, shadow: false, alpha: 0.88 });
        if (!isFreeze) K.lightWash(g, 80, 325, 380, 'warm', 0.20 * flicker(tg / FPS, 28, 0.09));
      }
      if (bar && tg < s13 + 12) {
        const ba = 1 - smooth(s13 - 2, s13 + 12, tg);
        cut(g, bar, -20, 2065, 520, { ax: 0.18, ay: 1, shadow: false, alpha: 0.88 * ba });
      }
      if (bsk) cut(g, bsk, 1085, 2045, 480, { ax: 0.85, ay: 1, shadow: false, alpha: 0.86 });
      if (stw) cut(g, stw, 540, 2075, 300, { ax: 0.5, ay: 1, shadow: false, alpha: 0.76 });
      if (bys && bysA > 0.01) {
        cut(g, bys, 605, 2210, 840, { ay: 1, shadow: false, alpha: 0.94 * bysA });
      }
    });
  },
});

// ------------------------------------------------------------------ 9. DECREE: s15_decree (949..1025) on BG2
WA.set('DECREE', {
  shots: ['s15_decree'],
  assets: {
    bg2: WA.BG.bg2,
    parch: 'props/prop_loose_parchment.png',
    citySeal: 'props/prop_city_wax_seal.png',
    fgCandle: 'cutouts/fg_tallow_candle.png',
    fgQuill: 'cutouts/fg_quill_inkwell.png',
  },
  bounds: K.SURF,
  track: () => [
    [949,  1.06, 0,  0, 0],
    [1025, 1.00, 0,  0, 0, 'expoOut'],
  ],
  prepare(IMG) {
    K.plateBlur('bg2', 3, 0.5);
    K.fgProp('fgCandle', 5, 0.84);
    K.fgProp('fgQuill', 4, 0.86);
    // Pre-dim loose parchment once at ready so crimson "banned." & white captions read razor-sharp!
    if (IMG.parch) {
      const im = IMG.parch, c = WA.canvas(im.width, im.height), g = c.getContext('2d');
      g.filter = 'brightness(0.72) saturate(0.88)';
      g.drawImage(im, 0, 0);
      g.filter = 'none';
      this._dimParch = c;
    }
  },
  draw(g, tg, cam, S) {
    const banF = Math.round(S.b('banned')); // 1001
    const sealAt = banF - 4;
    const sh = tg >= banF && tg < banF + 6 ? 8 * (1 - span(tg, banF, banF + 6)) : 0;
    const camS = sh > 0 ? Object.assign({}, cam, {
      x: cam.x + (hash(Math.floor(tg) * 5.7) - 0.5) * 2 * sh,
      y: cam.y + (hash(Math.floor(tg) * 8.3) - 0.5) * 2 * sh,
    }) : cam;

    WA.BG.drawBG2(g, tg, camS, { lx: 460, ly: 560, lr: 940, la: 0.20, dark: 0.14 });

    WA.plane(g, camS, 1.08, g => {
      const doc = this._dimParch || A.parch;
      if (doc) {
        K.contactShadow(g, 540, 1475, 740, 0.68);
        cut(g, doc, 540, 990, 1120, { ay: 0.5, rot: -1.8, shadow: false });
      }

      // Strasbourg city red wax seal slams decisively onto decree on "banned"!
      if (tg >= sealAt && A.citySeal) {
        const k = E.inQuad(span(tg, sealAt, sealAt + 5));
        const sc = mix(1.65, 1.0, k);
        const sx = 635, sy = 1045;
        K.contactShadow(g, sx + 8, sy + 165, 340 * sc, 0.70 * k);
        cut(g, A.citySeal, sx, sy, 420 * sc, { ay: 0.5, rot: -6, alpha: mix(0.35, 1, k), shadow: false });
      }
    });

    const cd = K.fgProp('fgCandle', 5, 0.84);
    const ql = K.fgProp('fgQuill', 4, 0.86);
    WA.plane(g, camS, 1.22, g => {
      if (cd) {
        cut(g, cd, 96, 2050, 500, { ay: 1, flip: true, shadow: false, alpha: 0.90 });
        K.lightWash(g, 114, 1620, 400, 'warm', 0.22 * flicker(tg / FPS, 31, 0.08));
      }
      if (ql) cut(g, ql, 920, 1935, 430, { ay: 1, shadow: false, alpha: 0.90 });
    });
  },
});
})();

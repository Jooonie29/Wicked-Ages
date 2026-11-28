// W3 — Act III Palace, Infant Heir & Archival Records (f1121..1499):
//   PALACE  (s14_palace f1121..1216) — Qianqing Palace trembling, Tianqi Emperor recoiling/fleeing with imperial guard
//   HEIR    (s15_heir   f1216..1294) — Solemn cold BG1, still folded yellow imperial silk cradle cloth (zero gore)
//   RECORDS (s16_shilu f1294..1356, s17_gazette f1356..1421, s18_apology f1421..1499)
//            — Shared-rail BG2 documentary desk: Ming Shilu (537) -> Tianbian Dichao (20,000) -> Jade Seal cinnabar slam!
(function () {
'use strict';
const { W, H, FPS, E, DEG, TAU, clamp, mix, span, smooth, hash, flicker, h12, sin12, cut, IMG: A } = WA;
const K = WA.K;

// ------------------------------------------------------------------ 11. PALACE: s14_palace (1121..1216)
WA.set('PALACE', {
  shots: ['s14_palace'],
  assets: Object.assign({
    palace: WA.PLATES.palace,
    fgPillar: 'cutouts/fg_ming_pillar.png',
    fgLantern: 'cutouts/fg_ming_lantern.png',
  }, K.rigAssets(['emperor', 'palace_guard'])),
  bounds: K.PLATE,
  track: () => [
    // Urgent push-in + pan tracking Emperor Tianqi fleeing Qianqing Palace!
    [1121, 1.02,  25, 25,  0.0],
    [1216, 1.18, -32, -8, -0.5, 'cubicInOut'],
  ],
  prepare() {
    K.plateBlur('palace', 2.4, 0.5);
    K.rimLight('rig_emperor_body', true);
    K.rimLight('rig_palace_guard_body', true);
    K.fgProp('fgPillar', 6, 0.72);
    K.fgProp('fgLantern', 4, 0.88);
  },
  draw(g, tg, cam, S) {
    const fledF = Math.round(S.b('fled')); // ~1187
    const tremor = mix(1.0, 0.35, span(tg, 1121, 1216));
    const shX = tremor * 10 * (hash(Math.floor(tg) * 5.7) - 0.5) * 2;
    const shY = tremor * 9  * (hash(Math.floor(tg) * 8.9 + 2) - 0.5) * 2;

    g.save();
    g.translate(shX, shY);
    WA.PLATES.drawPalace(g, tg, cam, { dark: 0.08, torch: 0.28 });

    // Imperial palace guard bracing in slightly deeper plane (clear separation behind emperor)
    const fleeK = E.cubicInOut(span(tg, 1138, 1214));
    WA.plane(g, cam, 1.05, g => {
      const gPose = K.fleePose(tg, { panic: 0.65, rate: 2.2, h: 1240 });
      K.drawRig(g, 'palace_guard', { x: mix(775, 670, fleeK), y: 1855, h: 1240, rim: 'warm' }, gPose, tg);
    });

    // Hero Tianqi Emperor rushing leftward across the flat Qianqing hall floor!
    WA.plane(g, cam, 1.09, g => {
      const ex = mix(560, 395, fleeK);
      const ePose = K.fleePose(tg, { panic: mix(0.45, 0.95, smooth(fledF - 25, fledF + 10, tg)), rate: 2.5, h: 1380 });
      K.lightWash(g, ex, 1120, 580, 'warm', 0.24 * flicker(tg / FPS, 25, 0.09));
      K.drawRig(g, 'emperor', { x: ex, y: 1935, h: 1380, rim: 'warm' }, ePose, tg);
    });

    // Falling plaster dust from the shaking golden dougong ceiling
    WA.plane(g, cam, 1.14, g => {
      for (let i = 0; i < 14; i++) {
        const sd = i * 31.3 + 5;
        const px = 120 + hash(sd) * 840;
        const py = ((tg - 1121) * (12 + hash(sd + 1) * 14) + hash(sd + 2) * 1800) % 1920;
        K.dustPuff(g, px, py, 20 + hash(sd + 3) * 28, 0.22 * tremor);
      }
    });

    // Authentic Ming palace lacquer pillar + violently swinging palace lantern
    const pil = K.fgProp('fgPillar', 6, 0.72);
    const lan = K.fgProp('fgLantern', 4, 0.88);
    WA.plane(g, cam, 1.25, g => {
      if (pil) cut(g, pil, -35, 2070, 2200, { ax: 0.2, ay: 1, shadow: false, alpha: 0.92 });
      if (lan) {
        const wildSwing = 9.5 * Math.sin((tg / FPS) * 3.4);
        cut(g, lan, 1020, -45, 720, { ax: 0.54, ay: 0, flip: true, rot: wildSwing, shadow: false, alpha: 0.92 });
        K.lightWash(g, 970 + wildSwing * 5, 430, 440, 'warm', 0.28 * flicker(tg / FPS, 26, 0.12));
      }
    });
    g.restore();
  },
});

// ------------------------------------------------------------------ 12. HEIR: s15_heir (1216..1294) on BG1 Cold
WA.set('HEIR', {
  shots: ['s15_heir'],
  assets: {
    bg1: WA.BG.bg1,
    cloth: 'props/prop_imperial_cradle_cloth.png',
    fgLamp: 'cutouts/fg_ming_oil_lamp.png',
  },
  bounds: K.SURF,
  track: () => [
    [1216, 1.00, 0,   4, 0.0],
    [1294, 1.05, 0, -10, 0.0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
    WA.graded('bg1', 'cold');
    K.fgProp('fgLamp', 5, 0.74);
  },
  draw(g, tg, cam) {
    WA.BG.drawBG1(g, tg, cam, { cold: true, lx: 540, ly: 860, lr: 820, la: 0.13, dark: 0.44 });

    // Dignified, non-graphic emblem: empty folded yellow imperial silk infant blanket — completely still
    WA.plane(g, cam, 1.06, g => {
      K.lightWash(g, 540, 885, 580, 'warm', 0.15 * flicker(tg / FPS, 28, 0.04));
      K.contactShadow(g, 540, 1135, 680, 0.74);
      if (A.cloth) {
        cut(g, A.cloth, 540, 905, 490, { ay: 0.5, shadow: false });
      }
    });

    const lp = K.fgProp('fgLamp', 5, 0.74);
    if (lp) {
      WA.plane(g, cam, 1.22, g => {
        cut(g, lp, 125, 2050, 480, { ay: 1, shadow: false, alpha: 0.86 });
        K.lightWash(g, 125, 1670, 360, 'warm', 0.16 * flicker(tg / FPS, 29, 0.06));
      });
    }
  },
});

// ------------------------------------------------------------------ 13. RECORDS: Shared-Rail BG2 Desk Sequence
//   s16_shilu (1294..1356) -> s17_gazette (1356..1421) -> s18_apology (1421..1499)
WA.set('RECORDS', {
  shots: ['s16_shilu', 's17_gazette', 's18_apology'],
  assets: {
    bg2: WA.BG.bg2,
    shilu: 'props/prop_ming_shilu_scroll.png',
    gazette: 'props/prop_tianbian_gazette.png',
    seal: 'props/prop_imperial_jade_seal.png',
    fgInk: 'cutouts/fg_ming_brush_inkstone.png',
    fgLamp: 'cutouts/fg_ming_oil_lamp.png',
  },
  bounds: K.SURF,
  track: () => [
    // Smooth shared-rail pan across the three archival stations on one continuous rosewood desk!
    [1294, 1.02, -32,  0, 0.0],
    [1356, 1.05,   0, -8, 0.0, 'cubicInOut'],
    [1421, 1.05,  28, -8, 0.0, 'cubicInOut'],
    [1499, 1.08,  10, -14, 0.0, 'easeOut'],
  ],
  prepare() {
    K.plateBlur('bg2', 3, 0.5);
    K.fgProp('fgInk', 4, 0.86);
    K.fgProp('fgLamp', 5, 0.84);
  },
  draw(g, tg, cam, S) {
    const s16 = S.f('s16'), s17 = S.f('s17'), s18 = S.f('s18');
    const apolF = Math.round(S.b('apology')); // ~1463 ("public apology")
    // Two smooth horizontal rail slides across the desk:
    //   rail1: s16 (Ming Shilu) -> s17 (Tianbian Dichao)
    //   rail2: s17 (Tianbian Dichao) -> s18 (Jade Seal + Vermilion Edict Stamp)
    const p1 = E.cubicInOut(span(tg, s17 - 10, s17 + 12));
    const p2 = E.cubicInOut(span(tg, s18 - 10, s18 + 12));
    const railX = -p1 * 1140 - p2 * 1140;

    // Impact shake right when the jade imperial seal slams down!
    const slamT = tg - (apolF - 2);
    const slamSh = slamT >= 0 && slamT < 14 ? (1 - slamT / 14) * 12 : 0;
    const shX = slamSh * (hash(Math.floor(tg) * 4.3) - 0.5) * 2;
    const shY = slamSh * (hash(Math.floor(tg) * 6.7 + 1) - 0.5) * 2;

    g.save();
    g.translate(shX, shY);
    WA.BG.drawBG2(g, tg, cam, { lx: 460, ly: 640, lr: 960, la: 0.22, dark: 0.14 });

    // ---- Station 1 (s16): Official Ming Shilu ledger + brass magnifier + odometer 537 ----
    const x1 = 540 + railX;
    if (x1 > -650 && x1 < 1730) {
      const drawShilu = gg => {
        if (A.shilu) cut(gg, A.shilu, x1, 955, 580, { ay: 0.5, shadow: false });
      };
      WA.plane(g, cam, 1.07, g => {
        K.contactShadow(g, x1, 1235, 760, 0.72);
        drawShilu(g);
        // Gold magnifier gliding across the court chronicle columns
        const lk = E.cubicInOut(span(tg, s16 + 4, s17 - 6));
        K.drawLoupe(g, x1 + mix(-145, 130, lk), 935 + mix(45, -35, lk), 134, drawShilu, {
          zoom: 1.44, alpha: smooth(s16, s16 + 8, tg) * (1 - p1), angle: 42, tg,
        });
      });
      // Brass mechanical counter locking sharply onto official Ming Shilu toll: 537
      WA.plane(g, cam, 1.12, g => {
        const oa = smooth(s16 + 6, s16 + 16, tg) * (1 - p1);
        if (oa > 0.01) {
          g.save(); g.globalAlpha = oa;
          K.brassOdometer(g, ['120', '280', '410', '495', '537'], x1, 465, tg, s16 + 12, s16 + 42, {
            w: 440, h: 175, font: WA.F.sc(112), lineH: 138, dy: 6,
          });
          g.restore();
        }
      });
    }

    // ---- Station 2 (s17): Tianbian Dichao woodblock gazette + odometer snapping to 20,000! ----
    const x2 = 540 + 1140 + railX;
    if (x2 > -650 && x2 < 1730) {
      const drawGaz = gg => {
        if (A.gazette) cut(gg, A.gazette, x2, 965, 760, { ay: 0.5, rot: -1.5, shadow: false });
      };
      WA.plane(g, cam, 1.07, g => {
        K.contactShadow(g, x2, 1340, 560, 0.72);
        drawGaz(g);
      });
      // Odometer escalating rapidly from 537 -> 20,000!
      WA.plane(g, cam, 1.12, g => {
        const oa = p1 * (1 - p2);
        if (oa > 0.01) {
          g.save(); g.globalAlpha = oa;
          K.brassOdometer(g, ['537', '3,000', '8,500', '14,000', '20,000'], x2, 435, tg, s17 + 8, s17 + 44, {
            w: 540, h: 175, font: WA.F.sc(108), lineH: 138, dy: 6,
          });
          g.restore();
        }
      });
    }

    // ---- Station 3 (s18): Imperial Self-Reproach Edict + Jade Dragon Seal & Vermilion Cinnabar Stamp! ----
    const x3 = 540 + 2280 + railX;
    if (x3 > -650 && x3 < 1730) {
      WA.plane(g, cam, 1.07, g => {
        // Aged decree sheet beneath the seal
        if (A.gazette) {
          K.contactShadow(g, x3, 1290, 540, 0.70);
          cut(g, A.gazette, x3, 930, 720, { ay: 0.5, rot: 1.2, shadow: false, alpha: 0.92 });
        }
        // Vermilion cinnabar square imperial seal stamp appears right on the slam!
        const stampIn = E.expoOut(span(tg, apolF - 2, apolF + 6));
        if (stampIn > 0.01) {
          g.save();
          g.translate(x3 - 110, 775);
          g.rotate(-3.5 * DEG);
          g.scale(mix(1.35, 1.0, stampIn), mix(1.35, 1.0, stampIn));
          g.globalAlpha = 0.88 * stampIn;
          // Crisp Ming vermilion square cinnabar seal mark (#DC2E26 — reserved crimson accent #3!)
          g.strokeStyle = '#DC2E26'; g.lineWidth = 10;
          g.strokeRect(-72, -72, 144, 144);
          g.strokeStyle = 'rgba(220,46,38,0.72)'; g.lineWidth = 3.5;
          g.strokeRect(-54, -54, 108, 108);
          // Symmetrical classical imperial square seal motif (concentric pillars + central diamond crest)
          g.fillStyle = 'rgba(220,46,38,0.84)';
          g.fillRect(-40, -40, 80, 9);
          g.fillRect(-40,  31, 80, 9);
          g.fillRect(-40, -40, 9, 80);
          g.fillRect( 31, -40, 9, 80);
          g.fillRect(-20, -24, 40, 6);
          g.fillRect(-20,  18, 40, 6);
          g.save();
          g.rotate(Math.PI / 4);
          g.fillRect(-11, -11, 22, 22);
          g.restore();
          g.restore();
          K.lightWash(g, x3 - 110, 775, 320, 'crimson', 0.24 * (1 - stampIn * 0.45));
        }

        // Carved green nephrite jade dragon seal + porcelain cinnabar box slamming into lower-right desk foreground
        if (A.seal) {
          const dropK = E.expoOut(span(tg, apolF - 8, apolF + 4));
          const sy = mix(820, 1065, dropK);
          const scH = mix(540, 460, dropK);
          K.contactShadow(g, x3 + 65, 1245, 580, 0.72 * dropK);
          cut(g, A.seal, x3 + 65, sy, scH, { ay: 0.5, shadow: false, alpha: smooth(s18, s18 + 10, tg) });
        }
      });
    }

    const ik = K.fgProp('fgInk', 4, 0.86);
    const lp = K.fgProp('fgLamp', 5, 0.84);
    WA.plane(g, cam, 1.22, g => {
      if (lp) {
        cut(g, lp, 96, 2055, 490, { ay: 1, shadow: false, alpha: 0.90 });
        K.lightWash(g, 96, 1665, 400, 'warm', 0.22 * flicker(tg / FPS, 31, 0.08));
      }
      if (ik) cut(g, ik, 935, 1985, 350, { ay: 1, flip: true, shadow: false, alpha: 0.90 });
    });
    g.restore();
  },
});
})();

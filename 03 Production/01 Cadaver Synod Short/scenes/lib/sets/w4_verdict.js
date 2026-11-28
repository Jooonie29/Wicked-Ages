// W4 (tg 898–1005): VELVET -> BG1 Dark Umber (s16_hand warm/neutral -> s17_cut cold-graded crossfade).
// Fixes User Point 7: ZERO cropped rectangular light leaks (alpha-masked glintSprite + pinGlint + wide radial lightWash),
// ZERO red "fingers" over cuff, ZERO "THREE FIN" crop; clean articulated hand rig + gravity-falling severed 3 fingers!
(function () {
'use strict';
const { W, H, FPS, C, E, DEG, clamp, mix, span, smooth, hash, flicker, h12, sin12, cut, IMG: A } = WA, K = WA.K;

// Exact cut line UV across ONLY the 3 blessing fingers (thumb, index, middle — stops cleanly before folded ring & pinky)
const CUT_LINE_UV = [[0.145, 0.415], [0.285, 0.372], [0.355, 0.300], [0.540, 0.288], [0.678, 0.296]];

WA.set('VELVET', {
  shots: ['s16_hand', 's17_cut'],
  assets: Object.assign({
    bg1: WA.BG.bg1,
    rubble: 'props/fx_rubble.png',
    fgCandle: 'cutouts/fg_tallow_candle.png',
  }, K.RIG_ASSETS.hand),
  bounds: K.SURF,
  track: () => [
    // s16: gentle pull-back 1.10 -> 1.00 as hand rises smoothly
    [898, 1.10, 0,  40, 0],
    [971, 1.00, 0,   0, 0, 'expoOut'],
    // s17: holds steady on sever, then subtle slow drop into b17 rot-whip
    [986, 1.00, 0,   0, 0, 'linear'],
    [1005, 1.04, 0, -35, 0, 'easeIn'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
    WA.graded('bg1', 'cold');
    K.fgProp('fgCandle', 7, 0.80);
    WA.graded('fgCandle', 'cold');
    K.rimLight('rigHandBase', true);
    K.rimLight('rigHandBaseCut', false);
  },
  draw(g, tg, cam, S) {
    const s16 = S.f('s16'), s17 = S.f('s17');
    const coldK = smooth(s17, s17 + 8, tg); // §2.1: 8-frame cold grade crossfade on BG1!

    // §2.1 BG1 dark umber smoothly crossfading warm/neutral -> cold over 8 frames (ZERO slate velvet, ZERO flash!)
    WA.plane(g, cam, 1, g => {
      const warmBg = K.plateBlur('bg1', 2, 0.5) || A.bg1;
      const coldBg = WA.graded('bg1', 'cold') || warmBg;
      const dx = Math.sin(tg * 0.003) * 18;
      g.save(); g.translate(dx, 0);
      K.plate(g, warmBg, K.SURF, 1);
      if (coldK > 0.01) K.plate(g, coldBg, K.SURF, coldK);
      g.restore();
      K.fill(g, '#080605', 0.34 * (1 - coldK));
      if (coldK > 0.01) K.fill(g, '#0b121c', 0.34 * coldK);
      // Wide radial key light from upper-left (r=780, falls strictly to 0 — NEVER cropped!)
      K.lightWash(g, 380, 480, 780, 'warm', (0.16 * (1 - coldK)) * flicker(tg / FPS, 21, 0.06));
      if (coldK > 0.01) K.lightWash(g, 680, 560, 740, 'cool', 0.16 * coldK);
    });

    // Articulated Hand Rig {x:700, y:1800, h:1150} (pixels-locked across b16 cut — ZERO pop!)
    WA.plane(g, cam, 1.06, g => {
      const hx = 700, hy = 1800, hh = 1150;
      const riseDy = 90 * (1 - E.expoOut(span(tg, s16, s16 + 20)));
      const isCut = tg >= s17;

      const info = K.drawRig(g, 'hand', {
        x: hx, y: hy, h: hh,
        bodyKey: isCut ? 'rigHandBaseCut' : 'rigHandBase',
        rim: isCut ? 'cool' : 'warm',
        shadow: true,
      }, (t, tgNow) => {
        if (!isCut) {
          // s16: intact hand rising smoothly + gentle 12-fps blessing micro-flex (±1.8°, zero seam gap!)
          return {
            body: { dy: riseDy },
            fingers: { rot: 1.8 * sin12(t, 2.2) },
          };
        }
        // s17: palm holds exact s16 end pose; 3 severed fingers detach immediately on f972 & fall with gravity a=1.4 px/f^2!
        const dt = Math.max(0, t - (s17 + 1));
        const fallY = dt > 0 ? 8 + 0.5 * 1.4 * dt * dt : 0;
        const fallX = -1.6 * dt;
        const fallRot = 14 * (dt / FPS);
        const darkMix = clamp(dt / 12);
        const alpha = 1 - smooth(s17 + 16, s17 + 30, tgNow);
        return {
          body: { dy: 0 },
          fingers: {
            dx: fallX, dy: fallY, rot: fallRot,
            alpha,
            darkKey: 'rigHandFingersDark',
            darkMix,
          },
        };
      }, tg);

      if (!info) return;
      const uv2xy = ([u, v]) => [info.x + u * info.w, info.y + v * info.h];

      if (!isCut) {
        // Crisp pre-baked pinGlint stars on the papal gold ring and the 3 raised fingertips
        const fRing = Math.sin(clamp(span(tg, s16 + 14, s16 + 26)) * Math.PI);
        const fTip1 = Math.sin(clamp(span(tg, S.b('fingers'), S.b('fingers') + 12)) * Math.PI);
        const fTip2 = Math.sin(clamp(span(tg, S.b('fingers') + 8, S.b('fingers') + 20)) * Math.PI);
        const fTip3 = Math.sin(clamp(span(tg, S.b('fingers') + 14, S.b('fingers') + 26)) * Math.PI);
        K.pinGlint(g, ...uv2xy([0.935, 0.365]), 48, fRing * 0.95, true);
        K.pinGlint(g, ...uv2xy([0.675, 0.035]), 44, fTip1 * 0.90, true);
        K.pinGlint(g, ...uv2xy([0.485, 0.068]), 40, fTip2 * 0.85, true);
        K.pinGlint(g, ...uv2xy([0.055, 0.275]), 36, fTip3 * 0.80, true);
      } else {
        // §4.4 s17: Crimson cut line flashes crisply for 4 frames ONLY (f972..975) strictly across the 3 severed fingers!
        const flashF = tg - (s17 + 1);
        if (flashF >= 0 && flashF < 4.5) {
          const pts = CUT_LINE_UV.map(uv2xy);
          const fa = Math.sin(clamp(flashF / 4.5) * Math.PI);
          g.save();
          g.strokeStyle = `rgba(198,42,36,${0.98 * fa})`;
          g.lineWidth = 5.5; g.lineCap = 'round'; g.lineJoin = 'round';
          g.beginPath();
          pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py));
          g.stroke();
          g.strokeStyle = `rgba(255,244,220,${0.85 * fa})`;
          g.lineWidth = 2; g.stroke();
          g.restore();
          const sweepIdx = clamp(flashF / 4.5);
          const sx = mix(pts[0][0], pts[pts.length - 1][0], sweepIdx);
          const sy = mix(pts[0][1], pts[pts.length - 1][1], sweepIdx);
          K.pinGlint(g, sx, sy, 76, fa * 0.95, true);
        }

        // Falling rubble/dust specks accompanying the falling fingers into darkness & b17 whip
        if (A.rubble && tg >= s17 + 3) {
          const dt = (tg - (s17 + 3)) / FPS;
          for (let i = 0; i < 6; i++) {
            const rx = info.x + (0.18 + hash(i * 3.1) * 0.48) * info.w - dt * (40 + hash(i * 5.7) * 90);
            const ry = info.y + 0.32 * info.h + 0.5 * (950 + hash(i * 2.3) * 650) * dt * dt;
            const a = clamp(1 - dt * 1.15) * 0.55;
            if (a > 0.02) cut(g, A.rubble, rx, ry, 28 + hash(i * 7.3) * 34, { ay: 0.5, rot: dt * 160 * (i % 2 ? 1 : -1), alpha: a, shadow: false });
          }
        }
      }
    });

    // Shallow-DOF tallow candle far bottom-left: warm flickering glow in s16 -> dims cold on s17 sever cut!
    const cdWarm = K.fgProp('fgCandle', 7, 0.80);
    const cdCold = WA.graded('fgCandle', 'cold');
    if (cdWarm) {
      WA.plane(g, cam, 1.24, g => {
        if (coldK < 0.99) {
          cut(g, cdWarm, 95, 2060, 560, { ay: 1, flip: true, shadow: false, alpha: (1 - coldK) * 0.88 });
          K.lightWash(g, 115, 1600, 440, 'warm', 0.22 * (1 - coldK) * flicker(tg / FPS, 26, 0.08));
        }
        if (coldK > 0.01 && cdCold) {
          cut(g, cdCold, 95, 2060, 560, { ay: 1, flip: true, shadow: false, alpha: coldK * 0.45 });
        }
      });
    }
  },
});
})();

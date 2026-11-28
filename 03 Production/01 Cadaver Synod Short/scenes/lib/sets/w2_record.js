// W2 (tg 178–326):
//   - WALL (s05_portrait, s06_odometer on BG1 dark umber — plaster wall retired!)
//   - STEPHEN (s07_stephen on plate_basilica_A left crop + articulated stephen rig jabbing at 12 fps)
//   - CRYPT (s08_exhume on plate_crypt_tomb + articulated gravediggers rig + static FG weeds)
(function () {
'use strict';
const { W, H, FPS, E, DEG, TAU, clamp, mix, span, smooth, flicker, h12, sin12, noise12, pulse, hash, cut, IMG: A } = WA, K = WA.K;
const MONTHS = ['JAN 897', 'DEC 896', 'NOV 896', 'OCT 896', 'SEP 896', 'AUG 896', 'JUL 896', 'JUN 896', 'MAY 896', 'APR 896'];

// ------------------------------------------------------------------ WALL: s05_portrait (178–222) + s06_odometer (222–250) on BG1
WA.set('WALL', {
  shots: ['s05_portrait', 's06_odometer'],
  assets: {
    bg1: WA.BG.bg1,
    frame: 'cutouts/prop_portrait_frame.png',
    fgCandle: 'cutouts/fg_tallow_candle.png',
  },
  bounds: K.SURF,
  track: () => [
    // s05: gentle pull-back from 1.08 -> 1.00
    [178, 1.08,  0, 0, -1.2],
    [222, 1.00,  0, 0,  0.0, 'expoOut'],
    // s06: subtle push 1.00 -> 1.04
    [250, 1.04,  0, 0,  0.0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
    K.fgProp('fgCandle', 6, 0.80);
  },
  draw(g, tg, cam, S) {
    const s05 = S.f('s05'), s06 = S.f('s06');
    // §2.1 BG1 dark umber (constant across s04 -> s05 -> s06 — ZERO jarring bright plaster!)
    WA.BG.drawBG1(g, tg, cam, { lx: 380, ly: 480, lr: 880, la: 0.14 });

    // s05 -> s06 ONE synchronized horizontal museum-wall pan rail (constant 1240 px spacing -> ZERO collision!)
    const pan56 = E.cubicInOut(span(tg, s06 - 4, s06 + 8));
    if (pan56 < 0.995 && A.frame) {
      WA.plane(g, cam, 1.06, g => {
        const lt = Math.max(0, (tg - s05) / FPS);
        const enterK = E.expoOut(span(tg, s05, s05 + 12));
        const ang = 14 * Math.exp(-lt / 0.58) * Math.cos(Math.PI * lt / 0.42);
        const cx = 540 - pan56 * 1240;
        const ny = 240 + mix(-80, 0, enterK);
        const fh = 1000, fw = fh * (A.frame.width / A.frame.height);

        K.contactShadow(g, cx + 10, ny + fh + 16, fw * 0.85, 0.65 * (1 - pan56));

        g.save();
        g.translate(cx, ny);
        g.rotate(ang * DEG);
        g.strokeStyle = 'rgba(72,56,42,0.85)'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(-110, 74); g.lineTo(0, 0); g.lineTo(110, 74); g.stroke();
        cut(g, A.frame, 0, 42, fh, { ay: 0, shadow: false });
        g.restore();

        const ng = g.createRadialGradient(cx - 3, ny - 3, 1, cx, ny, 12);
        ng.addColorStop(0, '#c2ad8e'); ng.addColorStop(1, '#1a1410');
        g.fillStyle = ng; g.beginPath(); g.arc(cx, ny, 11, 0, TAU); g.fill();
      });
    }

    // s06: Mechanical brass odometer counter gliding in seamlessly on the EXACT same pan rail!
    if (pan56 > 0.005) {
      WA.plane(g, cam, 1.06, g => {
        const ox = 540 + (1 - pan56) * 1240;
        K.brassOdometer(g, MONTHS, ox, 860, tg, s06 + 2, s06 + 22, { w: 820, h: 310 });
      });
    }

    // Foreground warm dripping tallow candle tucked at bottom-left corner (d=1.22, glides smoothly across wall!)
    const cd = K.fgProp('fgCandle', 6, 0.80);
    if (cd) {
      WA.plane(g, cam, 1.22, g => {
        const cx = 110 - pan56 * 40;
        cut(g, cd, cx, 2070, 610, { ay: 1, flip: true, shadow: false, alpha: 0.88 });
        K.lightWash(g, cx + 20, 1560, 460, 'warm', 0.22 * flicker(tg / FPS, 12, 0.08));
      });
    }
  },
});

// ------------------------------------------------------------------ STEPHEN: s07_stephen (250–286)
WA.set('STEPHEN', {
  shots: ['s07_stephen'],
  assets: Object.assign({
    hall: 'plates/plate_lateran_clean.jpg',
    fgPillar: 'cutouts/fg_stone_pillar.png',
    fgCandelabra: 'cutouts/fg_candelabra.png',
  }, K.RIG_ASSETS.stephen),
  bounds: K.PLATE,
  track: () => [
    [250, 1.14, -70, 0, 0],
    [270, 1.04, -35, 0, 0, 'expoOut'],
    [286, 1.00, -20, 0, 0, 'linear'],
  ],
  prepare() {
    K.plateBlur('hall', 3, 0.5);
    K.rimLight('rigStephenBody', false);
    K.fgProp('fgPillar', 8, 0.60);
    K.fgProp('fgCandelabra', 7, 0.78);
  },
  draw(g, tg, cam) {
    // Basilica nave with cold-warm dramatic split lighting
    WA.plane(g, cam, 1, g => {
      K.plate(g, K.plateBlur('hall', 3, 0.5) || A.hall, K.PLATE);
      K.fill(g, '#070606', 0.12);
      // Warm key from camera-left + cool shadow wash right
      K.lightWash(g, 240, 680, 760, 'warm', 0.24 * flicker(tg / FPS, 7, 0.07));
      K.lightWash(g, 880, 560, 680, 'cool', 0.18);
    });

    WA.plane(g, cam, 0.95, g => K.fogGroundBack(g, tg, 0.60, false));

    // §4.1 & §4.4 Articulated Stephen rig {x:585, y:1960, h:1700}: pointing arm jab on f251, f270, f283 + stern head tilt
    WA.plane(g, cam, 1.06, g => {
      K.drawRig(g, 'stephen', { x: 585, y: 1960, h: 1700, rim: 'cool' }, t => ({
        body: { dy: 2 * sin12(t, 0.7) },
        head: { rot: 2.4 + 0.6 * noise12(t, 2) },
        arm:  { rot: -8 * (pulse(t, 251, 3, 8) + pulse(t, 270, 3, 8) + pulse(t, 283, 3, 6)) },
      }), tg);
    });

    // Shallow-DOF candelabra & stone column framing far left edge (completely clear of Stephen's pointing hand!)
    const cand = K.fgProp('fgCandelabra', 7, 0.78);
    if (cand) {
      WA.plane(g, cam, 1.24, g => {
        cut(g, cand, 55, 2170, 1100, { ay: 1, shadow: false, alpha: 0.88 });
        K.lightWash(g, 80, 1210, 360, 'warm', 0.22 * flicker(tg / FPS, 13, 0.08));
      });
    }
    const pil = K.fgProp('fgPillar', 8, 0.60);
    if (pil) {
      WA.plane(g, cam, 1.28, g => {
        cut(g, pil, 1285, 2240, 2680, { ay: 1, flip: true, shadow: false, alpha: 0.90 });
      });
    }
  },
});

// ------------------------------------------------------------------ CRYPT: s08_exhume (286–326)
WA.set('CRYPT', {
  shots: ['s08_exhume'],
  assets: Object.assign({
    crypt: 'flow_raw/plate_crypt_tomb.jpg',
    weeds: 'cutouts/fg_weeds_edge.png',
    rubble: 'props/fx_rubble.png',
  }, K.RIG_ASSETS.gravediggers),
  bounds: K.PLATE,
  track: () => [
    [286, 1.06, 0,   0, 0],
    [310, 1.10, 0, -14, 0, 'expoOut'],
    [326, 1.14, 0, -30, 0, 'linear'],
  ],
  prepare() {
    K.plateBlur('crypt', 3, 0.5);
    K.staticVeg('weeds', 9, 0.55);
    K.rimLight('rigDiggersBody', true);
  },
  draw(g, tg, cam) {
    WA.plane(g, cam, 1, g => {
      K.plate(g, K.plateBlur('crypt', 3, 0.5) || A.crypt, K.PLATE);
      K.lightWash(g, 540, 340, 680, 'cool', 0.22);
      K.lightWash(g, 520, 1520, 680, 'warm', 0.28 * flicker(tg / FPS, 22, 0.09));
    });

    WA.plane(g, cam, 0.95, g => K.fogGroundBack(g, tg, 0.72, false));

    // Articulated Gravediggers rig with exact wrist pivots: weighted shovel ±3.6° & crowbar ±4.2° (ZERO wrist gap!)
    WA.plane(g, cam, 1.08, g => {
      K.drawRig(g, 'gravediggers', { x: 560, y: 1990, h: 1460, rim: 'warm' }, t => ({
        body:    { dy: 4 * sin12(t, 0.8) },
        shovel:  { rot: 3.6 * sin12(t, 1.2) },
        crowbar: { rot: 4.2 * sin12(t, 1.6, Math.PI) },
      }), tg);
    });

    // Subtle falling stone dust/chips from the crypt ceiling (rubble specks, zero filter)
    if (A.rubble) {
      WA.plane(g, cam, 1.18, g => {
        const lt = (tg - 286) / FPS;
        for (let i = 0; i < 4; i++) {
          const ph = (lt * (0.45 + i * 0.14) + hash(i * 4.7)) % 1;
          const rx = 280 + i * 190 + Math.sin(lt * 2 + i) * 18;
          const ry = mix(180, 1680, ph * ph);
          cut(g, A.rubble, rx, ry, 72 + i * 14, { ay: 0.5, rot: ph * 90 * (i % 2 ? 1 : -1), alpha: 0.42 * (1 - ph), shadow: false });
        }
      });
    }

    // §2.2 Static blurred foreground weeds on bottom-left (d=1.12, h=560 — ZERO independent scroll!)
    const wd = K.staticVeg('weeds', 9, 0.55);
    if (wd) {
      WA.plane(g, cam, 1.12, g => {
        cut(g, wd, -30, 1980, 560, { ax: 0.25, ay: 1, shadow: false, alpha: 0.92 });
      });
    }
  },
});
})();

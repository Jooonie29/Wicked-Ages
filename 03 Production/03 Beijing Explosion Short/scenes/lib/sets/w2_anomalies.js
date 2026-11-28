// W2 — Act II Anomalies (f648..1121):
//   MAP_BEIJING (s09_map f648..711)    — Antique Beijing map on BG2, expanding gold blast zone (~2 km2), outlined labels
//   LION_GATE   (s10_lion f711..802)   — Massive stone lion soaring on a parabolic 12-fps arc over Xuanwumen city gate!
//   NOFIRE      (s11_nofire f802..911) — Cold BG1 unburned crater rim + pale ash motes (zero orange fire!)
//   SKY_ROBES   (s12_robes f911..1003) — 3 independently sliced unburned Ming garments whipping upward across smoky sky
//   XISHAN      (s13_xishan f1003..1121)— Misty Western Hills pines with empty Ming robes hanging and swaying gently
(function () {
'use strict';
const { W, H, FPS, E, DEG, TAU, clamp, mix, span, smooth, hash, flicker, h12, sin12, canvas, cut, IMG: A } = WA;
const K = WA.K;

// Outlined + shadowed + illuminated cream-to-gold gradient map label (PRODUCTION_WORKFLOW §5.1.4)
function drawMapLabel(g, text, x, y, size = 30, alpha = 1, col = 'cream') {
  if (alpha <= 0.01) return;
  g.save();
  g.globalAlpha *= alpha;
  g.font = `700 ${size}px "Cormorant SC", Georgia, serif`;
  try { g.letterSpacing = `${(size * 0.14).toFixed(1)}px`; } catch (e) {}
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  // 1) Deep drop shadow
  g.shadowColor = 'rgba(0,0,0,0.92)';
  g.shadowBlur = 14; g.shadowOffsetX = 0; g.shadowOffsetY = 4;
  // 2) Thick dark espresso outline (8 px round)
  g.lineWidth = 8;
  g.lineJoin = 'round';
  g.strokeStyle = '#140d09';
  g.strokeText(text, x, y);
  // 3) Illuminated cream-to-gold vertical gradient fill
  g.shadowColor = 'transparent'; g.shadowBlur = 0;
  const gr = g.createLinearGradient(x, y - size * 0.6, x, y + size * 0.5);
  if (col === 'crimson') {
    gr.addColorStop(0, '#FF9E8E'); gr.addColorStop(0.5, '#F0453A'); gr.addColorStop(1, '#B8221D');
  } else {
    gr.addColorStop(0, '#FFFDF5'); gr.addColorStop(0.55, '#F4DC9A'); gr.addColorStop(1, '#C9953B');
  }
  g.fillStyle = gr;
  g.fillText(text, x, y);
  g.restore();
}

// ------------------------------------------------------------------ 6. MAP_BEIJING: s09_map (648..711) on BG2
WA.set('MAP_BEIJING', {
  shots: ['s09_map'],
  assets: {
    bg2: WA.BG.bg2,
    map: 'surfaces/surf_map_beijing.png',
    fgInk: 'cutouts/fg_ming_brush_inkstone.png',
    fgLamp: 'cutouts/fg_ming_oil_lamp.png',
  },
  bounds: K.SURF,
  track: () => [
    [648, 1.00, 0,   8, 0.0],
    [711, 1.07, 0, -14, 0.0, 'linear'],
  ],
  prepare(IMG) {
    K.plateBlur('bg2', 3, 0.5);
    K.fgProp('fgInk', 4, 0.86);
    K.fgProp('fgLamp', 5, 0.84);

    // Pre-bake clean Beijing parchment map card (780 x 840) centered around the walled Ming city
    if (IMG.map) {
      const mw = 780, mh = 860;
      const mc = canvas(mw + 24, mh + 24), mg = mc.getContext('2d');
      mg.translate(12, 12);
      mg.save();
      mg.beginPath(); mg.roundRect(0, 0, mw, mh, 14); mg.clip();
      const iw = IMG.map.width, ih = IMG.map.height;
      // Crop tightly inside the clean parchment sheet (y 4%..95%, x 3%..97%)
      mg.drawImage(IMG.map, iw * 0.03, ih * 0.04, iw * 0.94, ih * 0.91, 0, 0, mw, mh);
      const cb = mg.createRadialGradient(mw / 2, mh / 2, mw * 0.28, mw / 2, mh / 2, mw * 0.68);
      cb.addColorStop(0, 'rgba(18,12,8,0)'); cb.addColorStop(1, 'rgba(18,12,8,0.42)');
      mg.fillStyle = cb; mg.fillRect(0, 0, mw, mh);
      mg.restore();
      mg.strokeStyle = 'rgba(221,191,115,0.56)'; mg.lineWidth = 3;
      mg.beginPath(); mg.roundRect(0, 0, mw, mh, 14); mg.stroke();
      this._card = mc; this._mw = mw; this._mh = mh;
    }
  },
  draw(g, tg, cam, S) {
    const s09 = S.f('s09'), flatF = Math.round(S.b('flattened')); // ~692
    WA.BG.drawBG2(g, tg, cam, { lx: 440, ly: 640, lr: 960, la: 0.22, dark: 0.14 });

    WA.plane(g, cam, 1.06, g => {
      if (!this._card) return;
      const mw = this._mw, mh = this._mh;
      const mx = 540, my = 1045; // Card sits y: 615..1475 — completely clear of y=455 caption band!
      K.contactShadow(g, mx, my + mh * 0.50, mw * 0.92, 0.74);

      g.save();
      g.translate(mx, my);
      g.rotate(-0.8 * DEG);
      g.drawImage(this._card, -mw / 2 - 12, -mh / 2 - 12);
      g.translate(-mw / 2, -mh / 2);

      // Verified pixel anchors on cropped Beijing parchment map:
      const wx = 0.28 * mw, wy = 0.71 * mh; // Wanggongchang (southwest quarter)
      const fx = 0.49 * mw, fy = 0.48 * mh; // Forbidden City (inner palace)
      const gx = 0.50 * mw, gy = 0.81 * mh; // Xuanwumen (southern gatehouse)

      // Expanding ~2 km2 crimson-gold blast zone around Wanggongchang
      const bk = E.cubicOut(span(tg, s09 + 4, flatF + 6));
      const rBlast = mix(14, 152, bk);
      const rg = g.createRadialGradient(wx, wy, 4, wx, wy, rBlast);
      rg.addColorStop(0, 'rgba(220,46,38,0.52)');
      rg.addColorStop(0.62, 'rgba(232,193,100,0.28)');
      rg.addColorStop(1, 'rgba(232,193,100,0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(wx, wy, rBlast, 0, TAU); g.fill();

      // Dashed outer shock perimeter ring
      g.save();
      g.strokeStyle = 'rgba(20,12,8,0.85)'; g.lineWidth = 7; g.setLineDash([14, 10]);
      g.beginPath(); g.arc(wx, wy, rBlast * 0.92, 0, TAU); g.stroke();
      g.strokeStyle = '#F6DC8C'; g.lineWidth = 3.2; g.setLineDash([14, 10]);
      g.beginPath(); g.arc(wx, wy, rBlast * 0.92, 0, TAU); g.stroke();
      g.restore();

      // Dashed measurement line to Forbidden City (3 km away)
      const dk = E.cubicInOut(span(tg, s09 + 14, s09 + 44));
      if (dk > 0.02) {
        g.save();
        g.strokeStyle = 'rgba(20,12,8,0.82)'; g.lineWidth = 6; g.setLineDash([10, 9]);
        g.beginPath(); g.moveTo(wx, wy); g.lineTo(mix(wx, fx, dk), mix(wy, fy, dk)); g.stroke();
        g.strokeStyle = '#E8C164'; g.lineWidth = 2.8;
        g.beginPath(); g.moveTo(wx, wy); g.lineTo(mix(wx, fx, dk), mix(wy, fy, dk)); g.stroke();
        g.restore();
      }

      // Landmark dots + outlined/shadowed/gradient labels (ZERO ink bleed!)
      const dot = (x, y, col) => {
        g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fillStyle = '#140d09'; g.fill();
        g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fillStyle = col; g.fill();
      };
      dot(wx, wy, '#F0453A');
      dot(fx, fy, '#F6DC8C');
      dot(gx, gy, '#F6DC8C');

      const la = smooth(s09 + 6, s09 + 18, tg);
      drawMapLabel(g, 'WANGGONGCHANG', wx + 58, wy - 36, 26, la, 'crimson');
      drawMapLabel(g, 'FORBIDDEN CITY', fx + 12, fy - 34, 28, la * smooth(s09 + 16, s09 + 28, tg));
      drawMapLabel(g, 'XUANWUMEN', gx + 48, gy + 36, 25, la * smooth(s09 + 20, s09 + 34, tg));
      g.restore();
    });

    const ik = K.fgProp('fgInk', 4, 0.86);
    const lp = K.fgProp('fgLamp', 5, 0.84);
    WA.plane(g, cam, 1.22, g => {
      if (lp) {
        cut(g, lp, 110, 2040, 490, { ay: 1, shadow: false, alpha: 0.90 });
        K.lightWash(g, 110, 1650, 400, 'warm', 0.22 * flicker(tg / FPS, 21, 0.08));
      }
      if (ik) cut(g, ik, 935, 1980, 350, { ay: 1, flip: true, shadow: false, alpha: 0.90 });
    });
  },
});

// ------------------------------------------------------------------ 7. LION_GATE: s10_lion (711..802)
WA.set('LION_GATE', {
  shots: ['s10_lion'],
  assets: {
    sky: WA.PLATES.sky,
    gate: 'cutouts/cut_city_gate_wall.png',
    lion: 'cutouts/cut_stone_lion.png',
    rubble: 'props/fx_rubble.png',
    fgEave: 'cutouts/fg_ming_roof_eave.png',
  },
  bounds: K.PLATE,
  track: () => [
    // Camera pans right tracking the massive stone lion soaring clear past Xuanwumen!
    [711, 1.04, -55,  35,  0.0],
    [802, 1.00,  55, -25, -0.5, 'cubicInOut'],
  ],
  prepare() {
    K.plateBlur('sky', 2.0, 0.5);
    K.fgProp('fgEave', 6, 0.68);
  },
  draw(g, tg, cam, S) {
    const s10 = S.f('s10'), flewF = Math.round(S.b('flew')); // ~757
    WA.PLATES.drawSky(g, tg, cam, { dark: 0.34 });

    // Lower horizon haze grounding Xuanwumen city wall
    WA.plane(g, cam, 1.02, g => {
      const gh = g.createLinearGradient(0, 1340, 0, 1980);
      gh.addColorStop(0, 'rgba(14,11,9,0)'); gh.addColorStop(0.5, 'rgba(14,11,9,0.85)'); gh.addColorStop(1, 'rgba(8,6,5,1)');
      g.fillStyle = gh; g.fillRect(-300, 1340, 1680, 680);
    });

    // Xuanwumen city fortress wall across midground
    WA.plane(g, cam, 1.05, g => {
      if (A.gate) {
        K.contactShadow(g, 540, 1525, 1180, 0.72);
        cut(g, A.gate, 540, 1545, 760, { ay: 1, shadow: false });
      }
    });

    // Massive ~1.8-ton stone guardian lion soaring on a 12-fps parabolic arc clear over the gatehouse!
    WA.plane(g, cam, 1.11, g => {
      if (!A.lion) return;
      const t12 = h12(tg); // h12() is already in frames!
      const flyP = E.cubicInOut(span(t12, s10 + 4, 794));
      const lx = mix(150, 930, flyP);
      // Parabolic apex soaring dramatically right above the Xuanwumen watchtower roof!
      const arc = 4 * flyP * (1 - flyP);
      const ly = mix(1060, 910, flyP) - arc * 470;
      const lrot = mix(-24, 48, flyP);
      const lh = mix(480, 420, flyP);

      // Trailing stone dust puffs along the flight path
      for (let i = 1; i <= 5; i++) {
        const tp = clamp(flyP - i * 0.055, 0, 1);
        if (tp <= 0.01) continue;
        const tx = mix(155, 925, tp);
        const ta = 4 * tp * (1 - tp);
        const ty = mix(1080, 880, tp) - ta * 430;
        K.dustPuff(g, tx, ty + 30, 88 + i * 16, 0.34 * (1 - i / 6));
      }
      K.lightWash(g, lx, ly, 420, 'warm', 0.22);
      cut(g, A.lion, lx, ly, lh, { ay: 0.5, rot: lrot, shadow: false });
      if (A.rubble && flyP > 0.15) {
        cut(g, A.rubble, lx - 140, ly + 85, 180, { ay: 0.5, rot: lrot * 1.4, shadow: false, alpha: 0.78 });
      }
    });

    const eave = K.fgProp('fgEave', 6, 0.68);
    if (eave) {
      WA.plane(g, cam, 1.24, g => {
        cut(g, eave, -90, -45, 430, { ax: 0, ay: 0, shadow: false, alpha: 0.84 });
      });
    }
  },
});

// ------------------------------------------------------------------ 8. NOFIRE: s11_nofire (802..911) on BG1 Cold
WA.set('NOFIRE', {
  shots: ['s11_nofire'],
  assets: {
    bg1: WA.BG.bg1,
    crater: 'props/prop_charred_crater_earth.png',
    fgLamp: 'cutouts/fg_ming_oil_lamp.png',
  },
  bounds: K.SURF,
  track: () => [
    [802, 1.00, 0,   8, 0.0],
    [911, 1.09, 0, -14, 0.0, 'linear'],
  ],
  prepare() {
    K.plateBlur('bg1', 2, 0.5);
    WA.graded('bg1', 'cold');
    K.fgProp('fgLamp', 5, 0.65);
  },
  draw(g, tg, cam) {
    WA.BG.drawBG1(g, tg, cam, { cold: true, lx: 540, ly: 860, lr: 880, la: 0.16, dark: 0.40 });

    // Unburned shattered earth, grey roof tiles & pale timber beams — strictly ZERO orange flames!
    WA.plane(g, cam, 1.07, g => {
      if (A.crater) {
        const breathe = 3 * Math.sin((tg / FPS) * 0.9);
        K.lightWash(g, 540, 880, 660, 'cool', 0.24);
        K.contactShadow(g, 540, 1210, 740, 0.76);
        cut(g, A.crater, 540, 915 + breathe, 640, { ay: 0.5, shadow: false });
      }
      // Drifting pale unburned ash motes
      for (let i = 0; i < 14; i++) {
        const sd = i * 23.1 + 7;
        const ax = 150 + hash(sd) * 780 + Math.sin(tg * 0.04 + i) * 24;
        const ay = 1150 - (((tg - 802) * (1.8 + hash(sd + 1) * 2.5) + hash(sd + 2) * 600) % 720);
        K.dustPuff(g, ax, ay, 24 + hash(sd + 3) * 32, 0.22);
      }
    });

    const lp = K.fgProp('fgLamp', 5, 0.65);
    if (lp) {
      WA.plane(g, cam, 1.22, g => {
        cut(g, lp, 965, 2060, 510, { ay: 1, shadow: false, alpha: 0.84 });
      });
    }
  },
});

// ------------------------------------------------------------------ 9. SKY_ROBES: s12_robes (911..1003)
WA.set('SKY_ROBES', {
  shots: ['s12_robes'],
  assets: {
    sky: WA.PLATES.sky,
    robeIndigo: 'props/prop_robe_indigo.png',
    robeTunic: 'props/prop_robe_tunic.png',
    robeCap: 'props/prop_robe_cap.png',
  },
  bounds: K.PLATE,
  track: () => [
    // Upward tilt tracking shockwave-stripped Ming robes whipping into the darkened sky!
    [911,  1.00,  18,  70,  0.0],
    [1003, 1.08, -22, -65, -0.6, 'cubicInOut'],
  ],
  prepare() {
    K.plateBlur('sky', 2.0, 0.5);
    WA.graded('sky', 'cold');
  },
  draw(g, tg, cam, S) {
    const s12 = S.f('s12');
    const p = span(tg, s12, 1003);
    const t12 = h12(tg);

    WA.PLATES.drawSky(g, tg, cam, { cold: true, coldA: 0.42, dark: 0.34 });

    // 3 independently sliced unburned Ming garments whipping upward on turbulent wind arcs
    WA.plane(g, cam, 1.07, g => {
      K.lightWash(g, 540, 780, 780, 'warm', 0.14);
      if (A.robeTunic) {
        const tx = mix(760, 690, p) + 28 * Math.sin(t12 * 2.2);
        const ty = mix(1240, 760, E.cubicOut(p));
        const tr = mix(-14, 18, p) + 4 * sin12(t12, 2.4);
        cut(g, A.robeTunic, tx, ty, 520, { ay: 0.5, rot: tr, shadow: false, alpha: 0.94 });
      }
      if (A.robeCap) {
        const cx = mix(250, 440, p) + 18 * Math.cos(t12 * 2.8);
        const cy = mix(1180, 560, E.cubicOut(p));
        const cr = mix(22, -48, p);
        cut(g, A.robeCap, cx, cy, 240, { ay: 0.5, rot: cr, shadow: false, alpha: 0.95 });
      }
    });

    WA.plane(g, cam, 1.13, g => {
      if (A.robeIndigo) {
        const ix = mix(360, 495, p) + 24 * Math.sin(t12 * 1.9 + 1.0);
        const iy = mix(1320, 790, E.cubicOut(p));
        const ir = mix(12, -16, p) + 3.5 * sin12(t12, 2.1);
        cut(g, A.robeIndigo, ix, iy, 680, { ay: 0.5, rot: ir, shadow: false });
      }
    });
  },
});

// ------------------------------------------------------------------ 10. XISHAN: s13_xishan (1003..1121)
WA.set('XISHAN', {
  shots: ['s13_xishan'],
  assets: {
    xishan: WA.PLATES.xishan,
    pine: 'cutouts/fg_pine_branch.png',
    robeIndigo: 'props/prop_robe_indigo.png',
    robeTunic: 'props/prop_robe_tunic.png',
    robeCap: 'props/prop_robe_cap.png',
  },
  bounds: K.PLATE,
  track: () => [
    [1003, 1.02, -26,  10, 0.0],
    [1121, 1.12,  18, -18, 0.0, 'linear'],
  ],
  prepare() {
    K.plateBlur('xishan', 2.0, 0.5);
    K.fgProp('pine', 3, 0.82);
  },
  draw(g, tg, cam) {
    const tSec = tg / FPS;
    WA.PLATES.drawXishan(g, tg, cam, { cold: 0.16, dark: 0.12 });

    // Distant pale tunic caught on a lower mountain pine in the misty midground
    WA.plane(g, cam, 1.05, g => {
      if (A.robeTunic) {
        const sw = 3.2 * Math.sin(tSec * 1.3 + 0.6);
        cut(g, A.robeTunic, 290, 910, 340, { ax: 0.5, ay: 0.12, rot: sw + 10, shadow: false, alpha: 0.86 });
      }
      if (A.robeCap) {
        const sw2 = 2.4 * Math.sin(tSec * 1.6 + 1.8);
        cut(g, A.robeCap, 745, 815, 130, { ax: 0.5, ay: 0.2, rot: sw2 - 14, shadow: false, alpha: 0.88 });
      }
    });

    // Hero foreground pine bough extending from the right with the empty dark indigo robe hanging like a ghost!
    const pine = K.fgProp('pine', 3, 0.82);
    WA.plane(g, cam, 1.16, g => {
      if (A.robeIndigo) {
        const sway = 4.2 * Math.sin(tSec * 1.25);
        // Anchored directly beneath the sturdy mid-bough limb
        cut(g, A.robeIndigo, 565, 675, 590, { ax: 0.48, ay: 0.08, rot: sway - 6, shadow: false, alpha: 0.96 });
      }
      if (pine) {
        const boughSw = 0.7 * Math.sin(tSec * 1.1);
        cut(g, pine, 1140, 290, 1080, { ax: 1, ay: 0.18, rot: boughSw, shadow: false, alpha: 0.94 });
      }
    });
  },
});
})();

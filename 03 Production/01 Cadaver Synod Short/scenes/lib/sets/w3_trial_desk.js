// W3 (tg 326–898):
//   - HALL2_EN (s09_enthroned on plate_basilica_A + articulated formosus rig + feathered portal b09)
//   - HALL2_TR (s10_trial + s11_deacon on plate_trial_hero + articulated formosus & deacon rigs)
//   - DESK1 (s12_charges, s13_porto, s14_law, s15_guilty on BG2 dark church oak wood — light oak retired!)
(function () {
'use strict';
const { W, H, FPS, C, E, DEG, TAU, clamp, mix, span, smooth, hash, noise, flicker, h12, sin12, noise12, pulse, cut, IMG: A, canvas } = WA, K = WA.K;

// ------------------------------------------------------------------ HALL2_EN: s09_enthroned (326–443)
WA.set('HALL2_EN', {
  shots: ['s09_enthroned'],
  assets: Object.assign({
    hall: 'plates/plate_lateran_clean.jpg',
    fgPillar: 'cutouts/fg_stone_pillar.png',
    fgCenser: 'cutouts/fg_incense_censer.png',
    fgCandelabra: 'cutouts/fg_candelabra.png',
  }, K.RIG_ASSETS.formosus),
  bounds: K.PLATE,
  anchor: { portal: [540, 760] },
  track: () => [
    [326, 1.00, 0,  40, 0],
    [443, 1.22, 0, -40, 0.4, 'linear'],
  ],
  prepare() {
    K.plateBlur('hall', 3, 0.5);
    K.rimLight('rigFormosusBody', true);
    K.fgProp('fgPillar', 8, 0.62);
    K.fgProp('fgCenser', 4, 0.84);
    K.fgProp('fgCandelabra', 7, 0.78);
  },
  draw(g, tg, cam) {
    // Nave centre crop with warm overhead spotlight (wide radial lightWash, zero clip!)
    WA.HALL.base(g, tg, cam, { dark: 0.04, torch: 0.18 });
    WA.plane(g, cam, 1.02, g => {
      K.lightWash(g, 540, 480, 780, 'warm', 0.22 * flicker(tg / FPS, 13, 0.06));
    });
    // Back ground fog behind Formosus throne
    WA.plane(g, cam, 0.95, g => K.fogGroundBack(g, tg, 0.72, true));

    // Centered majestic enthroned Formosus rig grounded on the clean flat mosaic floor!
    WA.plane(g, cam, 1.08, g => {
      K.drawRig(g, 'formosus', { x: 545, y: 2040, h: 1540, rim: 'warm' }, WA.formosusPose, tg);
    });

    // Swinging tarnished-gold Byzantine censer upper-right (clear of top-left tag!), candelabra bottom-left, stone pillars outer edges
    const cen = K.fgProp('fgCenser', 4, 0.84);
    if (cen) {
      WA.plane(g, cam, 1.24, g => {
        const swing = 4.6 * Math.sin(tg / FPS * 1.55 + 1.1);
        cut(g, cen, 955, -55, 860, { ay: 0, rot: swing, shadow: false, alpha: 0.90 });
      });
    }
    const cand = K.fgProp('fgCandelabra', 7, 0.78);
    if (cand) {
      WA.plane(g, cam, 1.24, g => {
        cut(g, cand, 65, 2170, 1080, { ay: 1, shadow: false, alpha: 0.88 });
        K.lightWash(g, 85, 1220, 360, 'warm', 0.20 * flicker(tg / FPS, 14, 0.08));
      });
    }
    const pil = K.fgProp('fgPillar', 8, 0.62);
    if (pil) {
      WA.plane(g, cam, 1.28, g => {
        cut(g, pil, -225, 2240, 2680, { ay: 1, shadow: false, alpha: 0.90 });
        cut(g, pil, 1305, 2240, 2680, { ay: 1, flip: true, shadow: false, alpha: 0.90 });
      });
    }
  },
});

// ------------------------------------------------------------------ HALL2_TR: s10_trial (443–496) + s11_deacon (496–554)
// Dedicated user-generated empty torchlit Romanesque trial chamber (plate_trial_chamber_clean.jpg)
WA.set('HALL2_TR', {
  shots: ['s10_trial', 's11_deacon'],
  assets: Object.assign({
    trial: 'plates/plate_trial_chamber_clean.jpg',
    clerics: 'cutouts/cut_clerics_row.png',
    formosusBg: 'cutouts/cut_formosus_enthroned.png',
    fgPillar: 'cutouts/fg_stone_pillar.png',
    fgCandelabra: 'cutouts/fg_candelabra.png',
  }, K.RIG_ASSETS.deacon),
  bounds: K.PLATE,
  track: () => [
    // s10: wide trial dock
    [443, 1.04, -50,  0, 0],
    [496, 1.14, -95,  0, 0.3, 'linear'],
    // b10 internal push to deacon
    [506, 1.10,  35,   0, 0, 'easeInOut'],
    [554, 1.18,  15, -24, 0, 'linear'],
  ],
  prepare() {
    K.plateBlur('trial', 3, 0.5);
    K.fgProp('formosusBg', 10, 0.42);
    K.rimLight('rigDeaconBody', true);
    K.fgProp('fgPillar', 8, 0.60);
    K.fgProp('fgCandelabra', 7, 0.78);
  },
  draw(g, tg, cam, S) {
    const s11 = S.f('s11');
    // Dim torch glow slightly in last 8 f of s11 before b11 rot-whip into BG2
    const preOut = smooth(546, 554, tg);
    WA.plane(g, cam, 1, g => {
      K.plate(g, K.plateBlur('trial', 3, 0.5) || A.trial, K.PLATE);
      K.fill(g, '#080605', 0.06 + preOut * 0.18);
      // Flickering amber torch pools locked straight onto the left & right iron wall torches
      const [lx, ly] = K.pp(0.16, 0.42);
      const [rx, ry] = K.pp(0.84, 0.42);
      K.lightWash(g, lx, ly, 680, 'warm', (0.28 * (1 - preOut * 0.5)) * flicker(tg / FPS, 14, 0.08));
      K.lightWash(g, rx, ry, 680, 'warm', (0.28 * (1 - preOut * 0.5)) * flicker(tg / FPS, 15, 0.08));
    });

    WA.plane(g, cam, 0.95, g => K.fogGroundBack(g, tg, 0.65, true));

    // s10 -> s11 ONE synchronized courtroom horizontal pan rail (ZERO ghost alpha double-exposure!)
    const pan1011 = E.cubicInOut(span(tg, s11 - 4, s11 + 8));
    if (pan1011 < 0.995) {
      const shiftL = -pan1011 * 1240;
      // Blurred & darkened Formosus looming ominously in the background behind the foreground priests (shallow-DOF rack focus!)
      const fBg = K.fgProp('formosusBg', 10, 0.42);
      if (fBg) {
        WA.plane(g, cam, 1.02, g => {
          const breathe = 2 * sin12(h12(tg), 0.4);
          cut(g, fBg, 760 + shiftL, 1840 + breathe, 1540, { ay: 1, shadow: false, alpha: 0.94 * (1 - pan1011) });
        });
      }
      // Big razor-sharp priests in foreground (h=1360 grounded at y=2030 -> faces & miters sit completely clear ABOVE captions!)
      WA.plane(g, cam, 1.12, g => {
        const bob = 2.5 * sin12(h12(tg), 0.5);
        K.contactShadow(g, 385 + shiftL, 2010, 920, 0.64 * (1 - pan1011));
        if (A.clerics) cut(g, A.clerics, 385 + shiftL, 2030 + bob, 1360, { shadow: false });
      });
    }

    // s11 (492–554): Articulated Deacon rig gliding in cleanly from right on the EXACT same courtroom pan rail!
    if (pan1011 > 0.005) {
      WA.plane(g, cam, 1.08, g => {
        const dxDeacon = 560 + (1 - pan1011) * 1240;
        K.lightWash(g, 280, 780, 760, 'warm', 0.26 * pan1011 * (1 - preOut * 0.4) * flicker(tg / FPS, 17, 0.07));
        K.drawRig(g, 'deacon', { x: dxDeacon, y: 1980, h: 1760, rim: 'warm' }, t => ({
          body:  { dy: 3 * sin12(t, 0.6) },
          head:  { rot: 4 * sin12(t, 0.9) + 4 * (pulse(t, 496, 3, 9) + pulse(t, 527, 3, 9)), dx: 3 * sin12(t, 0.45) },
          hands: { rot: 2.5 * noise12(t, 7) + 5 * pulse(t, 540, 6, 18) },
        }), tg);
      });
    }

    // Shallow-DOF courtroom foreground framing (candelabra slides across on pan1011, stone pillars far edges)
    const cand = K.fgProp('fgCandelabra', 7, 0.78);
    if (cand && pan1011 > 0.005) {
      WA.plane(g, cam, 1.24, g => {
        const cx = 1005 + (1 - pan1011) * 1240;
        cut(g, cand, cx, 2170, 1100, { ay: 1, flip: true, shadow: false, alpha: pan1011 * 0.88 });
        K.lightWash(g, cx - 20, 1210, 360, 'warm', 0.20 * pan1011 * (1 - preOut * 0.5) * flicker(tg / FPS, 18, 0.08));
      });
    }
    const pil = K.fgProp('fgPillar', 8, 0.60);
    if (pil) {
      WA.plane(g, cam, 1.28, g => {
        cut(g, pil, -230, 2240, 2680, { ay: 1, shadow: false, alpha: 0.90 });
        cut(g, pil, 1310, 2240, 2680, { ay: 1, flip: true, shadow: false, alpha: 0.90 });
      });
    }
  },
});

// ------------------------------------------------------------------ Helpers for s13 map route & s15 crumple/burn
function catmullRom(pts, steps = 40) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([x, y]);
    }
  }
  out.push(pts[pts.length - 1]);
  const lens = [0];
  for (let i = 1; i < out.length; i++) lens.push(lens[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { pts: out, lens, total: lens[lens.length - 1] };
}
// Porto (mouth of Tiber, lower-left) -> Rome (walled city, upper-right) on surf_map_rome_porto.jpg
const MAP_ROUTE_UV = [
  [0.205, 0.640], [0.295, 0.585], [0.365, 0.530], [0.435, 0.450],
  [0.520, 0.390], [0.620, 0.320], [0.720, 0.255],
];

const hash2 = (x, y) => hash(x * 57.13 + y * 131.71);
function vnoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return mix(mix(hash2(ix, iy), hash2(ix + 1, iy), ux), mix(hash2(ix, iy + 1), hash2(ix + 1, iy + 1), ux), uy);
}
const fbm = (x, y, o = 4) => { let v = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { v += a * vnoise(x * f, y * f); f *= 2.03; a *= 0.5; } return v / (1 - 0.5 ** o); };

// ------------------------------------------------------------------ DESK1: s12–s15 on BG2 Dark Church Wood!
WA.set('DESK1', {
  shots: ['s12_charges', 's13_porto', 's14_law', 's15_guilty'],
  assets: {
    bg2: WA.BG.bg2,
    ms: 'cutouts/prop_charge_manuscript.png',
    map: 'surfaces/surf_map_rome_porto.jpg',
    loose: 'props/prop_loose_parchment.png',
    seal: 'props/prop_wax_seal.png',
    fgCandle: 'cutouts/fg_tallow_candle.png',
    fgQuill: 'cutouts/fg_quill_inkwell.png',
  },
  bounds: K.SURF,
  track: () => [
    // s12: settle 1.10 -> 1.00
    [554, 1.10, 0,   0, -0.5],
    [621, 1.00, 0,   0,  0.0, 'expoOut'],
    // s13: gentle push 1.00 -> 1.06
    [711, 1.06, 0, -20,  0.0, 'linear'],
    // s14: slow push 1.04 -> 1.08
    [714, 1.04, 0,   0,  0.0, 'easeInOut'],
    [786, 1.08, 0,   0,  0.0, 'linear'],
    // s15: steady 1.00 -> 1.05
    [789, 1.00, 0,   0,  0.0, 'easeInOut'],
    [898, 1.05, 0,   0,  0.0, 'linear'],
  ],
  prepare(IMG) {
    K.plateBlur('bg2', 3, 0.5);
    K.fgProp('fgCandle', 5, 0.84);
    K.fgProp('fgQuill', 4, 0.86);

    // Pre-bake s13 engraved map CARD (880x700) with crisp rounded parchment border + fold creases + rhumb grid (ONCE at ready!)
    if (IMG.map) {
      const mw = 880, mh = 700, mc = canvas(mw + 24, mh + 24), mg = mc.getContext('2d');
      mg.translate(12, 12);
      mg.save();
      mg.beginPath(); mg.roundRect(0, 0, mw, mh, 14); mg.clip();
      // Crop the central Lazio band (v 0.14..0.72) cleanly onto the 880x700 landscape card
      const iw = IMG.map.width, ih = IMG.map.height;
      mg.drawImage(IMG.map, 0, ih * 0.12, iw, ih * 0.56, 0, 0, mw, mh);
      // Subtle engraved rhumb lines + fold creases
      mg.strokeStyle = 'rgba(26,18,12,0.18)'; mg.lineWidth = 1.2;
      for (let x = 140; x < mw; x += 170) { mg.beginPath(); mg.moveTo(x, 0); mg.lineTo(x, mh); mg.stroke(); }
      for (let y = 140; y < mh; y += 170) { mg.beginPath(); mg.moveTo(0, y); mg.lineTo(mw, y); mg.stroke(); }
      [[mw / 3, 0, mw / 3, mh], [mw * 2 / 3, 0, mw * 2 / 3, mh], [0, mh / 2, mw, mh / 2]].forEach(([x0, y0, x1, y1]) => {
        mg.strokeStyle = 'rgba(16,11,7,0.22)'; mg.lineWidth = 3; mg.beginPath(); mg.moveTo(x0, y0); mg.lineTo(x1, y1); mg.stroke();
        mg.strokeStyle = 'rgba(248,236,210,0.18)'; mg.lineWidth = 1.2; mg.beginPath(); mg.moveTo(x0 + 2, y0 + 2); mg.lineTo(x1 + 2, y1 + 2); mg.stroke();
      });
      // Aged edge vignette on the map card
      const cb = mg.createRadialGradient(mw / 2, mh / 2, mw * 0.28, mw / 2, mh / 2, mw * 0.62);
      cb.addColorStop(0, 'rgba(18,12,8,0)'); cb.addColorStop(1, 'rgba(18,12,8,0.42)');
      mg.fillStyle = cb; mg.fillRect(0, 0, mw, mh);
      mg.restore();
      mg.strokeStyle = 'rgba(221,191,115,0.48)'; mg.lineWidth = 3;
      mg.beginPath(); mg.roundRect(0, 0, mw, mh, 14); mg.stroke();
      this._mapCard = mc; this._mw = mw; this._mh = mh;
      this._route = catmullRom(MAP_ROUTE_UV.map(([u, v]) => [u * mw, v * mh]), 36);
    }

    // Pre-bake clean aged single-sheet decree (cropped above bottom seal + dimmed 65% once at ready so captions pop crisply!)
    if (IMG.ms) {
      const im = IMG.ms, cw = im.width, ch = Math.round(im.height * 0.795);
      const dc = canvas(cw, ch), dg = dc.getContext('2d');
      dg.filter = 'brightness(0.66) saturate(0.85)';
      dg.drawImage(im, 0, 0, cw, ch, 0, 0, cw, ch);
      dg.filter = 'none';
      this._cleanDecree = dc;
    }

    // Pre-bake s15 burn buffer from the clean single-sheet decree (zero runtime filter!)
    const srcIm = this._cleanDecree || IMG.ms || IMG.loose;
    if (srcIm) {
      const w = Math.min(420, Math.round(srcIm.width * 0.4)), h = Math.round(srcIm.height * (w / srcIm.width));
      const c = canvas(w, h), g = c.getContext('2d'); g.drawImage(srcIm, 0, 0, w, h);
      this._base = g.getImageData(0, 0, w, h); this._w = w; this._h = h;
      this._burn = canvas(w, h); this._bg = this._burn.getContext('2d'); this._out = this._bg.createImageData(w, h);
      const Fd = new Float32Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) Fd[y * w + x] = 0.62 * (y / h) + 0.38 * fbm(x / 42, y / 42, 4) + 0.06 * Math.abs(x / w - 0.5);
      this._field = Fd; this._lastL = -1;
    }
  },
  _burnTo(L) {
    if (!this._base || Math.abs(L - this._lastL) < 1e-3) return;
    this._lastL = L;
    const b = this._base.data, o = this._out.data, Fd = this._field, n = this._w * this._h;
    for (let i = 0; i < n; i++) {
      const f = 1 - Fd[i], j = i * 4, d = f - (1 - L);
      if (d > 0.02) { o[j + 3] = 0; continue; }
      let r = b[j], gg = b[j + 1], bb = b[j + 2], a = b[j + 3];
      if (d > -0.035) { const e = (d + 0.035) / 0.055; r = mix(r, 255, e * 0.92); gg = mix(gg, 118, e); bb = mix(bb, 22, e); if (d > 0) { r = 36; gg = 20; bb = 10; } }
      else if (d > -0.09) { const e = 1 - (-d - 0.035) / 0.055; r *= 1 - 0.68 * e; gg *= 1 - 0.72 * e; bb *= 1 - 0.76 * e; }
      o[j] = r; o[j + 1] = gg; o[j + 2] = bb; o[j + 3] = a;
    }
    this._bg.putImageData(this._out, 0, 0);
  },
  draw(g, tg, cam, S) {
    const s12 = S.f('s12'), s13 = S.f('s13'), s14 = S.f('s14'), s15 = S.f('s15');
    // §2.1 BG2 dark church oak wood throughout s12–s15!
    WA.BG.drawBG2(g, tg, cam, { lx: 380, ly: 520, lr: 940, la: 0.20, dark: 0.14 });

    // ---------- Synchronized continuous BG2 oak-desk camera rails (ZERO prop overlap/collision!) ----------
    const pan12 = E.cubicInOut(span(tg, s13 - 4, s13 + 8)); // s12 -> s13 vertical pan down desk
    const pan13 = E.cubicInOut(span(tg, s14 - 4, s14 + 8)); // s13 -> s14 horizontal pan across desk

    // s12_charges: manuscript glides smoothly UP off top edge on pan12
    if (pan12 < 0.995) {
      WA.plane(g, cam, 1.06, g => {
        if (!A.ms) return;
        const wob = Math.sin(Math.floor(tg / 15) * 2.1) * 0.4;
        const my = 1140 - pan12 * 1680;
        const mh = 960;
        K.contactShadow(g, 540, my + mh * 0.48, 660, 0.65 * (1 - pan12));
        cut(g, A.ms, 540, my, mh, { ay: 0.5, rot: -2.0 + wob, shadow: false, alpha: 0.88 });
      });
    }

    // s13_porto: Map CARD rises from below on pan12 to dead-center of frame (my=975) and exits right on pan13!
    if (pan12 > 0.005 && pan13 < 0.995) {
      WA.plane(g, cam, 1.06, g => {
        if (!this._mapCard) return;
        const mw = this._mw, mh = this._mh;
        const mx = 540 + pan13 * 1280;
        const my = 975 + (1 - pan12) * 1680;
        K.contactShadow(g, mx, my + mh * 0.50, mw * 0.92, 0.70 * pan12 * (1 - pan13));
        g.save();
        g.translate(mx, my);
        g.rotate(-1.2 * DEG);
        g.drawImage(this._mapCard, -mw / 2 - 12, -mh / 2 - 12);
        g.translate(-mw / 2, -mh / 2);

        // Animated Tiber route Porto -> Rome (f626..692)
        const rk = E.cubicInOut(span(tg, s13 + 5, s13 + 70));
        const R = this._route;
        if (rk > 0 && R) {
          const targetLen = R.total * rk;
          let endIdx = 1;
          while (endIdx < R.pts.length - 1 && R.lens[endIdx] < targetLen) endIdx++;
          g.save();
          g.strokeStyle = 'rgba(176,138,62,0.34)'; g.lineWidth = 24; g.lineCap = 'round'; g.lineJoin = 'round';
          g.beginPath(); for (let i = 0; i <= endIdx; i++) i ? g.lineTo(...R.pts[i]) : g.moveTo(...R.pts[i]); g.stroke();
          g.strokeStyle = '#8e211d'; g.lineWidth = 6.5;
          g.beginPath(); for (let i = 0; i <= endIdx; i++) i ? g.lineTo(...R.pts[i]) : g.moveTo(...R.pts[i]); g.stroke();
          g.strokeStyle = 'rgba(26,12,10,0.82)'; g.lineWidth = 2; g.stroke();
          g.restore();
        }

        // §4.1 Two pins: Rome (gold) and Porto (crimson) with high-contrast outlined gradient labels + deep drop shadow!
        const drawPin = (uv, label, col, atF, ox, oy, isCrimson) => {
          if (tg < atF) return;
          const pk = E.outBack(span(tg, atF, atF + 6));
          const px = uv[0] * mw, py = uv[1] * mh;
          g.save();
          // Pin marker with crisp shadow
          g.shadowColor = 'rgba(10,6,4,0.78)'; g.shadowBlur = 10; g.shadowOffsetY = 3;
          g.fillStyle = col; g.strokeStyle = '#1b110d'; g.lineWidth = 3;
          g.beginPath(); g.arc(px, py - (1 - pk) * 36, 15 * clamp(pk, 0.2, 1.15), 0, TAU); g.fill(); g.stroke();
          // Label with deep drop shadow + crisp dark outline + subtle illuminated parchment-gold gradient fill
          const lx = px + ox, ly = py + oy;
          g.font = WA.F.sc(46); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
          g.lineJoin = 'round'; g.miterLimit = 2;
          g.shadowColor = 'rgba(8,5,3,0.95)'; g.shadowBlur = 14; g.shadowOffsetX = 0; g.shadowOffsetY = 4;
          g.strokeStyle = 'rgba(16,10,7,0.96)'; g.lineWidth = 8;
          g.strokeText(label, lx, ly);
          g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
          const tgr = g.createLinearGradient(0, ly - 38, 0, ly + 4);
          if (isCrimson) {
            tgr.addColorStop(0, '#FFF8EE'); tgr.addColorStop(0.55, '#F8D4B8'); tgr.addColorStop(1, '#E69A86');
          } else {
            tgr.addColorStop(0, '#FFFDF2'); tgr.addColorStop(0.55, '#F5DC93'); tgr.addColorStop(1, '#D1A045');
          }
          g.fillStyle = tgr;
          g.fillText(label, lx, ly);
          g.restore();
          const gk = Math.sin(clamp(span(tg, atF, atF + 14)) * Math.PI);
          if (gk > 0.02) K.pinGlint(g, px, py, 56, gk * 0.92, true);
        };
        drawPin(MAP_ROUTE_UV[MAP_ROUTE_UV.length - 1], 'ROMA', '#DDBF73', Math.round(S.b('rome')) - 4, -8, -42, false);
        drawPin(MAP_ROUTE_UV[0], 'PORTO', '#B82E28', Math.round(S.b('porto')) - 4, 52, 56, true);
        g.restore();
      });
    }

    // s14_law -> s15_guilty: SAME physical parchment enters smoothly from left on pan13, locks centered, then catches fire on s15!
    if (pan13 > 0.005 && tg < s15 + 3) {
      const a14 = 1 - smooth(s15 - 2, s15 + 2, tg);
      if (a14 > 0.01) {
        WA.plane(g, cam, 1.08, g => {
          const lx = 540 - (1 - pan13) * 1280;
          const rot14 = mix(-1.5, -1.5, 1); // matches s15 exact angle (-1.5°) for zero jump into fire!
          K.contactShadow(g, lx, 1500, 680, 0.65 * a14 * pan13);
          const doc = this._cleanDecree || A.loose;
          if (doc) cut(g, doc, lx, 1060, 1040, { ay: 0.5, rot: rot14, shadow: false, alpha: 0.86 * a14 });
          if (A.seal) cut(g, A.seal, lx + 280, 1340, 260, { ay: 0.5, rot: -6, shadow: false, alpha: a14 });
        });
      }
    }

    // ---------- s15_guilty (786–898): decree parchment + burning/crumple + rising warm embers (zero ctx.filter!)
    if (tg >= s15 - 3) {
      const lt = Math.max(0, (tg - s15) / FPS);
      const inA = smooth(s15 - 3, s15 + 4, tg);
      const L = 0.85 * E.inQuad(span(h12(tg), s15 + 36, s15 + 108));
      const shrink = 1 - 0.14 * E.inQuad(span(h12(tg), s15 + 26, s15 + 100));

      WA.plane(g, cam, 1.04, g => {
        K.lightWash(g, 540, 1040, 740, 'warm', (0.14 + 0.24 * span(lt, 1.1, 2.2)) * flicker(lt, 20, 0.10));
      });
      WA.plane(g, cam, 1.08, g => {
        if (!this._base) return;
        this._burnTo(L);
        const dh = 1040 * shrink, dw = dh * (this._w / this._h);
        K.contactShadow(g, 540, 1060 + dh * 0.45, dw * 0.85, 0.62 * inA * (1 - L * 0.6));
        g.save(); g.globalAlpha = inA * 0.86;
        g.translate(540, 1060); g.rotate(-1.5 * DEG);
        g.drawImage(this._burn, -dw / 2, -dh / 2, dw, dh);
        g.restore();
      });
      // Rising embers on burn (pre-baked radial dots via pinGlint/fill — ultra fast!)
      if (L > 0.02) {
        WA.plane(g, cam, 1.35, g => {
          g.save(); g.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 36; i++) {
            const ph = (lt * (0.65 + hash(i) * 0.85) + hash(i * 3.3)) % 1;
            const ex = 540 + (hash(i * 7.1) - 0.5) * 620 + Math.sin(lt * 3.2 + i) * 24;
            const ey = 1480 - L * 620 - ph * 640;
            const a = (1 - ph) * span(lt, 1.2, 1.65) * 0.85;
            if (a > 0.03) K.pinGlint(g, ex, ey, 14 + hash(i * 5.5) * 14, a, true);
          }
          g.restore();
        });
      }
    }

    // Physical foreground desk corners (dripping tallow candle bottom-left + quill/inkwell/scroll bottom-right — zero overlap with captions or map!)
    const cd = K.fgProp('fgCandle', 5, 0.84);
    const ql = K.fgProp('fgQuill', 4, 0.86);
    if (cd || ql) {
      WA.plane(g, cam, 1.22, g => {
        if (cd) {
          cut(g, cd, 98, 2045, 510, { ay: 1, flip: true, shadow: false, alpha: 0.90 });
          K.lightWash(g, 115, 1615, 420, 'warm', 0.22 * flicker(tg / FPS, 25, 0.08));
        }
        if (ql) {
          cut(g, ql, 915, 1925, 445, { ay: 1, shadow: false, alpha: 0.90 });
        }
      });
    }
  },
});
})();

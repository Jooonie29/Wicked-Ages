// The 26 shots of the Cadaver Synod Short. Each WA.shot(name, def) is shown by scenes/<name>.html.
// def.assets: images to load (paths under assets/). def.cam(lt, S): camera. def.world(g, lt, S, cam, A): the picture,
// drawn through WA.plane() so parallax and exits apply. def.over(...): labels and tags (screen space). def.fx(...): flashes
// over the captions. def.caps: caption placement ({y: [from, to] as fractions of height, hide: [chunk texts]}).
// Local beat times come from S.b('<beat>') (timeline.js), so a VO rebuild re-times everything.
(function () {
'use strict';
const { C, E, W, H, FPS, DEG, TAU, mix, span, clamp, plate, cut, cone, plane, camera, label, tag, stamp, big, tilt, motes,
  bokeh, darken, blurred, graded, held, flicker, noise, hash, withExit, odometer, crest, shot, textShadow, noShadow, F } = WA;
const A = WA.IMG, F1 = 1 / FPS;
const P = n => `flow_raw/plate_${n}.jpg`, CU = n => `cutouts/${n}.png`;

// ---- shared helpers ----
const SIL = {};
function sil(key, px = 34, bright = 0.12, down = 0.25) {   // heavily blurred dark foreground silhouette of a cut-out
  const id = key + px + bright; if (SIL[id]) return SIL[id];
  const im = A[key], pad = px * 2.5, c = WA.canvas((im.width + pad * 2) * down, (im.height + pad * 2) * down), g = c.getContext('2d');
  g.filter = `blur(${px * down}px) brightness(${bright})`; g.drawImage(im, pad * down, pad * down, im.width * down, im.height * down);
  c.pad = pad; c.src = im; return (SIL[id] = c);
}
// Foreground silhouette crossing the frame fast (3–5x the plate speed).
function crossing(g, key, lt, t0, dur, y, h, dir = 1, px = 34) {
  const k = (lt - t0) / dur; if (k < 0 || k > 1) return;
  const x = dir > 0 ? mix(-W * 0.55, W * 1.55, k) : mix(W * 1.55, -W * 0.55, k);
  cut(g, sil(key, px), x, y, h, { shadow: false });
}
const hash2 = (x, y) => hash(x * 57.13 + y * 131.71);
function vnoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return mix(mix(hash2(ix, iy), hash2(ix + 1, iy), ux), mix(hash2(ix, iy + 1), hash2(ix + 1, iy + 1), ux), uy);
}
const fbm = (x, y, o = 4) => { let v = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { v += a * vnoise(x * f, y * f); f *= 2.03; a *= 0.5; } return v / (1 - 0.5 ** o); };
function smokeTex(seed, w = 270, h = 480, col = [196, 186, 170]) {   // procedural smoke cloud (a still, never animated noise)
  const c = WA.canvas(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = fbm(x / 70 + seed * 7.1, y / 70 + seed * 3.3, 5), a = clamp((v - 0.32) / 0.4), i = (y * w + x) * 4;
    d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = Math.round(a * a * 235);
  }
  g.putImageData(id, 0, 0); return c;
}
// Plate placement mapped to frame coords: image (u, v) -> frame (x, y) for plate(g, im, {fx, fy, z}).
function pmap(im, u, v, { fx = 0.5, fy = 0.5, z = 1 } = {}) {
  const iw = im.width, ih = im.height, s = Math.max(W / iw, H / ih) * z, dw = iw * s, dh = ih * s;
  const dx = clamp(W / 2 - fx * dw, W - dw, 0), dy = clamp(H / 2 - fy * dh, H - dh, 0);
  return [dx + u * dw, dy + v * dh];
}
// Offscreen device-resolution layer drawn in frame units (no camera); drawLayer puts it under the current transform.
const LAYERS = {};
function layer(id, fn) {
  const S = WA.SCALE, c = LAYERS[id] || (LAYERS[id] = WA.canvas(W * S, H * S)), g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  g.clearRect(0, 0, c.width, c.height); g.setTransform(S, 0, 0, S, 0, 0); fn(g); return c;
}
function drawLayer(g, c) { g.save(); g.setTransform(g.getTransform().scale(1 / WA.SCALE, 1 / WA.SCALE)); g.drawImage(c, 0, 0); g.restore(); }
const torch = (g, lt, x, y, r, seed, a = 0.45) => cone(g, x, y, r, r * 0.85, a * flicker(lt, seed, 0.08));
const SAFE_L = 70, SAFE_R = W - 130;

// =====================================================================================================================
// 1  s01_hall — empty throne in the torch-lit hall; smoke wipe reveals it (20 f).
shot('s01_hall', {
  assets: { hall: P('basilica_A') },
  prepare() { this.smoke = [smokeTex(1), smokeTex(2), smokeTex(3, 270, 480, [150, 138, 122])]; },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0.16, arriveF: 45, drift: 0.02, px: 760, py: 1050 }),
  world(g, lt, S, cam) {
    plane(g, cam, 1, g => {
      plate(g, A.hall, { fx: 0.62, fy: 0.52, z: 1.05 });
      const [tx, ty] = pmap(A.hall, 0.86, 0.5, { fx: 0.62, fy: 0.52, z: 1.05 });
      torch(g, lt, tx, ty, 420, 1, 0.38); torch(g, lt, 300, 760, 260, 2, 0.18);
      motes(g, lt, 26, [380, 500, 700, 900], 3, { alpha: 0.4 });
    });
    // smoke wipe: three cloud plates at 1 / 1.3 / 1.7x, scaling +5..15%, clearing over 20 f
    const k = span(lt, 0, 20 * F1);
    this.smoke.forEach((sm, i) => {
      const sp = [1, 1.3, 1.7][i], a = clamp(1 - k * sp * 1.05 + 0.08 * i) * (i === 2 ? 1 : 0.92);
      if (a <= 0) return;
      g.save(); g.globalAlpha = a; const sc = 1.08 + 0.1 * k * sp + i * 0.05;
      g.translate(W / 2 + (i - 1) * 140 * k * sp, H / 2 - 260 * k * sp); g.scale(sc * (i % 2 ? -1 : 1), sc);
      g.drawImage(sm, -W * 0.62, -H * 0.62, W * 1.24, H * 1.24); g.restore();
    });
    if (lt < 6 * F1) darken(g, 0.45 * (1 - lt / (6 * F1)));
  },
  caps: { y: [0.56, 0.70] },
});

// 2  s02_corpse — tight on the robed corpse on the throne; push-in +10%.
shot('s02_corpse', {
  assets: { hall: P('basilica_A'), formosus: CU('cut_formosus_enthroned') },
  cam: (lt, S) => camera(lt, S.D, { arrive: -0.08, arriveF: 40, drift: 0.04, base: 1.04, py: 760 }),
  world(g, lt, S, cam) {
    plane(g, cam, 0.6, g => { plate(g, blurred('hall', 14, 0.35), { fx: 0.8, fy: 0.5, z: 1.25 }); darken(g, 0.35); });
    plane(g, cam, 1, g => {
      cone(g, 560, 520, 700, 520, 0.32 * flicker(lt, 4));
      const br = 1 + 0.004 * Math.sin(held(lt, 12) * 2.1);
      cut(g, A.formosus, 545, 1880, 1640 * br, { sy: 1 });
      // face sinks into shadow under the mitre
      const gr = g.createRadialGradient(545, 470, 30, 545, 470, 330); gr.addColorStop(0, 'rgba(12,9,7,0.45)'); gr.addColorStop(1, 'rgba(12,9,7,0)');
      g.fillStyle = gr; g.fillRect(150, 100, 800, 800);
    });
  },
  caps: { y: [0.60, 0.72] },
});

// 3  s03_judges — row of clerics in the same hall; T7 "THEY DID." tilted; pull-out, exit rot -10.
shot('s03_judges', {
  assets: { hall: P('basilica_A'), clerics: CU('cut_clerics_row'), crowd: CU('cut_torch_crowd') },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0.18, arriveF: 45, drift: -0.02, exit: { f: 12, rot: -10, s: 0.88 } }),
  exitS: 0.88,
  world(g, lt, S, cam) {
    plane(g, cam, 0.8, g => { plate(g, A.hall, { fx: 0.38, fy: 0.5, z: 1.15 }); darken(g, 0.25); torch(g, lt, 230, 980, 380, 5, 0.3); });
    plane(g, cam, 1, g => { cut(g, A.clerics, 540, 1560, 860); });
    plane(g, cam, 1.4, g => crossing(g, 'crowd', lt, 0.25, 0.75, 2150, 1500, 1));
  },
  over(g, lt, S, cam) { withExit(g, cam, g => tilt(g, 'THEY DID.', 540, 470, lt, S.b('they_did') - 2 * F1, { size: 176 })); },
  caps: false,
});

// 4  s04_year — moonlit Lateran skyline; T5 "JANUARY / 897" with gold underline; T8 THE CADAVER SYNOD.
shot('s04_year', {
  assets: { night: P('lateran_exterior_night') },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0.15, arriveF: 55, drift: 0.035, px: 680, py: 640 }),
  world(g, lt, S, cam) {
    plane(g, cam, 1, g => {
      plate(g, A.night, { fx: 0.55, fy: 0.42, z: 1.08 });
      cone(g, 700, 430, 520, 400, 0.16, false);
      motes(g, lt, 14, [0, 700, W, 700], 9, { alpha: 0.25, size: 0.8 });
    });
    // low mist band drifting
    g.save(); g.globalAlpha = 0.16; g.globalCompositeOperation = 'screen';
    const gr = g.createLinearGradient(0, 1150, 0, 1650); gr.addColorStop(0, 'rgba(160,170,180,0)'); gr.addColorStop(0.5, 'rgba(160,170,180,1)'); gr.addColorStop(1, 'rgba(160,170,180,0)');
    g.fillStyle = gr; g.fillRect(-100 + lt * 20, 1150, W + 200, 500); g.restore();
  },
  over(g, lt, S) {
    const y = S.b('year_897');
    stamp(g, [{ text: 'JANUARY', at: 2 * F1 }], 540, 1010, lt, { size: 132, line: 'transparent', track: 0.08 });
    stamp(g, [{ text: '897', at: y - 2 * F1 }], 540, 1265, lt, { size: 250, line: C.gold });
    label(g, 'THE CADAVER SYNOD', 540, 1400, lt, y + 9 * F1, { size: 52, colour: C.bone });
  },
  caps: { hide: ['January,'] },
});

// 5  s05_portrait — the gilt portrait swings on its nail (pendulum +28 / -14 / +6 / -2 / 0).
shot('s05_portrait', {
  assets: { wall: P('wall_portrait'), frame: CU('prop_portrait_frame') },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0.06, arriveF: 45, drift: 0.03, py: 700 }),
  world(g, lt, S, cam) {
    const nx = 540, ny = 330, ang = 28 * Math.exp(-lt / 0.72) * Math.cos(Math.PI * lt / 0.5);
    plane(g, cam, 1, g => {
      plate(g, A.wall, { fx: 0.52, fy: 0.42, z: 1.1 });
      cone(g, 540, 640, 620, 560, 0.3 * flicker(lt, 6));
      // shadow of the frame on the wall (offset, softer), then the frame on its wire
      g.save(); g.translate(nx + 26, ny + 34); g.rotate(ang * DEG); g.globalAlpha = 0.55; g.filter = `blur(${18 * WA.SCALE}px) brightness(0)`;
      g.drawImage(A.frame, -330, 22, 660, 660 * 1744 / 1412); g.restore();
      g.save(); g.translate(nx, ny); g.rotate(ang * DEG);
      g.strokeStyle = '#3b3128'; g.lineWidth = 3; g.beginPath(); g.moveTo(-120, 70); g.lineTo(0, 0); g.lineTo(120, 70); g.stroke();
      cut(g, A.frame, 0, 22, 660 * 1744 / 1412, { ay: 0, shadow: true });
      g.restore();
      // the nail
      const ng = g.createRadialGradient(nx - 3, ny - 3, 1, nx, ny, 13); ng.addColorStop(0, '#9a8a72'); ng.addColorStop(1, '#1d1712');
      g.fillStyle = ng; g.beginPath(); g.arc(nx, ny, 12, 0, TAU); g.fill();
    });
  },
  over(g, lt, S) { tag(g, 'FORMOSUS', SAFE_L + 10, 1235, lt, S.b('formosus') + 6 * F1, { size: 66, sub: 'POPE, 891–896' }); },
  caps: { y: [0.745, 0.77], x: [0.45, 0.70] },
});

// 6  s06_odometer — month odometer rolls back JAN 897 -> APR 896 (9 steps) over the dimmed crypt; lands on DIED.
const MONTHS = ['JAN 897', 'DEC 896', 'NOV 896', 'OCT 896', 'SEP 896', 'AUG 896', 'JUL 896', 'JUN 896', 'MAY 896', 'APR 896'];
shot('s06_odometer', {
  assets: { crypt: P('crypt_tomb') },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0.05, arriveF: 30, drift: 0.04 }),
  world(g, lt, S, cam) {
    plane(g, cam, 1, g => { plate(g, A.crypt, { fx: 0.45, fy: 0.55, z: 1.12 }); darken(g, 0.6); motes(g, lt, 20, [200, 300, 700, 1100], 12, { alpha: 0.35 }); });
  },
  over(g, lt, S) {
    const a = 3 * F1, b = a + 18 * F1;
    odometer(g, MONTHS, 540, 900, lt, a, b, { size: 168 });
    label(g, 'DIED', 540, 720, lt, b + 1 * F1, { size: 64, colour: C.bone });
    if (lt >= b + 1 * F1) { const k = E.under(span(lt, b + 2 * F1, b + 9 * F1)); g.fillStyle = C.gold; g.fillRect(540 - 300, 1000, 600 * k, 10); }
  },
  caps: { y: [0.62, 0.70] },
});

// 7  s07_stephen — gaunt accusing pope slides in (x +196 -> 0, scale 1.175 -> 1, 22 f); torn gold tag STEPHEN VI.
shot('s07_stephen', {
  assets: { hall: P('basilica_A'), stephen: CU('cut_stephen_vi') },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0.06, arriveF: 40, drift: 0.025 }),
  world(g, lt, S, cam) {
    plane(g, cam, 0.7, g => { plate(g, blurred('hall', 10, 0.35), { fx: 0.3, fy: 0.5, z: 1.2 }); darken(g, 0.3); torch(g, lt, 180, 900, 360, 7, 0.28); });
    plane(g, cam, 1, g => {
      const k = E.expoOut(span(lt, 0, 22 * F1)), x = 610 + mix(196, 0, k), sc = mix(1.175, 1, k);
      cone(g, 600, 560, 640, 520, 0.3 * flicker(lt, 8));
      cut(g, A.stephen, x, 1900, 1600 * sc, { ax: 0.55 });
    });
  },
  over(g, lt, S) { tag(g, 'STEPHEN VI', SAFE_L + 10, 560, lt, S.b('stephen') + 11 * F1, { size: 66, sub: 'POPE, 896–897' }); },
  caps: { y: [0.62, 0.72], x: [0.30, 0.50] },
});

// 8  s08_exhume — gravediggers at the open sarcophagus, cold light shaft, dust; EXHUMED; pull-out, exit rot -10.
shot('s08_exhume', {
  assets: { crypt: P('crypt_tomb'), diggers: CU('cut_gravediggers') },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0.16, arriveF: 45, drift: -0.02, exit: { f: 12, rot: -10, s: 0.88 } }),
  exitS: 0.88,
  world(g, lt, S, cam) {
    plane(g, cam, 0.9, g => {
      plate(g, A.crypt, { fx: 0.5, fy: 0.5, z: 1.05 });
      cone(g, 560, 360, 260, 900, 0.18, false);
      motes(g, lt, 40, [380, 150, 380, 1000], 21, { alpha: 0.6 });
    });
    plane(g, cam, 1.15, g => { cut(g, A.diggers, 300, 1960, 1180, { ax: 0.5 }); });
  },
  over(g, lt, S, cam) { withExit(g, cam, g => label(g, 'EXHUMED', 720, 520, lt, S.b('dug_up') + 1 * F1, { size: 78 })); },
  caps: { y: [0.58, 0.68], x: [0.45, 0.80] },
});

// 9  s09_enthroned — pull-out from the robed hands to the whole enthroned corpse in the hall, then the PORTAL
//    zoom-through (10 f) into the dark arch behind the throne. Black square mask expoIn, white glow peaks at f+7.
shot('s09_enthroned', {
  assets: { trial: P('trial_hero'), clerics: CU('cut_clerics_row') },
  portal: [540, 360],
  cam(lt, S) {
    const c = camera(lt, S.D, { arrive: 1.15, arriveF: 95, drift: -0.03, px: 540, py: 930 });
    const p0 = S.b('portal'), k = E.strongIn(span(lt, p0, S.D));
    if (k > 0) { const [qx, qy] = this.portal; c.s *= mix(1, 2.4, k); c.x += (qx - c.px) * 0; c.px = mix(c.px, qx, k); c.py = mix(c.py, qy, k); }
    return c;
  },
  world(g, lt, S, cam) {
    plane(g, cam, 1, g => {
      plate(g, A.trial, { fx: 0.5, fy: 0.5, z: 1.02 });
      torch(g, lt, 150, 1000, 300, 11, 0.42); torch(g, lt, 860, 980, 300, 12, 0.42);
      cone(g, 540, 700, 520, 620, 0.12 * flicker(lt, 13));
      // breathing only on the cloth: a held-pose 0.4% swell of the robe region
      const br = 0.004 * Math.sin(held(lt, 12) * 3.1);
      if (br > 0) { g.save(); g.globalAlpha = 0.5; g.translate(540, 1100); g.scale(1 + br, 1 + br); g.translate(-540, -1100);
        g.beginPath(); g.rect(330, 820, 420, 460); g.clip(); plate(g, A.trial, { fx: 0.5, fy: 0.5, z: 1.02 }); g.restore(); }
    });
    plane(g, cam, 1.5, g => crossing(g, 'clerics', lt, 0.85, 0.6, 2300, 1500, -1, 40));
    // portal: black square from the arch, scaling 0 -> full with expoIn
    const p0 = S.b('portal'), k = E.strongIn(span(lt, p0, S.D - 3 * F1));   // full black by 3 f before the cut
    if (k > 0) {
      const [qx, qy] = this.portal, side = mix(0, H * 4, k);
      g.save(); g.fillStyle = '#050403'; g.translate(qx, qy); g.fillRect(-side / 2, -side / 2, side, side); g.restore();
    }
  },
  fx(g, lt, S) { portalGlow(g, (lt - S.b('portal')) * FPS, this.portal); },
  over(g, lt, S) {
    tag(g, 'CHRONICLE ACCOUNT', SAFE_L, 360, lt, S.b('chroniclers') + 1 * F1, { size: 54, kind: 'parchment', until: S.b('portal') });
    label(g, 'THE LATERAN', 540, 1420, lt, S.b('lateran') + 3 * F1, { size: 72, until: S.b('portal') + 4 * F1 });
  },
  caps: { y: [0.55, 0.70] },
});
// white additive glow of the portal: rises from f+3, peaks at f+7..8, gone by f+13 (the tail plays in s10).
function portalGlow(g, f, at = [540, 960]) {
  if (f < 2 || f > 13) return;
  const a = f <= 7.5 ? span(f, 2, 7.5) : 1 - span(f, 7.5, 13);
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(at[0], at[1], 0, at[0], at[1], H * 0.9);
  gr.addColorStop(0, `rgba(255,246,228,${0.95 * a})`); gr.addColorStop(0.35, `rgba(240,226,200,${0.55 * a})`); gr.addColorStop(1, `rgba(236,228,212,${0.12 * a})`);
  g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
}

// 10  s10_trial — the trial begins: clerics in the foreground, the corpse on the throne beyond; portal glow tail +
//     defocus-in 4 f; torch-crowd silhouette crossing.
shot('s10_trial', {
  assets: { hall: P('basilica_A'), clerics: CU('cut_clerics_row'), formosus: CU('cut_formosus_enthroned'), crowd: CU('cut_torch_crowd') },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0.14, arriveF: 50, drift: 0.02 }),
  defocus: lt => 16 * (1 - E.outCubic(span(lt, 0, 4 * F1))),
  world(g, lt, S, cam) {
    plane(g, cam, 0.8, g => {
      plate(g, A.hall, { fx: 0.72, fy: 0.5, z: 1.1 });
      const [tx, ty] = pmap(A.hall, 0.84, 0.62, { fx: 0.72, fy: 0.5, z: 1.1 });
      cone(g, tx, ty - 200, 360, 420, 0.3 * flicker(lt, 14));
      cut(g, A.formosus, tx, ty + 130, 640, { filter: 'brightness(0.85)' });
      torch(g, lt, 120, 860, 300, 15, 0.3);
    });
    plane(g, cam, 1.25, g => { cut(g, A.clerics, 400, 2080, 1160, { filter: 'brightness(0.7)' }); });
    plane(g, cam, 1.6, g => crossing(g, 'crowd', lt, 0.7, 0.7, 2200, 1500, 1));
  },
  fx(g, lt) { portalGlow(g, 10 + lt * FPS, [540, 900]); },
  caps: { y: [0.40, 0.56], x: [0.40, 0.75] },
});

// 11  s11_deacon — trembling deacon beside the enthroned corpse; A DEACON ANSWERS; pull-out to 0.9.
shot('s11_deacon', {
  assets: { hall: P('basilica_A'), deacon: CU('cut_deacon'), formosus: CU('cut_formosus_enthroned') },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0.12, arriveF: 50, drift: -0.06 }),
  world(g, lt, S, cam) {
    plane(g, cam, 0.8, g => {
      plate(g, A.hall, { fx: 0.66, fy: 0.5, z: 1.15 });
      darken(g, 0.2);
      cone(g, 790, 900, 380, 460, 0.32 * flicker(lt, 16));
      cut(g, blurred('formosus', 6, 0.5), 800, 1420, 820, { shadow: false, filter: 'brightness(0.8)' });
    });
    plane(g, cam, 1.1, g => {
      const q = held(lt, 12), tr = (noise(q * 12 * 0.9) - 0.5) * 1.2;
      cone(g, 360, 760, 460, 520, 0.22 * flicker(lt, 17));
      cut(g, A.deacon, 340, 1960, 1560, { rot: tr * 0.5 });
    });
  },
  over(g, lt, S) { label(g, 'A DEACON ANSWERS', 540, 380, lt, S.b('deacon') + 10 * F1, { size: 60 }); },
  caps: { y: [0.48, 0.66], x: [0.52, 0.80] },
});

// 12  s12_charges — the charge sheet on the desk; a gold magnifier pill slides along the lines; PERJURY.
shot('s12_charges', {
  assets: { desk: P('scriptorium_desk'), ms: CU('prop_charge_manuscript') },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0.1, arriveF: 45, drift: 0.03, pan: { x0: 150, x1: -150, a: 0, b: S.D } }),
  world(g, lt, S, cam) {
    plane(g, cam, 0.8, g => { plate(g, A.desk, { fx: 0.45, fy: 0.55, z: 1.2 }); darken(g, 0.25); cone(g, 300, 260, 420, 360, 0.35 * flicker(lt, 18)); });
    plane(g, cam, 1, g => {
      g.save(); g.translate(560, 1000); g.rotate(-4 * DEG);
      const r = cut(g, A.ms, 0, 0, 1500, { ay: 0.5 });
      // magnifier pill: rides line 1, then jumps to line 2 on "perjury"
      const pj = S.b('perjury'), line = lt < pj - 2 * F1 ? 0 : 1, l0 = line ? pj - 2 * F1 : 0;
      const px = mix(-250, 230, E.pan(span(lt, l0, l0 + 1.1))), py = [-420, -170][line];
      const pw = 430, ph = 150;
      g.save(); g.beginPath(); g.roundRect(px - pw / 2, py - ph / 2, pw, ph, ph / 2); g.clip();
      g.fillStyle = '#d8ccb0'; g.fillRect(px - pw / 2, py - ph / 2, pw, ph);
      g.translate(px, py); g.scale(1.9, 1.9); g.translate(-px, -py); g.drawImage(A.ms, r.x - 0, r.y, r.w, r.h); g.restore();
      g.save(); g.shadowColor = 'rgba(221,191,115,0.8)'; g.shadowBlur = 40 * WA.SCALE; g.strokeStyle = C.goldHi; g.lineWidth = 6;
      g.beginPath(); g.roundRect(px - pw / 2, py - ph / 2, pw, ph, ph / 2); g.stroke(); g.restore();
      cone(g, px, py + 40, 330, 200, 0.18);
      g.restore();
    });
  },
  over(g, lt, S) { tag(g, 'PERJURY', 540, 330, lt, S.b('perjury') + 1 * F1, { size: 84, align: 'center' }); },
  caps: { y: [0.62, 0.72] },
});

// 13  s13_porto — an engraved map: Rome, the Tiber, Porto at its mouth. ROME pops, a dashed route draws, BISHOP OF PORTO.
const MAP = {
  rome: [700, 620], porto: [300, 1110],
  coast: [[-60, 640], [80, 800], [170, 930], [250, 1060], [300, 1150], [380, 1290], [520, 1450], [700, 1620], [900, 1790], [1140, 1960]],
  tiber: [[1140, 300], [980, 420], [860, 470], [760, 560], [700, 620], [640, 700], [600, 820], [520, 880], [470, 960], [380, 1010], [330, 1070], [300, 1110]],
};
function curve(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } const l = pts[pts.length - 1]; g.lineTo(l[0], l[1]); }
shot('s13_porto', {
  assets: { desk: P('scriptorium_desk') },
  prepare() { this.paper = smokeTex(7, 270, 480, [120, 98, 70]); },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0.3, arriveF: 70, drift: -0.04, px: 700, py: 620 }),
  world(g, lt, S, cam) {
    plane(g, cam, 1, g => {
      g.fillStyle = '#211a14'; g.fillRect(-W, -H, W * 3, H * 3);
      g.save(); g.globalAlpha = 0.5; g.drawImage(this.paper, -100, -100, W + 200, H + 200); g.restore();
      // sea, hatched
      g.save(); curve(g, MAP.coast); g.lineTo(-200, 2100); g.lineTo(-200, 600); g.closePath(); g.fillStyle = '#15120f'; g.fill(); g.clip();
      g.strokeStyle = 'rgba(176,138,62,0.16)'; g.lineWidth = 2; for (let i = -40; i < 60; i++) { g.beginPath(); g.moveTo(-200, i * 26); g.lineTo(1200, i * 26 + 700); g.stroke(); }
      g.restore();
      g.strokeStyle = C.gold; g.lineWidth = 5; curve(g, MAP.coast); g.stroke();
      g.strokeStyle = 'rgba(176,138,62,0.45)'; g.lineWidth = 2; g.save(); g.translate(-14, 10); curve(g, MAP.coast); g.stroke(); g.restore();
      g.strokeStyle = '#c9b58a'; g.lineWidth = 7; g.lineCap = 'round'; curve(g, MAP.tiber); g.stroke();
      g.font = F.boldIt(40); g.fillStyle = 'rgba(176,138,62,0.55)'; g.save(); g.translate(170, 1500); g.rotate(-50 * DEG); g.fillText('MARE TYRRHENUM', 0, 0); g.restore();
      g.font = F.boldIt(36); g.fillStyle = 'rgba(201,181,138,0.7)'; g.save(); g.translate(880, 455); g.rotate(28 * DEG); g.fillText('Tiberis', 0, 0); g.restore();
      // Rome: walled circle
      const [rx, ry] = MAP.rome, rk = E.expoOut(span(lt, S.b('rome'), S.b('rome') + 12 * F1));
      g.save(); g.translate(rx, ry); g.scale(0.6 + 0.4 * rk, 0.6 + 0.4 * rk);
      g.fillStyle = 'rgba(176,138,62,0.25)'; g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.fill();
      g.strokeStyle = C.goldHi; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.stroke();
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.fillStyle = C.goldHi; g.fillRect(Math.cos(a) * 92 - 6, Math.sin(a) * 92 - 6, 12, 12); }
      g.restore();
      // Porto
      const [qx, qy] = MAP.porto; g.fillStyle = C.goldHi; g.beginPath(); g.arc(qx, qy, 22, 0, TAU); g.fill();
      g.strokeStyle = C.bone; g.lineWidth = 3; g.beginPath(); g.arc(qx, qy, 34, 0, TAU); g.stroke();
      // dashed route Porto -> Rome while "while still"
      const dk = E.pan(span(lt, S.b('rome') + 0.6, S.b('porto') - 0.05));
      if (dk > 0) { g.save(); g.setLineDash([22, 16]); g.strokeStyle = C.bone; g.lineWidth = 5; g.beginPath(); g.moveTo(qx, qy); g.lineTo(mix(qx, rx, dk), mix(qy, ry, dk)); g.stroke(); g.restore(); }
      motes(g, lt, 16, [0, 300, W, 1400], 31, { alpha: 0.25 });
    });
  },
  over(g, lt, S, cam) {
    // labels follow the map under the camera
    const at = (x, y) => [cam.px + cam.x + (x - cam.px) * cam.s, cam.py + cam.y + (y - cam.py) * cam.s];
    const [rx, ry] = at(...MAP.rome), [qx, qy] = at(...MAP.porto);
    label(g, 'ROME', rx, ry - 130, lt, S.b('rome') + 1 * F1, { size: 92 });
    tag(g, 'BISHOP OF PORTO', clamp(qx - 220, SAFE_L, 600), qy - 120, lt, S.b('porto') + 1 * F1, { size: 58 });
  },
  caps: { y: [0.66, 0.73], x: [0.45, 0.75] },
});

// 14  s14_law — the manuscript tilted by the candle; TRANSLATION FORBIDDEN.
shot('s14_law', {
  assets: { desk: P('scriptorium_desk'), ms: CU('prop_charge_manuscript') },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0.14, arriveF: 50, drift: 0.035, px: 600, py: 1100 }),
  world(g, lt, S, cam) {
    plane(g, cam, 0.85, g => {
      plate(g, A.desk, { fx: 0.3, fy: 0.3, z: 1.25 });
      const [cx, cy] = pmap(A.desk, 0.26, 0.16, { fx: 0.3, fy: 0.3, z: 1.25 });
      cone(g, cx, cy + 40, 520, 480, 0.42 * flicker(lt, 19));
    });
    plane(g, cam, 1, g => { cut(g, A.ms, 680, 1150, 1500, { ay: 0.4, rot: 9, filter: 'brightness(0.92)' }); });
  },
  over(g, lt, S) { tag(g, 'TRANSLATION FORBIDDEN', SAFE_L, 470, lt, S.b('forbade') + 1 * F1, { size: 50, rot: -2 }); },
  caps: { y: [0.62, 0.72], x: [0.35, 0.65] },
});

// 15  s15_guilty — GUILTY. slams in (crimson underline); the decree crumples (stop-motion, on 3s) and burns; ANNULLED
//     with a crimson strike. Hero Foley 1. Exit rot -10.
shot('s15_guilty', {
  assets: { desk: P('scriptorium_desk'), ms: CU('prop_charge_manuscript') },
  prepare(A) {
    const im = A.ms, w = Math.round(im.width / 2), h = Math.round(im.height / 2);
    const c = WA.canvas(w, h), g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h);
    this.base = g.getImageData(0, 0, w, h); this.w = w; this.h = h;
    this.burn = WA.canvas(w, h); this.bg = this.burn.getContext('2d'); this.out = this.bg.createImageData(w, h);
    const Fd = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) Fd[y * w + x] = 0.62 * (y / h) + 0.38 * fbm(x / 55, y / 55, 4) + 0.06 * Math.abs(x / w - 0.5);
    this.field = Fd;
    // crumple mesh: 7 x 11 grid with per-vertex random offsets
    this.gx = 7; this.gy = 11; this.off = [];
    for (let j = 0; j <= this.gy; j++) for (let i = 0; i <= this.gx; i++) this.off.push([hash(i * 3.7 + j * 11.1) - 0.5, hash(i * 9.1 + j * 2.3) - 0.5, hash(i * 1.9 + j * 5.7)]);
    this.lastL = -1;
  },
  burnTo(L) {   // L: burn level 0..1 (bottom first); writes this.burn
    if (Math.abs(L - this.lastL) < 1e-4) return; this.lastL = L;
    const b = this.base.data, o = this.out.data, Fd = this.field, n = this.w * this.h;
    for (let i = 0; i < n; i++) {
      const f = 1 - Fd[i], j = i * 4, d = f - (1 - L);   // d > 0 => burned
      if (d > 0.02) { o[j + 3] = 0; continue; }
      let r = b[j], gg = b[j + 1], bb = b[j + 2], a = b[j + 3];
      if (d > -0.035) { const e = (d + 0.035) / 0.055; r = mix(r, 255, e * 0.9); gg = mix(gg, 120, e); bb = mix(bb, 20, e); if (d > 0) { r = 40; gg = 22; bb = 12; } }
      else if (d > -0.09) { const e = 1 - (-d - 0.035) / 0.055; r *= 1 - 0.65 * e; gg *= 1 - 0.7 * e; bb *= 1 - 0.75 * e; }
      o[j] = r; o[j + 1] = gg; o[j + 2] = bb; o[j + 3] = a;
    }
    this.bg.putImageData(this.out, 0, 0);
  },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0.1, arriveF: 40, drift: 0.03, exit: { f: 12, rot: -10, s: 0.88 }, shake: lt < 6 * F1 ? 6 : 0 }),
  exitS: 0.88,
  world(g, lt, S, cam) {
    const c0 = 0.95, stage = Math.min(6, Math.max(0, Math.floor((lt - c0) * 10))) / 6;     // 6 stages swapped every 3 f
    const L = 0.95 * E.inQuad(span(held(lt, 10), 1.35, 3.6));
    plane(g, cam, 0.85, g => {
      plate(g, A.desk, { fx: 0.5, fy: 0.62, z: 1.15 }); darken(g, 0.2);
      cone(g, 540, 1100, 700, 600, (0.12 + 0.35 * span(lt, 1.3, 2.2)) * flicker(lt, 20, 0.12));   // fire light
    });
    plane(g, cam, 1, g => {
      this.burnTo(L);
      const src = this.burn, w = this.w, h = this.h, dh = 1400, sc = dh / h, dw = w * sc, cx = 540, cy = 1050;
      const shrink = 1 - 0.38 * stage, gx = this.gx, gy = this.gy;
      const V = (i, j) => {
        const o = this.off[j * (gx + 1) + i], u = i / gx - 0.5, v = j / gy - 0.5;
        return [cx + (u * dw) * shrink + o[0] * 150 * stage, cy + (v * dh) * shrink + o[1] * 150 * stage, o[2]];
      };
      const Lc = layer('crumple', lg => {   // mesh drawn on its own layer so the shadow is cast once, by the whole sheet
        for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) {
          const p00 = V(i, j), p10 = V(i + 1, j), p01 = V(i, j + 1), p11 = V(i + 1, j + 1);
          const s0 = [i / gx * w, j / gy * h], s1 = [(i + 1) / gx * w, j / gy * h], s2 = [i / gx * w, (j + 1) / gy * h], s3 = [(i + 1) / gx * w, (j + 1) / gy * h];
          tri(lg, src, s0, s1, s2, p00, p10, p01, stage * 0.35 * p00[2]);
          tri(lg, src, s1, s3, s2, p10, p11, p01, stage * 0.35 * p11[2]);
        }
      });
      g.save(); g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 30 * WA.SCALE; g.shadowOffsetY = 11 * WA.SCALE; drawLayer(g, Lc); g.restore();
      // embers rising from the burn front
      if (L > 0.02) {
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 46; i++) {
          const ph = (lt * (0.6 + hash(i) * 0.8) + hash(i * 3.3)) % 1, ex = cx + (hash(i * 7.1) - 0.5) * dw * shrink * 1.1 + Math.sin(lt * 3 + i) * 20;
          const ey = cy + dh * shrink * (0.5 - L) - ph * 600, a = (1 - ph) * span(lt, 1.35, 1.7), r = 2 + hash(i * 5.5) * 4;
          const gr = g.createRadialGradient(ex, ey, 0, ex, ey, r * 4); gr.addColorStop(0, `rgba(255,190,90,${a})`); gr.addColorStop(1, 'rgba(255,120,30,0)');
          g.fillStyle = gr; g.fillRect(ex - r * 4, ey - r * 4, r * 8, r * 8);
        }
        g.restore();
      }
    });
  },
  over(g, lt, S, cam) {
    withExit(g, cam, g => {
      if (lt < S.b('annulled') - 4 * F1) big(g, 'GUILTY.', 540, 560, lt, S.b('guilty') - 1 * F1, { size: 300, under: C.crimsonHi });
      label(g, 'ANNULLED', 540, 520, lt, S.b('annulled') + 1 * F1, { size: 110, colour: C.bone, strike: C.crimsonHi });
    });
  },
  caps: { y: [0.62, 0.72] },
});
// textured triangle: maps source triangle (s0,s1,s2) onto destination (d0,d1,d2), with crease shading
function tri(g, src, s0, s1, s2, d0, d1, d2, shade) {
  const cx = (d0[0] + d1[0] + d2[0]) / 3, cy = (d0[1] + d1[1] + d2[1]) / 3;   // clip expanded ~1.5 px to hide seams
  const ex = p => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * 1.5, p[1] + dy / l * 1.5]; };
  const e0 = ex(d0), e1 = ex(d1), e2 = ex(d2);
  g.save(); g.beginPath(); g.moveTo(e0[0], e0[1]); g.lineTo(e1[0], e1[1]); g.lineTo(e2[0], e2[1]); g.closePath(); g.clip();
  const [x0, y0] = s0, [x1, y1] = s1, [x2, y2] = s2, den = x0 * (y1 - y2) + x1 * (y2 - y0) + x2 * (y0 - y1);
  const a = (d0[0] * (y1 - y2) + d1[0] * (y2 - y0) + d2[0] * (y0 - y1)) / den, b = (d0[1] * (y1 - y2) + d1[1] * (y2 - y0) + d2[1] * (y0 - y1)) / den;
  const c = (d0[0] * (x2 - x1) + d1[0] * (x0 - x2) + d2[0] * (x1 - x0)) / den, d = (d0[1] * (x2 - x1) + d1[1] * (x0 - x2) + d2[1] * (x1 - x0)) / den;
  const e = (d0[0] * (x1 * y2 - x2 * y1) + d1[0] * (x2 * y0 - x0 * y2) + d2[0] * (x0 * y1 - x1 * y0)) / den;
  const f = (d0[1] * (x1 * y2 - x2 * y1) + d1[1] * (x2 * y0 - x0 * y2) + d2[1] * (x0 * y1 - x1 * y0)) / den;
  g.transform(a, b, c, d, e, f); g.drawImage(src, 0, 0);
  g.restore();
  if (shade > 0.01) { g.save(); g.beginPath(); g.moveTo(d0[0], d0[1]); g.lineTo(d1[0], d1[1]); g.lineTo(d2[0], d2[1]); g.closePath(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(20,12,6,${shade})`; g.fill(); g.restore(); }
}

// 16  s16_hand — the pale hand in blessing, gold cone, dust; a glint sweeps the three fingers; THREE FINGERS. Push +6%.
const HAND = { x: 560, y: 2010, h: 1760 };
const CUTLINE = [[250, 1010], [900, 860]];   // across the base of the raised fingers (frame coords at camera rest)
function handLayer(lt, glint, dk = 0) {   // the hand with a masked glint sweep (17 f, linear, screen)
  return layer('hand', g => {
  const r = cut(g, A.hand, HAND.x, HAND.y, HAND.h, { shadow: false });
  if (glint > 0 && glint < 1) {
    g.globalCompositeOperation = 'source-atop';
    const x = mix(r.x - 300, r.x + r.w + 300, glint), gr = g.createLinearGradient(x - 160, 0, x + 160, 0);
    gr.addColorStop(0, 'rgba(255,236,190,0)'); gr.addColorStop(0.5, 'rgba(255,236,190,0.75)'); gr.addColorStop(1, 'rgba(255,236,190,0)');
    g.save(); g.translate(x, 600); g.rotate(-28 * DEG); g.translate(-x, -600); g.fillStyle = gr; g.fillRect(x - 200, -800, 400, 3200); g.restore();
    g.globalCompositeOperation = 'source-over';
  }
  if (dk > 0) {   // s17: the fingers above the cut line sink into darkness (hand pixels only, nothing graphic)
    const [[x0, y0], [x1, y1]] = CUTLINE;
    g.save(); g.globalCompositeOperation = 'source-atop';
    g.beginPath(); g.moveTo(x0 - 600, y0 + (y0 - y1) * 600 / (x1 - x0)); g.lineTo(x1 + 600, y1 - (y0 - y1) * 600 / (x1 - x0)); g.lineTo(x1 + 600, -200); g.lineTo(x0 - 600, -200); g.closePath(); g.clip();
    const gr = g.createLinearGradient(0, (y0 + y1) / 2 + 30, 0, (y0 + y1) / 2 - 420);
    gr.addColorStop(0, `rgba(10,8,6,${0.5 * dk})`); gr.addColorStop(0.3, `rgba(10,8,6,${0.8 * dk})`); gr.addColorStop(1, `rgba(10,8,6,${0.86 * dk})`);
    g.fillStyle = gr; g.fillRect(-200, -200, W + 400, H); g.restore();
  }
  });
}
function handScene(g, lt, cam, glint, dk = 0) {
  plane(g, cam, 0.5, g => { g.fillStyle = C.black; g.fillRect(-W, -H, W * 3, H * 3); cone(g, 560, 620, 760, 820, 0.42 * flicker(lt, 21)); motes(g, lt, 50, [0, 0, W, 1700], 22, { alpha: 0.5 }); });
  plane(g, cam, 1, g => {
    g.save(); g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 40 * WA.SCALE; g.shadowOffsetY = 14 * WA.SCALE;
    drawLayer(g, handLayer(lt, glint, dk)); g.restore();
  });
}
shot('s16_hand', {
  assets: { hand: CU('cut_hand_blessing') },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0, drift: 0.06, py: 700 }),
  world(g, lt, S, cam) { handScene(g, lt, cam, span(lt, S.b('fingers'), S.b('fingers') + 17 * F1)); },
  over(g, lt, S) { tag(g, 'THREE FINGERS', 540, 1240, lt, S.b('fingers') + 1 * F1, { size: 60, align: 'center' }); },
  caps: { y: [0.70, 0.76], x: [0.30, 0.60] },
});

// 17  s17_cut — a bone blade-glint sweeps diagonally (17 f); the fingers fall into darkness above a thin crimson
//     hairline. Nothing graphic. CUT OFF (crimson underline). Pull-out to 0.7, exit rot -12.
shot('s17_cut', {
  assets: { hand: CU('cut_hand_blessing') },
  cam(lt, S) {
    const c = camera(lt, S.D, { arrive: 0, drift: 0, base: 1.06, py: 700, exit: { f: 12, rot: -12, s: 0.88 } });
    c.s *= mix(1, 1.08, E.card(span(lt, 0.55, S.D))); return c;
  },
  exitS: 0.88,
  world(g, lt, S, cam) {
    const a = S.b('cut_off'), k = span(lt, a, a + 17 * F1);
    handScene(g, lt, cam, -1, E.outCubic(span(lt, a + 10 * F1, a + 26 * F1)));
    plane(g, cam, 1, g => {
      const [[x0, y0], [x1, y1]] = CUTLINE;
      const hk = E.outCubic(span(lt, a + 6 * F1, a + 15 * F1));   // crimson hairline drawn behind the glint
      if (hk > 0) { g.save(); g.strokeStyle = C.crimsonHi; g.lineWidth = 4; g.shadowColor = 'rgba(160,40,30,0.8)'; g.shadowBlur = 12 * WA.SCALE;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(mix(x0, x1, hk), mix(y0, y1, hk)); g.stroke(); g.restore(); }
      if (k > 0 && k < 1) {   // the blade glint: a bright diagonal streak crossing the cut line
        const gx = mix(x0 - 250, x1 + 250, k), gy = mix(y0 + 60, y1 - 60, k);
        g.save(); g.globalCompositeOperation = 'lighter'; g.translate(gx, gy); g.rotate(Math.atan2(y1 - y0, x1 - x0));
        const gr = g.createLinearGradient(-260, 0, 260, 0); gr.addColorStop(0, 'rgba(236,228,212,0)'); gr.addColorStop(0.5, 'rgba(250,244,230,0.95)'); gr.addColorStop(1, 'rgba(236,228,212,0)');
        g.fillStyle = gr; g.fillRect(-260, -5, 520, 10);
        const gl = g.createRadialGradient(0, 0, 0, 0, 0, 90); gl.addColorStop(0, 'rgba(255,250,240,0.7)'); gl.addColorStop(1, 'rgba(255,250,240,0)'); g.fillStyle = gl; g.fillRect(-90, -90, 180, 180);
        g.restore();
      }
    });
  },
  over(g, lt, S, cam) { withExit(g, cam, g => label(g, 'CUT OFF', 540, 1330, lt, S.b('cut_off') + 3 * F1, { size: 96, colour: C.bone, under: C.crimsonHi })); },
  caps: { hide: ['were cut off.'] },
});

// 18  s18_grave — misty common grave by the walls, lantern; COMMON GRAVE; whip zoom (5 f) out into the river.
shot('s18_grave', {
  assets: { grave: P('common_grave'), crowd: CU('cut_torch_crowd') },
  prepare() { this.fog = smokeTex(11, 270, 480, [150, 160, 170]); },
  cam(lt, S) {
    const c = camera(lt, S.D, { arrive: 0.12, arriveF: 45, drift: -0.02, px: 400, py: 1380 });
    const k = E.easeIn(span(lt, S.D - 5 * F1, S.D)); c.s *= mix(1, 2.1, k); return c;
  },
  world(g, lt, S, cam) {
    plane(g, cam, 1, g => {
      plate(g, A.grave, { fx: 0.5, fy: 0.55, z: 1.05 });
      const [lx, ly] = pmap(A.grave, 0.75, 0.44, { fx: 0.5, fy: 0.55, z: 1.05 });
      torch(g, lt, lx, ly, 230, 23, 0.5);
      g.save(); g.globalAlpha = 0.32; g.globalCompositeOperation = 'screen'; g.drawImage(this.fog, -200 + lt * 40, 900, W * 1.5, H * 0.7); g.restore();
    });
    plane(g, cam, 1.4, g => crossing(g, 'crowd', lt, 0.15, 1.3, 2250, 1600, -1, 40));
  },
  over(g, lt, S) { label(g, 'COMMON GRAVE', 540, 420, lt, S.b('grave') + 2 * F1, { size: 72 }); },
  caps: { y: [0.56, 0.68] },
});

// 19  s19_tiber — the river at night; a shrouded bundle arcs in and lands with a splash and ripple rings; THE TIBER.
const BUNDLE_AT = [0.45, 0.835];   // where the plate's own bundle floats (image fractions)
const TIB = { fx: 0.5, fy: 0.55, z: 1.04 };
shot('s19_tiber', {
  assets: { tiber: P('tiber_night') },
  prepare(A) {   // the plate with its bundle replaced by feathered water from the right of it
    const im = A.tiber, w = im.width, h = im.height, c = WA.canvas(w, h), g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const bx = 0.27 * w, by = 0.765 * h, bw = 0.38 * w, bh = 0.14 * h, p = WA.canvas(bw, bh), pg = p.getContext('2d');
    pg.drawImage(im, 0.62 * w, by, bw, bh, 0, 0, bw, bh); pg.globalCompositeOperation = 'destination-in';
    pg.translate(bw / 2, bh / 2); pg.scale(1, bh / bw); const gr = pg.createRadialGradient(0, 0, bw * 0.2, 0, 0, bw / 2);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.75, 'rgba(0,0,0,0.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); pg.fillStyle = gr; pg.fillRect(-bw, -bw, bw * 2, bw * 2);
    g.drawImage(p, bx, by); g.drawImage(p, bx, by); this.clean = c;
  },
  cam(lt, S) { const c = camera(lt, S.D, { arrive: 0.6, arriveF: 20, drift: -0.04, px: 480, py: 1450 }); return c; },
  world(g, lt, S, cam) {
    const land = S.b('tiber') - 2 * F1, [bx, by] = pmap(A.tiber, ...BUNDLE_AT, TIB);
    plane(g, cam, 1, g => {
      plate(g, this.clean, TIB);
      const sk = span(lt, land, land + 4 * F1); if (sk > 0) plate(g, A.tiber, { ...TIB, alpha: sk });   // the real bundle, under the splash
      // moonlight shimmer on the water (static strokes, flickering on held poses)
      g.save(); g.globalCompositeOperation = 'screen';
      for (let i = 0; i < 26; i++) { const y = 1180 + hash(i) * 380, x = 560 + (hash(i * 3) - 0.5) * 420 + Math.sin(held(lt, 8) * 2 + i) * 10, w = 30 + hash(i * 5) * 90, a = 0.12 + 0.18 * hash(i * 7 + Math.floor(held(lt, 8) * 8));
        g.fillStyle = `rgba(220,214,196,${a})`; g.fillRect(x - w / 2, y, w, 3); }
      g.restore();
      if (lt < land) {
        const k = span(lt, S.b('thrown') + 4 * F1, land);
        if (k > 0) {   // the arc
          const x = mix(-160, bx, k), y = mix(900, by, k) - Math.sin(k * Math.PI) * 380, r = mix(-70, 0, k), sz = mix(0.8, 1, k);
          g.save(); g.translate(x, y); g.rotate(r * DEG); g.scale(sz, sz); g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 20 * WA.SCALE;
          const bg = g.createLinearGradient(0, -60, 0, 60); bg.addColorStop(0, '#5a4a36'); bg.addColorStop(1, '#1c1611'); g.fillStyle = bg;
          g.beginPath(); g.ellipse(0, 0, 165, 62, 0, 0, TAU); g.fill(); noShadow(g);
          g.strokeStyle = 'rgba(20,14,9,0.85)'; g.lineWidth = 6; [-95, -30, 35, 100].forEach(xx => { g.beginPath(); g.moveTo(xx, -58); g.quadraticCurveTo(xx + 10, 0, xx, 58); g.stroke(); });
          g.restore();
        }
      }
      if (lt >= land) {   // splash droplets and ripple rings
        const t = lt - land;
        g.save(); g.globalCompositeOperation = 'screen';
        for (let i = 0; i < 3; i++) { const tt = t - i * 0.18; if (tt <= 0) continue; const r = 60 + tt * 380, a = Math.max(0, 0.5 - tt * 0.5);
          g.strokeStyle = `rgba(220,216,200,${a})`; g.lineWidth = 3; g.beginPath(); g.ellipse(bx, by + 20, r, r * 0.22, 0, 0, TAU); g.stroke(); }
        for (let i = 0; i < 30; i++) { const vx = (hash(i) - 0.5) * 600, vy = -300 - hash(i * 3) * 700, x = bx + vx * t, y = by + vy * t + 1800 * t * t;
          if (y > by + 30) continue; const a = Math.max(0, 0.8 - t); g.fillStyle = `rgba(236,232,220,${a})`; g.beginPath(); g.arc(x, y, 2 + hash(i * 7) * 3, 0, TAU); g.fill(); }
        g.restore();
      }
    });
  },
  over(g, lt, S) { label(g, 'THE TIBER', 540, 1330, lt, S.b('tiber') + 2 * F1, { size: 80 }); },
  caps: { y: [0.48, 0.60] },
});

// 20  s20_monk — hooded monk with lantern hauls the shrouded bundle along the bank; reeds cross; TRADITION, NOT RECORD.
shot('s20_monk', {
  assets: { tiber: P('tiber_night'), monk: CU('cut_monk_bundle') },
  prepare() {   // blurred reed silhouettes for the foreground
    const c = WA.canvas(540, 960), g = c.getContext('2d'); g.strokeStyle = '#080706'; g.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const x = hash(i) * 540, hgt = 300 + hash(i * 3) * 600, bend = (hash(i * 7) - 0.5) * 120; g.lineWidth = 5 + hash(i * 5) * 9;
      g.beginPath(); g.moveTo(x, 960); g.quadraticCurveTo(x + bend * 0.3, 960 - hgt * 0.6, x + bend, 960 - hgt); g.stroke(); }
    const b = WA.canvas(540, 960), bg = b.getContext('2d'); bg.filter = 'blur(9px)'; bg.drawImage(c, 0, 0); this.reeds = b;
  },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0.16, arriveF: 55, drift: -0.03 }),
  world(g, lt, S, cam) {
    plane(g, cam, 0.7, g => { plate(g, blurred('tiber', 6, 0.5), { fx: 0.35, fy: 0.45, z: 1.3 }); darken(g, 0.3); });
    plane(g, cam, 1, g => {
      const q = held(lt, 12), sway = Math.sin(q * 5.2) * 0.5, x = 600 - lt * 18;
      const r = cut(g, A.monk, x, 1800, 1420, { rot: sway, filter: 'brightness(0.92)' });
      torch(g, lt, r.x + r.w * 0.08, r.y + r.h * 0.53, 240, 24, 0.55);
    });
    plane(g, cam, 1.8, g => { const x = ((-lt * 900) % 1400 + 1400) % 1400 - 300; g.drawImage(this.reeds, x, 1200, 700, 1000); g.drawImage(this.reeds, x - 1400, 1200, 700, 1000); });
  },
  over(g, lt, S) { tag(g, 'TRADITION, NOT RECORD', SAFE_L, 380, lt, S.b('legend') + 1 * F1, { size: 50, kind: 'parchment' }); },
  caps: { y: [0.40, 0.56], x: [0.50, 0.80] },
});

// 21  s21_collapse — the warm hall; DISPUTED; at "collapsed" cracks open, 12 f shake, rubble falls, dust fills and settles.
//     Composed to match s22 (warm -> cold match cut). Hero Foley 2.
const HALL_FRAME = { fx: 0.55, fy: 0.5, z: 1.08 };
function rubbleSet() {
  const out = [];
  for (let i = 0; i < 46; i++) {
    const n = 5 + Math.floor(hash(i * 2.2) * 3), r = 14 + hash(i * 3.1) ** 2 * 60, pts = [];
    for (let k = 0; k < n; k++) { const a = k / n * TAU + hash(i * 9 + k) * 0.6; pts.push([Math.cos(a) * r * (0.7 + 0.5 * hash(i + k * 1.7)), Math.sin(a) * r * (0.7 + 0.5 * hash(i * 1.3 + k))]); }
    out.push({ x: hash(i * 5.3) * W, y0: -80 + hash(i * 6.1) * 520, t0: hash(i * 7.7) * 0.7, floor: 1480 + hash(i * 8.3) * 380, spin: (hash(i * 4.4) - 0.5) * 8, pts, r });
  }
  return out;
}
function crackSet() {
  const out = []; let s = 1;
  const rnd = () => hash(s++ * 1.618);
  function grow(x, y, ang, len, depth) {
    const pts = [[x, y]]; let cx = x, cy = y, a = ang;
    for (let i = 0; i < 14; i++) { a += (rnd() - 0.5) * 0.9; cx += Math.cos(a) * len / 14; cy += Math.sin(a) * len / 14; pts.push([cx, cy]);
      if (depth < 2 && rnd() < 0.14) grow(cx, cy, a + (rnd() - 0.5) * 1.6, len * 0.5, depth + 1); }
    out.push({ pts, depth });
  }
  [[200, 160], [520, 120], [860, 180], [980, 600], [80, 700]].forEach(([x, y], i) => grow(x, y, Math.PI / 2 + (i - 2) * 0.25, 900, 0));
  return out;
}
function collapseFx(g, lt, a, D) {   // a = local time of "collapsed"
  const t = lt - a; if (t < 0) return;
  const ck = E.outCubic(span(t, 0, 0.5));
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  CRACKS.forEach(c => { const n = Math.max(2, Math.floor(c.pts.length * ck)); g.beginPath(); g.moveTo(...c.pts[0]); for (let i = 1; i < n; i++) g.lineTo(...c.pts[i]);
    g.strokeStyle = 'rgba(12,9,7,0.9)'; g.lineWidth = 7 - c.depth * 2; g.stroke(); g.translate(2, 2); g.strokeStyle = 'rgba(210,180,130,0.25)'; g.lineWidth = 1.5; g.stroke(); g.translate(-2, -2); });
  g.restore();
  // dust: rises, fills, settles to a haze
  const dk = span(t, 0.15, 1.1), settle = span(lt, D - 0.9, D);
  for (let i = 0; i < 12; i++) {
    const x = hash(i * 2.9) * W, r = mix(160, 760, E.outCubic(span(t, 0.1 + hash(i) * 0.3, 1.6))), y = 1750 - r * 0.6 - t * 60;
    const al = 0.55 * dk * (1 - 0.5 * settle);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(120,100,78,${al})`); gr.addColorStop(1, 'rgba(120,100,78,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.save(); g.globalAlpha = 0.35 * dk * (1 - 0.4 * settle); g.fillStyle = '#5e4d3c'; g.fillRect(-W, -H, W * 3, H * 3); g.restore();
  // rubble drawn over the dust so it reads as dark stone, not grey shapes
  RUBBLE.forEach(r => {
    const tt = t - r.t0; if (tt < 0) return;
    let y = r.y0 + 2600 * tt * tt, rot = r.spin * tt; if (y > r.floor) { y = r.floor; rot = r.spin * Math.sqrt((r.floor - r.y0) / 2600); }
    g.save(); g.translate(r.x, y); g.rotate(rot); g.beginPath(); r.pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath();
    g.fillStyle = '#1d1712'; g.fill(); g.strokeStyle = 'rgba(190,160,110,0.22)'; g.lineWidth = 2; g.stroke(); g.restore();
  });
}
const RUBBLE = rubbleSet(), CRACKS = crackSet();
shot('s21_collapse', {
  assets: { hall: P('basilica_A') },
  cam: (lt, S) => { const a = S.b('collapsed'); return camera(lt, S.D, { arrive: 0.12, arriveF: 55, drift: 0.0, shake: lt > a && lt < a + 12 * F1 ? 26 * (1 - span(lt, a, a + 12 * F1)) : 0 }); },
  world(g, lt, S, cam) {
    plane(g, cam, 1, g => {
      plate(g, A.hall, HALL_FRAME);
      const [tx, ty] = pmap(A.hall, 0.86, 0.5, HALL_FRAME);
      const out = span(lt, S.b('collapsed') + 0.2, S.b('collapsed') + 0.7);
      torch(g, lt, tx, ty, 420, 25, 0.36 * (1 - 0.7 * out)); torch(g, lt, 260, 800, 260, 26, 0.16 * (1 - 0.7 * out));
      collapseFx(g, lt, S.b('collapsed'), S.D);
    });
  },
  over(g, lt, S) { tag(g, 'DISPUTED', SAFE_L, 380, lt, S.b('disputed') + 1 * F1, { size: 62, kind: 'parchment', until: S.b('collapsed') }); },
  caps: { y: [0.40, 0.60] },
});

// 22  s22_outrage — same framing, regraded cold slate; the torch crowd rises into the foreground; OUTRAGE (bone).
shot('s22_outrage', {
  assets: { hall: P('basilica_A'), crowd: CU('cut_torch_crowd') },
  cam: (lt, S) => camera(lt, S.D, { arrive: 0, drift: 0.03 }),
  world(g, lt, S, cam) {
    plane(g, cam, 1, g => {
      plate(g, graded('hall', 'cold'), HALL_FRAME);
      g.save(); g.globalAlpha = 0.18; g.fillStyle = '#3a4046'; g.fillRect(-W, -H, W * 3, H * 3); g.restore();
      for (let i = 0; i < 12; i++) { const x = hash(i * 2.9) * W, r = 700, y = 1450 - lt * 30;
        const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(90,100,108,0.16)'); gr.addColorStop(1, 'rgba(90,100,108,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    });
    plane(g, cam, 1.3, g => {
      const k = E.expoOut(span(lt, 0, 22 * F1)), y = 2000 + mix(420, 0, k);
      const r = cut(g, A.crowd, 540, y, 1500);
      [[0.705, 0.035], [0.94, 0.04]].forEach(([u, v], i) => torch(g, lt, r.x + r.w * u, r.y + r.h * v, 190, 27 + i, 0.7));
    });
    plane(g, cam, 1.7, g => crossing(g, 'crowd', lt, 0.5, 0.8, 2350, 1700, 1, 40));
  },
  over(g, lt, S) { label(g, 'OUTRAGE', 540, 470, lt, S.b('outraged') + 1 * F1, { size: 110, colour: C.bone }); },
  caps: { y: [0.37, 0.46] },
});

// 23  s23_prison — cold Stephen in a cell; DEPOSED / JAILED (bars slam) / STRANGLED (crimson stamp, candle snuffs);
//     SUMMER 897. Act-end exit: rot -30 over the last 18 f (rotational match into s24). Nothing graphic.
const CANDLE_AT = [0.255, 0.315];
shot('s23_prison', {
  assets: { cell: P('prison_cell'), stephen: CU('cut_stephen_vi') },
  cam: (lt, S) => { const j = S.b('jailed'); return camera(lt, S.D, { arrive: 0.1, arriveF: 50, drift: 0.03, exit: { f: 18, rot: -30, s: 0.78, ease: E.strongIn }, shake: lt > j && lt < j + 5 * F1 ? 14 : 0 }); },
  exitS: 0.78,
  world(g, lt, S, cam) {
    const sn = S.b('strangled'), out = span(lt, sn, sn + 3 * F1);
    plane(g, cam, 0.9, g => {
      plate(g, A.cell, { fx: 0.45, fy: 0.5, z: 1.08 });
      const [cx, cy] = pmap(A.cell, ...CANDLE_AT, { fx: 0.45, fy: 0.5, z: 1.08 });
      torch(g, lt, cx, cy, 300, 30, 0.5 * (1 - out));
      if (out >= 1) {   // smoke wisp from the snuffed wick
        const t = lt - sn - 3 * F1; g.save(); g.strokeStyle = `rgba(200,200,200,${Math.max(0, 0.35 - t * 0.2)})`; g.lineWidth = 3; g.filter = `blur(${2 * WA.SCALE}px)`;
        g.beginPath(); g.moveTo(cx, cy); for (let i = 1; i < 12; i++) g.lineTo(cx + Math.sin(i * 0.8 + t * 3) * 12 * i / 4, cy - i * 22 * Math.min(1, t * 2 + 0.3)); g.stroke(); g.restore();
      }
      darken(g, 0.25 * out);
    });
    plane(g, cam, 1, g => { cut(g, graded('stephen', 'cold'), 690, 1900, 1380, { ax: 0.55 }); });
    plane(g, cam, 1.15, g => {   // iron bars slam down at "jailed"
      const j = S.b('jailed') - 2 * F1, k = E.inQuad(span(lt, j, j + 4 * F1)); if (k <= 0) return;
      const bounce = lt > j + 4 * F1 ? Math.sin(span(lt, j + 4 * F1, j + 8 * F1) * Math.PI) * -14 : 0, oy = mix(-2000, 0, k) + bounce;
      for (let i = 0; i < 7; i++) { const x = -40 + i * 190; const gr = g.createLinearGradient(x - 20, 0, x + 20, 0);
        gr.addColorStop(0, '#0b0908'); gr.addColorStop(0.45, '#4a4440'); gr.addColorStop(0.6, '#1c1916'); gr.addColorStop(1, '#090807');
        g.fillStyle = gr; g.fillRect(x - 20, oy - 100, 40, 2200); }
      [760, 1560].forEach(y => { const gr = g.createLinearGradient(0, y - 18, 0, y + 18); gr.addColorStop(0, '#0b0908'); gr.addColorStop(0.4, '#4a4440'); gr.addColorStop(1, '#090807'); g.fillStyle = gr; g.fillRect(-200, oy + y - 18, W + 400, 36); });
    });
  },
  over(g, lt, S, cam) {
    withExit(g, cam, g => {
      label(g, 'DEPOSED', SAFE_L, 330, lt, S.b('deposed') + 1 * F1, { size: 66, align: 'left', colour: C.bone });
      label(g, 'JAILED', SAFE_L, 420, lt, S.b('jailed') + 1 * F1, { size: 66, align: 'left', colour: C.bone });
      const s = S.b('strangled') + 1 * F1;
      if (lt >= s) { const k = WA.pop(lt, s, 1.4, 6); g.save(); g.translate(SAFE_L + 205, 530); g.rotate(-6 * DEG); g.scale(k, k);
        textShadow(g, 0.7, 18, 6); g.fillStyle = C.crimson; g.fillRect(-215, -66, 430, 100); noShadow(g);
        g.strokeStyle = C.crimsonHi; g.lineWidth = 4; g.strokeRect(-207, -58, 414, 84); g.font = F.sc(70); g.letterSpacing = '3px'; g.fillStyle = C.bone; g.textAlign = 'center'; g.fillText('STRANGLED', 0, 6); g.restore(); }
      stamp(g, [{ text: 'SUMMER 897', at: S.b('summer') + 1 * F1 }], 540, 1290, lt, { size: 112, line: C.gold });
    });
  },
  caps: { y: [0.66, 0.73], x: [0.30, 0.70], hide: ['that summer.'] },   // SUMMER 897 stamp replaces it
});

// 24  s24_reburial — old St Peter's, warm gold; pallbearers carry the bier; the -30 rotation unwinds over 20 f.
shot('s24_reburial', {
  assets: { nave: P('peters_nave'), bearers: CU('cut_pallbearers') },
  cam(lt, S) {
    const c = camera(lt, S.D, { arrive: 0.3, arriveF: 90, drift: -0.02, py: 1100 });
    const k = E.expoOut(span(lt, 0, 20 * F1)); c.r = mix(-30, 0, k); c.s *= mix(1.12, 1, k); return c;
  },
  world(g, lt, S, cam) {
    plane(g, cam, 0.9, g => {
      plate(g, A.nave, { fx: 0.5, fy: 0.55, z: 1.08 });
      bokeh(g, lt, [[150, 800, 1.2], [260, 980, 0.8], [880, 760, 1.1], [960, 1010, 0.9], [420, 1080, 0.6], [690, 1060, 0.6], [80, 1180, 1.4], [1020, 1230, 1.3]], { alpha: 0.32, r: 34 });
      cone(g, 540, 1100, 520, 380, 0.25 * flicker(lt, 31));
    });
    plane(g, cam, 1.1, g => { const q = held(lt, 12), bob = Math.abs(Math.sin(q * 7)) * -6; cut(g, A.bearers, 540, 1660 + bob + lt * 12, 640 * (1 + lt * 0.015)); });
  },
  over(g, lt, S) {
    label(g, 'THEODORE II', 540, 400, lt, S.b('theodore') + 8 * F1, { size: 80, until: S.b('peters') });
    label(g, "ST PETER'S", 540, 400, lt, S.b('peters') + 1 * F1, { size: 80 });
  },
  caps: { y: [0.42, 0.56] },
});

// 25  s25_banned — the clean decree; the year ticks 897 -> 898; a wax seal presses down; BANNED.
shot('s25_banned', {
  assets: { desk: P('scriptorium_desk'), ms: CU('prop_charge_manuscript') },
  cam: (lt, S) => { const b = S.b('banned'); return camera(lt, S.D, { arrive: 0.12, arriveF: 50, drift: 0.03, shake: lt > b && lt < b + 3 * F1 ? 10 : 0 }); },
  world(g, lt, S, cam) {
    plane(g, cam, 0.85, g => { plate(g, A.desk, { fx: 0.6, fy: 0.65, z: 1.2 }); darken(g, 0.25); cone(g, 540, 1000, 680, 640, 0.3 * flicker(lt, 32)); });
    plane(g, cam, 1, g => {
      cut(g, A.ms, 540, 1250, 1120, { ay: 0.5, rot: -2, filter: 'brightness(0.86)' });
      const b = S.b('banned') - 3 * F1, k = E.inQuad(span(lt, b - 4 * F1, b)); if (lt < b - 4 * F1) return;
      const sc = mix(1.7, 1, k), x = 720, y = 1560;   // the seal
      g.save(); g.translate(x, y); g.scale(sc, sc); g.globalAlpha = mix(0.3, 1, k);
      g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 24 * WA.SCALE * sc; g.shadowOffsetY = 10 * WA.SCALE * sc;
      g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, r = 118 + (hash(i * 3.3) - 0.5) * 18; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      const gr = g.createRadialGradient(-30, -30, 10, 0, 0, 130); gr.addColorStop(0, '#9a2a22'); gr.addColorStop(1, '#4e1210'); g.fillStyle = gr; g.fill(); noShadow(g);
      g.strokeStyle = 'rgba(30,6,5,0.7)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 78, 0, TAU); g.stroke();
      g.fillStyle = 'rgba(30,6,5,0.75)'; g.fillRect(-9, -52, 18, 104); g.fillRect(-36, -22, 72, 16);   // a cross in the wax
      g.restore();
    });
  },
  over(g, lt, S) {
    odometer(g, ['897', '898'], 540, 300, lt, 2 * F1, 10 * F1, { size: 110, font: F.bold });
    big(g, 'BANNED.', 540, 600, lt, S.b('banned') - 1 * F1, { size: 240, under: C.gold });
  },
  caps: { y: [0.60, 0.70], x: [0.30, 0.55] },
});

// 26  s26_end — box collapse (18 f) of s25's last frame to a point, then the Wicked Ages end card. CTA plays dry.
shot('s26_end', {
  uses: ['s25_banned'],
  assets: {},
  caps: false,
  custom(ctx, lt, S, X) {
    const SC = WA.SCALE, cw = ctx.canvas.width, ch = ctx.canvas.height;
    if (!this.frozen) {   // s25's last frame, painted once
      const s25 = X.info('s25_banned'), c = WA.canvas(cw, ch), g = c.getContext('2d');
      X.paint(g, X.SHOTS.s25_banned, s25, s25.D - F1); this.frozen = c;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.black; ctx.fillRect(0, 0, cw, ch);
    ctx.setTransform(SC, 0, 0, SC, 0, 0);
    const k = span(lt, 0, 18 * F1);
    if (k < 1) {
      const bars = E.outCubic(span(k, 0, 0.45)), sc = mix(1, 0.0, E.strongIn(span(k, 0.25, 1)));
      const bw = W * mix(1, 0.62, bars) * Math.max(sc, 0.02) / Math.max(sc, 0.02);
      const fw = W * sc, fh = H * sc * mix(1, 0.56, bars);
      ctx.save(); ctx.translate(W / 2, H / 2);
      ctx.shadowColor = 'rgba(221,191,115,0.9)'; ctx.shadowBlur = 60 * SC * (0.4 + k);
      ctx.fillStyle = C.goldHi; ctx.fillRect(-fw / 2 - 6, -fh / 2 - 6, fw + 12, fh + 12); noShadow(ctx);
      ctx.beginPath(); ctx.rect(-fw / 2, -fh / 2, fw, fh); ctx.clip();
      ctx.drawImage(this.frozen, -fw / 2, -H * sc / 2, fw, H * sc);
      ctx.restore();
      // white bars entering top and bottom of the (shrinking) frame
      ctx.fillStyle = C.bone; const barH = (H * sc - fh) / 2;
      if (barH > 0.5) { ctx.fillRect(W / 2 - fw / 2, H / 2 - H * sc / 2, fw, barH); ctx.fillRect(W / 2 - fw / 2, H / 2 + fh / 2, fw, barH); }
      void bw;
    }
    // the point of light, then the end card
    const p = span(lt, 15 * F1, 24 * F1);
    if (p > 0 && p < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = mix(10, 520, E.outCubic(p)), a = 1 - p;
      const gr = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, r); gr.addColorStop(0, `rgba(255,240,210,${a})`); gr.addColorStop(1, 'rgba(255,240,210,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (lt >= 17 * F1) endCard(ctx, lt - 17 * F1, S);
    return null;
  },
});
function endCard(g, t, S) {
  const ek = E.expoOut(span(t, 0, 50 * F1)), fl = S.b('follow') - 17 * F1, wk = S.b('wicked') - 17 * F1;
  cone(g, 540, 640, 620, 560, 0.22 * ek);
  g.save(); g.globalAlpha = clamp(t / (4 * F1)); crest(g, 540, 640, 560 * mix(0.82, 1, ek), { glow: 0.6 * ek }); g.restore();
  // WICKED AGES wordmark in gold, letter-spaced
  if (t >= wk - 2 * F1) {
    const k = WA.pop(t, wk - 2 * F1, 0.86, 10);
    g.save(); g.font = F.bold(112); g.letterSpacing = '13px'; const w = g.measureText('WICKED AGES').width - 13;
    g.translate(540, 1000); g.scale(k, k); textShadow(g, 0.8, 24, 6); g.fillStyle = WA.goldFill(g, 0, 112); g.fillText('WICKED AGES', -w / 2, 0); g.restore();
  }
  // T15: "Follow" bleeding off the left edge, then "for more."
  if (t >= fl - 2 * F1) {
    const k = WA.pop(t, fl - 2 * F1, 0.8, 10);
    g.save(); g.font = F.boldIt(300); g.translate(-30, 1350); g.scale(k, k); textShadow(g, 0.85, 28, 8); g.fillStyle = C.bone; g.fillText('Follow', -40, 0); g.restore();
  }
  const fm = S.b('vo_end') - 17 * F1 - 0.9;
  if (t >= fm) { g.save(); g.font = F.cap(88); textShadow(g, 0.8, 18, 4); g.fillStyle = C.boneDim; g.textAlign = 'right'; g.fillText('for more.', SAFE_R, 1470); g.restore(); }
}
})();

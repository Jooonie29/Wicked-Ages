// Global-time V2 compositor (SHOT_DESIGN_V2.md §1.2, §1.3, §1.5, §1.9, §3.1–§3.2):
//   - Single continuous master page WA.runMaster() (+ ?shot= and ?perf=1 HUD) & s01..s26 stub WA.run()
//   - Unified monotonic velocity-matched boundary law (WA.P.BND b00..b25) — NEVER reverses velocity at cuts!
//   - Fixed 9-step pipeline: sets -> global fog -> global motes -> crossfaded grade/lumaBridge ->
//     0.25x/0.35x Q-buffer post -> ONE vignette -> 190x190 halftone -> fibre -> crisp sprite TYPE
//   - Zero accumulate(), zero mid-playback decode stalls
(function () {
'use strict';
const { TL, FPS, W, H, SCALE, E, DEG, clamp, mix, span, smooth, canvas, IMG, reset } = WA;
const P = WA.P, CAM = WA.CAM;
const SETS = [], BY = {}, SHOT = {};

TL.shots.forEach((s, i) => {
  const rec = { i, a: Math.round(s.a * FPS), b: Math.round(s.b * FPS), name: s.name };
  SHOT[s.name] = rec;
  const shortKey = s.name.split('_')[0];
  if (!SHOT[shortKey]) SHOT[shortKey] = rec;
});
const TOTALF = Math.round(TL.total * FPS);

// Index boundaries by incoming shot name and ordered list (honor any tuned cut overrides)
const BND_LIST = Object.entries(P.BND).map(([id, b]) => Object.assign({ id }, b)).sort((a, b) => a.cut - b.cut);
const BND_BY_TO = {};
BND_LIST.forEach(b => {
  BND_BY_TO[b.to] = b;
  const shortKey = b.to.split('_')[0];
  if (!BND_BY_TO[shortKey]) BND_BY_TO[shortKey] = b;
  const sh = SHOT[b.to];
  if (sh && b.cut !== sh.a) {
    sh.a = b.cut;
    if (sh.i > 0) SHOT[TL.shots[sh.i - 1].name].b = b.cut;
  }
});

const S = {
  f: n => SHOT[n].a,
  e: n => SHOT[n].b,
  b: n => TL.beats[n] * FPS,
  total: TOTALF,
  lt: (tg, n) => tg - SHOT[n].a,
  shotAt: tg => {
    const f = clamp(tg, 0, TOTALF - 0.001);
    for (let i = TL.shots.length - 1; i >= 0; i--) {
      const sh = SHOT[TL.shots[i].name];
      if (f >= sh.a) return sh;
    }
    return SHOT[TL.shots[0].name];
  },
  bnd: id => P.BND[id],
};
WA.S = S;

function set(name, def) {
  def.name = name;
  def.a = SHOT[def.shots[0]].a;
  def.b = SHOT[def.shots[def.shots.length - 1]].b;
  def.bndIn = BND_BY_TO[def.shots[0]] || null;
  def.keys = def.track(S);
  SETS.push(def);
  SETS.sort((x, y) => x.a - y.a);
  BY[name] = def;
}
const setAt = tg => { for (let i = SETS.length - 1; i >= 0; i--) if (tg >= SETS[i].a) return i; return 0; };

// ---------------------------------------------------------------- §3.1 Unified Monotonic Velocity-Matched Boundary Law
function overlapWindow(b) {
  if (!b || b.dev === 'internal' || b.dev === 'fogreveal') return [0, 0];
  if (b.dev === 'portal' || b.dev === 'crowdwipe' || b.dev === 'lightmatch' || b.dev === 'boxcollapse') {
    return [b.pre, b.N];
  }
  // Smoke push-through: 8-frame centered mist sweep inside peak blur/motion
  if (b.dev === 'smoke') return [Math.min(4, b.pre), Math.min(4, b.N)];
  // Optical focus / zoom / darkzoom cuts: silky 6-frame blend inside peak blur/dip
  if (b.dev === 'pushblur' || b.dev === 'blurpull' || b.dev === 'darkzoom') return [Math.min(3, b.pre), Math.min(3, b.N)];
  // Snappy whips (vwhip, rotwhip): crisp 4-frame blend inside peak directional/radial smear
  return [Math.min(2, b.pre), Math.min(2, b.N)];
}

function cover(rdeg, dx = 0, dy = 0) {
  const r = Math.abs(rdeg) * DEG;
  const rotC = r < 0.002 ? 1 : Math.max(1, (Math.cos(r) + (H / W) * Math.sin(r)) * 0.72);
  const shiftC = Math.max(1, (W / 2 + Math.abs(dx)) / 750, (H / 2 + Math.abs(dy)) / 1340);
  return rotC * shiftC;
}

// Compute exit kinematics for `b` at tg in [c - pre, c + oPost] (C1 continuous coast past cut, never freezes!)
function bndExitFx(b, tg) {
  if (!b || !b.pre || b.dev === 'internal' || b.dev === 'fogreveal') return null;
  const oPost = overlapWindow(b)[1];
  const u = tg - (b.cut - b.pre);
  if (u <= 0 || u > b.pre + oPost) return null;
  let fac, q;
  if (u <= b.pre) {
    q = u / b.pre;
    // p(u) = v_c * u^2 / (2 * pre) => dp/du = v_c * (u/pre) -> exactly v_c at cut!
    fac = (u * u) / (2 * b.pre);
  } else {
    // Coast forward smoothly at +v_c with gentle taper while fading out over oPost frames (exact C1 at cut!)
    const over = u - b.pre;
    const t = over / Math.max(1, oPost);
    fac = 0.5 * b.pre + over * (1 - 0.35 * t);
    q = 1;
  }
  const [vx, vy, vSpct, om] = b.v;
  const dx = vx * fac, dy = vy * fac, rot = om * fac;
  const sc = Math.exp((vSpct / 100) * fac) * cover(rot, dx, dy);
  const fx = { dx, dy, rot, scale: sc };
  const sig = (b.sigma || 0) * q * q;
  if (sig > 0.5) applySigma(fx, b.blurKind, sig, vx, vy);
  if (b.dip) fx.darkDip = mix(1, b.dip, smooth(0.15, 1, q));
  return fx;
}

// Compute enter kinematics for `b` at tg in [c - oPre, c + N) (C1 continuous glide before cut, never freezes!)
function bndEnterFx(b, tg) {
  if (!b || !b.N || b.dev === 'internal' || b.dev === 'fogreveal') return null;
  const oPre = overlapWindow(b)[0];
  const f = tg - b.cut;
  if (f < -oPre || f >= b.N) return null;
  let fac, r;
  if (f >= 0) {
    r = 1 - f / b.N;
    // p(f) = (-v_c * N / 2) * (1 - f/N)^2 => dp/df = +v_c * (1 - f/N) -> starts at EXACTLY +v_c, never reverses!
    fac = -0.5 * b.N * r * r;
  } else {
    // Extrapolate backward at +v_c with gentle taper so B enters already gliding smoothly into cut!
    const lead = -f;
    const t = lead / Math.max(1, oPre);
    fac = -0.5 * b.N - lead * (1 - 0.35 * t);
    r = 1;
  }
  const [vx, vy, vSpct, om] = b.v;
  const dx = vx * fac, dy = vy * fac, rot = om * fac;
  const sc = Math.exp((vSpct / 100) * fac) * cover(rot, dx, dy);
  const fx = { dx, dy, rot, scale: sc };
  const sig = (b.sigma || 0) * r * r;
  if (sig > 0.5) applySigma(fx, b.blurKind, sig, vx, vy);
  if (b.dip) fx.darkDip = mix(1, b.dip, smooth(0.15, 1, r));
  return fx;
}

// Subtle blur peak for internal boundaries inside a single set (keeps velocity-blur cohesive)
function internalBlurFx(d, tg) {
  let out = null;
  for (let k = 1; k < d.shots.length; k++) {
    const b = BND_BY_TO[d.shots[k]];
    if (!b || !b.sigma) continue;
    const dist = tg - b.cut;
    if (dist >= -b.pre && dist <= b.N) {
      const q = dist < 0 ? 1 + dist / (b.pre || 1) : 1 - dist / (b.N || 1);
      const sig = b.sigma * q * q;
      if (sig > 0.5) {
        out = out || {};
        applySigma(out, b.blurKind, sig, b.v[0], b.v[1]);
      }
    }
  }
  return out;
}

function applySigma(fx, kind, sig, vx, vy) {
  if (kind === 'gauss') fx.blur = (fx.blur || 0) + sig;
  else if (kind === 'dirX') fx.dirX = (fx.dirX || 0) + sig * (vx < 0 ? -1 : 1);
  else if (kind === 'dirY') fx.dirY = (fx.dirY || 0) + sig * (vy < 0 ? -1 : 1);
  else {
    fx.radial = (fx.radial || 0) + sig;
    // Pair radial zoom streaks with soft optical center rack-focus so centered subjects never ghost sharply!
    if (sig > 6) fx.blur = (fx.blur || 0) + Math.min(11, (sig - 6) * 0.90);
  }
}

function mergeFx(a, b) {
  if (!b) return a;
  const o = Object.assign({}, a);
  for (const k in b) {
    if (k === 'scale') o.scale = (o.scale || 1) * b.scale;
    else if (k === 'darkDip') o.darkDip = Math.min(o.darkDip ?? 1, b.darkDip);
    else o[k] = (o[k] || 0) + b[k];
  }
  return o;
}

function setFx(i, tg) {
  const d = SETS[i];
  let fx = {};
  if (d.bndIn) fx = mergeFx(fx, bndEnterFx(d.bndIn, tg));
  const nx = SETS[i + 1];
  if (nx && nx.bndIn) fx = mergeFx(fx, bndExitFx(nx.bndIn, tg));
  fx = mergeFx(fx, internalBlurFx(d, tg));
  if (d.fx) fx = mergeFx(fx, d.fx(tg, S));
  return fx;
}

// ---------------------------------------------------------------- §1.9 Smooth Look Crossfade & Luma Bridge
function gradeStateAt(tg) {
  const sh = S.shotAt(tg);
  const metaCur = P.SHOT_META[sh.name] || { look: 'warm', Y: 0.12 };
  const lookCur = P.GRADE.looks[metaCur.look] || P.GRADE.looks.warm;
  let lookA = metaCur.look, lookB = metaCur.look, mixK = 0;
  let fogWarm = lookCur.fogWarm, moteScale = lookCur.moteScale;
  let lumaMul = 1.0;

  // Cross-fade grade & target luma over [c - 6, c + 6] across every shot boundary
  const prevSh = sh.i > 0 ? SHOT[TL.shots[sh.i - 1].name] : null;
  const nextSh = sh.i + 1 < TL.shots.length ? SHOT[TL.shots[sh.i + 1].name] : null;

  if (prevSh && tg < sh.a + 6) {
    const k = clamp((tg - (sh.a - 6)) / 12);
    const metaP = P.SHOT_META[prevSh.name] || metaCur;
    const lookP = P.GRADE.looks[metaP.look] || lookCur;
    lookA = metaP.look; lookB = metaCur.look; mixK = k;
    fogWarm = mix(lookP.fogWarm, lookCur.fogWarm, k);
    moteScale = mix(lookP.moteScale, lookCur.moteScale, k);
  } else if (nextSh && tg >= nextSh.a - 6) {
    const k = clamp((tg - (nextSh.a - 6)) / 12);
    const metaN = P.SHOT_META[nextSh.name] || metaCur;
    const lookN = P.GRADE.looks[metaN.look] || lookCur;
    lookA = metaCur.look; lookB = metaN.look; mixK = k;
    fogWarm = mix(lookCur.fogWarm, lookN.fogWarm, k);
    moteScale = mix(lookCur.moteScale, lookN.moteScale, k);
  }

  // Opening b00 reveal fade-in (f0..f8, no flash)
  if (tg < 8) lumaMul *= mix(0.28, 1.0, smooth(0, 8, tg));
  return { lookA, lookB, mixK, fogWarm, moteScale, lumaMul };
}

// ---------------------------------------------------------------- §1.5 Q-buffer Post (0.25x blur, 0.35x smearM — ZERO accumulate!)
let cv, ctx, LA, LB, Q1, Q2, M1;
const Q_SCALE = 0.25;   // 270x480 at scale=1
const M_SCALE = 0.35;   // 378x672 at scale=1

function guard(d, c, fx) {
  const B = d.bounds; if (!B) return c;
  const sf = fx.scale || 1;
  const r = Math.abs((c.r + (fx.rot || 0)) * DEG), cs = Math.abs(Math.cos(r)), sn = Math.abs(Math.sin(r));
  const hw = (B[2] - B[0]) / 2, hh = (B[3] - B[1]) / 2;
  const mx = (B[0] + B[2]) / 2 - W / 2, my = (B[1] + B[3]) / 2 - H / 2;
  const need = Math.max((W / 2 * cs + H / 2 * sn) / hw, (W / 2 * sn + H / 2 * cs) / hh) / sf;
  if (c.s < need) c.s = need;
  const ex = (W / 2 * cs + H / 2 * sn) / (c.s * sf), ey = (W / 2 * sn + H / 2 * cs) / (c.s * sf);
  c.x = clamp(c.x, mx - Math.max(0, hw - ex), mx + Math.max(0, hw - ex));
  c.y = clamp(c.y, my - Math.max(0, hh - ey), my + Math.max(0, hh - ey));
  return c;
}
function camFor(d, tg, fx) {
  const c = guard(d, CAM.track(d.keys, tg, d.camOpts), fx);
  c.fx = fx; c.tg = tg;
  return c;
}

// Gaussian blur on 0.25x Q-buffer (the ONLY ctx.filter in frame code — runs on 130k px instead of 2M!)
function blurPass(src, sigmaFull) {
  const qw = Q1.width, qh = Q1.height;
  const qg = Q1.getContext('2d'), q2g = Q2.getContext('2d');
  reset(qg, '#000'); qg.drawImage(src, 0, 0, qw, qh);
  reset(q2g, '#000');
  q2g.filter = `blur(${(sigmaFull * SCALE * Q_SCALE).toFixed(2)}px)`;
  q2g.drawImage(Q1, 0, 0);
  q2g.filter = 'none';
  return Q2;
}

// 6-sample radial or directional blur on 0.25x Q-buffer (< 0.7 ms!)
function accumQ(src, n, xf) {
  const qw = Q1.width, qh = Q1.height;
  const qg = Q1.getContext('2d'), q2g = Q2.getContext('2d');
  reset(qg, '#000'); qg.drawImage(src, 0, 0, qw, qh);
  reset(q2g, '#000');
  for (let i = 0; i < n; i++) {
    q2g.globalAlpha = 1 / (i + 1);
    q2g.setTransform(1, 0, 0, 1, 0, 0);
    xf(q2g, i / (n - 1 || 1) - 0.5, qw, qh);
    q2g.drawImage(Q1, 0, 0);
  }
  q2g.setTransform(1, 0, 0, 1, 0, 0); q2g.globalAlpha = 1;
  return Q2;
}

// §1.5 smearM: 4-sample trail on 0.35x M1 buffer from camera velocity delta
function smearM(src, vx, vy, dZ, dRot, amount) {
  const mw = M1.width, mh = M1.height, mg = M1.getContext('2d');
  const cx = mw / 2, cy = mh / 2;
  mg.setTransform(1, 0, 0, 1, 0, 0); mg.globalAlpha = 1; mg.clearRect(0, 0, mw, mh);
  for (let i = 0; i < 4; i++) {
    const k = i / 3;
    mg.globalAlpha = 1 / (i + 1);
    mg.save();
    mg.translate(cx, cy);
    mg.rotate(dRot * k * DEG);
    mg.scale(1 + dZ * k, 1 + dZ * k);
    mg.translate(-cx + vx * k * SCALE * M_SCALE, -cy + vy * k * SCALE * M_SCALE);
    mg.drawImage(src, 0, 0, mw, mh);
    mg.restore();
  }
  mg.globalAlpha = 1;
  const g = src.getContext('2d');
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(amount, 0, 0.92);
  g.drawImage(M1, 0, 0, src.width, src.height);
  g.restore();
}

function postLayer(L, fx, dCam) {
  const g = L.getContext('2d');
  // 1) Camera velocity smear (skipped below threshold!)
  if (dCam && !(fx.radial > 5 || Math.abs(fx.dirX || 0) > 5 || Math.abs(fx.dirY || 0) > 5)) {
    const { vx, vy, dZ, dRot } = dCam;
    const speed = Math.hypot(vx, vy);
    if (speed > P.CAM.mbMinPx || Math.abs(dZ) > P.CAM.mbMinZ || Math.abs(dRot) > P.CAM.mbMinRot) {
      const amt = clamp(Math.max(speed / 28, Math.abs(dZ) / 0.04, Math.abs(dRot) / 3.5), 0.15, 0.78);
      smearM(L, clamp(vx, -55, 55), clamp(vy, -55, 55), clamp(dZ, -0.08, 0.08), clamp(dRot, -5, 5), amt);
    }
  }
  // 2) Device radial blur on 0.25x Q-buffer
  if ((fx.radial || 0) > 0.8) {
    const s = (fx.radial * SCALE) / (H * SCALE * 0.5);
    const out = accumQ(L, 6, (q, u, qw, qh) => {
      const k = 1 + s * 1.65 * (u + 0.5);
      q.setTransform(k, 0, 0, k, (qw - qw * k) / 2, (qh - qh * k) / 2);
    });
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(fx.radial / 14, 0.25, 0.95);
    g.drawImage(out, 0, 0, L.width, L.height); g.restore();
  }
  // 3) Device directional blur on 0.25x Q-buffer (with tiny edge bleed so shifts never pull dark borders inward!)
  if (Math.abs(fx.dirX || 0) > 0.8 || Math.abs(fx.dirY || 0) > 0.8) {
    const dx = (fx.dirX || 0) * SCALE * Q_SCALE * 1.9;
    const dy = (fx.dirY || 0) * SCALE * Q_SCALE * 1.9;
    const mag = Math.hypot(fx.dirX || 0, fx.dirY || 0);
    const sx = 1 + (Math.abs(dx) + 2) / Math.max(1, Q1.width);
    const sy = 1 + (Math.abs(dy) + 2) / Math.max(1, Q1.height);
    const out = accumQ(L, 6, (q, u, qw, qh) => q.setTransform(sx, 0, 0, sy, (qw - qw * sx) / 2 + dx * u, (qh - qh * sy) / 2 + dy * u));
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(mag / 14, 0.25, 0.95);
    g.drawImage(out, 0, 0, L.width, L.height); g.restore();
  }
  // 4) Gaussian blur on 0.25x Q-buffer
  if ((fx.blur || 0) > 0.6) {
    const out = blurPass(L, fx.blur);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(fx.blur / 8, 0.25, 1);
    g.drawImage(out, 0, 0, L.width, L.height); g.restore();
  }
}

function drawSetTo(L, i, tg) {
  const d = SETS[i];
  const fx = setFx(i, tg);
  const cam = camFor(d, tg, fx);
  const g = L.getContext('2d');
  reset(g, d.bg || '#0d0a08');
  g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  d.draw(g, tg, cam, S);

  // Estimate frame-to-frame screen-space velocity for smearM
  let dCam = null;
  if (d.mb !== false) {
    const fxp = setFx(i, tg - 1);
    const camp = camFor(d, tg - 1, fxp);
    const sCur = cam.s * (fx.scale || 1), sPre = camp.s * (fxp.scale || 1);
    dCam = {
      vx: -((cam.x - camp.x) * sCur) + ((fx.dx || 0) - (fxp.dx || 0)),
      vy: -((cam.y - camp.y) * sCur) + ((fx.dy || 0) - (fxp.dy || 0)),
      dZ: (sCur - sPre) / Math.max(0.1, sPre),
      dRot: (cam.r + (fx.rot || 0)) - (camp.r + (fxp.rot || 0)),
    };
  }
  postLayer(L, fx, dCam);
  return { cam, fx, d };
}

// ---------------------------------------------------------------- Overlap Blends (continuous, zero hard rectangles!)
function blendSets(b, p, A, B, tg) {
  const g = ctx; reset(g);
  const dev = b.dev;

  // Smoke push-through: tight dissolve under peak dark mist veil so incoming & outgoing scenes never ghost transparently!
  if (dev === 'smoke') {
    const k = smooth(0.30, 0.70, p);
    g.drawImage(LA, 0, 0);
    if (k > 0.005) { g.globalAlpha = k; g.drawImage(LB, 0, 0); g.globalAlpha = 1; }
    const cov = Math.sin(clamp(p) * Math.PI);
    if (cov > 0.02) {
      g.save(); g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      // Soft dark smoke shadow depth + pre-feathered look-tinted billowing fog sweep across the cut midpoint
      g.fillStyle = `rgba(8,6,5,${clamp(cov * cov * 0.48, 0, 0.48)})`;
      g.fillRect(0, 0, W, H);
      const gr = gradeStateAt(tg);
      const mist = (WA.K && WA.K.fogPlate) ? WA.K.fogPlate('fogBillow', gr.fogWarm >= 0.45) : WA.IMG.fogBillow;
      if (mist) {
        g.globalCompositeOperation = 'screen';
        g.globalAlpha = clamp(cov * 0.44, 0, 0.46);
        const dir = (b.v && b.v[0] < 0) ? -1 : 1;
        const sx = dir * mix(-160, 160, p);
        const sc = mix(1.04, 1.24, cov);
        const dw = W * 1.55 * sc, dh = H * 1.22 * sc;
        g.drawImage(mist, (W - dw) * 0.5 + sx, (H - dh) * 0.5, dw, dh);
      }
      g.restore();
    }
    return;
  }

  // Standard velocity-matched transitions: smooth cross-dissolve inside peak smear / dark dip!
  if (dev === 'pushblur' || dev === 'blurpull' || dev === 'rotwhip' || dev === 'vwhip' || dev === 'darkzoom') {
    const k = (dev === 'vwhip' || dev === 'rotwhip') ? smooth(0.25, 0.75, p) : smooth(0.15, 0.85, p);
    g.drawImage(LA, 0, 0);
    if (k > 0.005) { g.globalAlpha = k; g.drawImage(LB, 0, 0); g.globalAlpha = 1; }
    return;
  }

  // §3.2 b09 portal: feathered circular iris (NO hard rectangle!) + fog_billow covers the swap
  if (dev === 'portal') {
    g.drawImage(LA, 0, 0);
    const an = (A.d.anchor && A.d.anchor.portal) || [540, 740];
    const [sx, sy] = CAM.toScreen(A.cam, an[0], an[1]);
    const cx = mix(sx, W / 2, smooth(0.35, 1, p)), cy = mix(sy, H / 2, smooth(0.35, 1, p));
    const rad = mix(36, 1380, E.expoIn(p));
    // Soft feathered circular mask on LB via Q1/composite? Fast native arc + radial edge halo!
    const tmpC = WA.CACHE._portalBuf || (WA.CACHE._portalBuf = canvas(LB.width, LB.height));
    if (tmpC.width !== LB.width || tmpC.height !== LB.height) { tmpC.width = LB.width; tmpC.height = LB.height; }
    const pg = tmpC.getContext('2d');
    reset(pg); pg.drawImage(LB, 0, 0);
    pg.globalCompositeOperation = 'destination-in';
    const gr = pg.createRadialGradient(cx * SCALE, cy * SCALE, Math.max(1, rad * 0.62 * SCALE), cx * SCALE, cy * SCALE, Math.max(2, rad * SCALE));
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.75, 'rgba(0,0,0,0.88)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    pg.fillStyle = gr; pg.fillRect(0, 0, tmpC.width, tmpC.height);
    pg.globalCompositeOperation = 'source-over';
    g.drawImage(tmpC, 0, 0);
    // Warm feathered rim glow around expanding portal (radial only, subtle so no luma spike!)
    const glow = Math.sin(clamp(p) * Math.PI);
    g.save(); g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    WA.K.lightWash(g, cx, cy, Math.max(220, rad * 0.85), 'warm', glow * 0.16);
    g.restore();
    return;
  }

  // §3.2 b22 crowdwipe: near-black (0.10) fg_crowd_backs silhouette sweeps right->left covering full frame at cut!
  if (dev === 'crowdwipe') {
    g.drawImage(p < 0.5 ? LA : LB, 0, 0);
    const sil = WA.K.darkSil('fgCrowd', 7);
    const xSweep = mix(W + 580, -580, E.inOut(p));
    const cov = Math.sin(clamp(p) * Math.PI);
    g.save(); g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    if (sil) {
      WA.cut(g, sil, xSweep, H + 120, 2180, { shadow: false, alpha: 0.98 });
      WA.cut(g, sil, xSweep + 480, H + 180, 2060, { shadow: false, alpha: 0.96, flip: true });
    }
    // Deep black-on-black curtain at exact cut frame (Y ≈ 0.04)
    g.fillStyle = `rgba(6,5,5,${clamp(cov * cov * 0.94, 0, 0.94)})`;
    g.fillRect(0, 0, W, H);
    g.restore();
    return;
  }

  // §3.2 b24 lightmatch: stained-window shaft (720, 520, -28°) shared identically on both sides!
  if (dev === 'lightmatch') {
    const k = smooth(0.18, 0.82, p);
    g.drawImage(LA, 0, 0);
    if (k > 0.005) { g.globalAlpha = k; g.drawImage(LB, 0, 0); g.globalAlpha = 1; }
    const fl = Math.sin(clamp(p) * Math.PI);
    g.save(); g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    WA.K.lightShaft(g, 720, 520, -28, 280 + fl * 90, 1420, 0.34 * fl, 'warm');
    WA.K.lightWash(g, 720, 520, 620, 'warm', 0.24 * fl);
    g.restore();
    return;
  }

  // §3.2 b25 boxcollapse: s25 decree frame collapses cleanly into center (540, 960) right on f1671 SFX implosion, s26 opens behind
  if (dev === 'boxcollapse') {
    g.drawImage(LB, 0, 0);
    const n = b.pre + b.N, f = p * n, split = n * 0.62;
    if (f < split) {
      const k = E.easeIn(f / split);
      const sw = mix(W, 24, k), sh = mix(H, 24, k);
      g.save(); g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      g.globalAlpha = 1 - k * 0.25;
      g.drawImage(LA, 0, 0, LA.width, LA.height, W / 2 - sw / 2, H / 2 - sh / 2, sw, sh);
      g.strokeStyle = `rgba(236,228,212,${0.85 * (1 - k * 0.3)})`; g.lineWidth = 3;
      g.strokeRect(W / 2 - sw / 2, H / 2 - sh / 2, sw, sh);
      g.restore();
    } else {
      const q = clamp((f - split) / Math.max(1, n - split));
      const a = Math.sin(q * Math.PI);
      g.save(); g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      WA.K.pinGlint(g, W / 2, H / 2, 136 * (0.6 + 0.6 * a), a * 0.92, true);
      g.restore();
    }
    return;
  }

  g.drawImage(p < 0.5 ? LA : LB, 0, 0);
}

// ---------------------------------------------------------------- §1.3 Fixed 9-Step Frame Pipeline
const PERF_HUD = WA.params.get('perf') === '1';

function frameAt(tg) {
  const t0 = performance.now();
  const i = setAt(tg), d = SETS[i], nx = SETS[i + 1];

  // Determine overlap window for inter-set boundary (uses module-scope overlapWindow)
  let A, B = null, p = 0, bnd = null, dom;

  if (nx && nx.bndIn) {
    const [oPre, oPost] = overlapWindow(nx.bndIn);
    if (oPre > 0 && tg >= nx.a - oPre) {
      bnd = nx.bndIn; p = clamp((tg - (bnd.cut - oPre)) / (oPre + oPost));
      A = drawSetTo(LA, i, tg); B = drawSetTo(LB, i + 1, tg);
    }
  }
  if (!B && d.bndIn && i > 0) {
    const [oPre, oPost] = overlapWindow(d.bndIn);
    if (oPost > 0 && tg < d.a + oPost) {
      bnd = d.bndIn; p = clamp((tg - (bnd.cut - oPre)) / (oPre + oPost));
      A = drawSetTo(LA, i - 1, tg); B = drawSetTo(LB, i, tg);
    }
  }
  if (!B) A = drawSetTo(LA, i, tg);
  const tSet = performance.now();

  // Step 1 finish: compose set A/B onto main canvas
  if (B) {
    blendSets(bnd, p, A, B, tg);
    dom = p < 0.5 ? A : B;
  } else {
    reset(ctx); ctx.drawImage(LA, 0, 0); dom = A;
  }

  // Step 2 & 3: Global continuous fog stack (§2.3) + 90 persistent motes (§1.9)
  const gr = gradeStateAt(tg);
  const darkDip = Math.min(A.fx.darkDip ?? 1, B ? (B.fx.darkDip ?? 1) : 1);
  const activeRot = (dom.fx && dom.fx.rot) || 0;
  ctx.save(); ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  WA.K.fogAt(ctx, tg, gr.fogWarm);
  WA.K.globalMotes(ctx, tg, gr.moteScale, activeRot);
  ctx.restore();
  const tFog = performance.now();

  // Step 4: Smooth cross-faded grade + lumaBridge + darkzoom dip
  WA.TEX.tone(ctx, gr.lookA, gr.lookB, gr.mixK, gr.lumaMul * darkDip);
  const tGrade = performance.now();

  // Steps 6–8: ONE uniform vignette -> 190x190 45° halftone -> sparse paper fibre (BEFORE TYPE!)
  WA.TEX.overlay(ctx);
  const tOv = performance.now();

  // Step 9: Crisp pre-baked sprite TYPE (captions & titles drawn AFTER halftone, always upright & never tilted on whips!)
  ctx.save(); ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  if (WA.TYPE && WA.TYPE.drawAll) WA.TYPE.drawAll(ctx, tg, dom.cam, S);
  if (dom.d.type) dom.d.type(ctx, tg, dom.cam, S);
  ctx.restore();
  const tEnd = performance.now();

  const perf = {
    tg: Math.round(tg),
    set: +(tSet - t0).toFixed(2),
    fog: +(tFog - tSet).toFixed(2),
    grade: +(tGrade - tFog).toFixed(2),
    overlay: +(tOv - tGrade).toFixed(2),
    type: +(tEnd - tOv).toFixed(2),
    total: +(tEnd - t0).toFixed(2),
  };
  window.__LAST_PERF = perf;

  if (PERF_HUD) {
    ctx.save(); ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(16, 16, 460, 44);
    ctx.fillStyle = perf.total <= 12 ? '#8ef09a' : '#ff6b6b';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`f${perf.tg} ${perf.total}ms (s:${perf.set} f:${perf.fog} o:${perf.overlay} t:${perf.type})`, 28, 45);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- Boot & PreloadAll (ZERO decode hitches!)
function boot(lo, hi, duration, baseFrame, events) {
  cv = document.querySelector('#c');
  ctx = cv.getContext('2d', { alpha: false });
  cv.width = Math.round(W * SCALE / 2) * 2;
  cv.height = Math.round(H * SCALE / 2) * 2;
  LA = canvas(cv.width, cv.height);
  LB = canvas(cv.width, cv.height);
  Q1 = canvas(Math.max(8, Math.round(cv.width * Q_SCALE)), Math.max(8, Math.round(cv.height * Q_SCALE)));
  Q2 = canvas(Q1.width, Q1.height);
  M1 = canvas(Math.max(8, Math.round(cv.width * M_SCALE)), Math.max(8, Math.round(cv.height * M_SCALE)));

  window.TOTAL = duration;
  window.EVENTS = events;

  // Gather ALL required assets upfront (fog stack + 1:1 halftone paper + active sets)
  const need = Object.assign({ halftonePaper: 'fx/halftone_paper.jpg' }, P.FOG.assets);
  const used = SETS.filter(d => d.b > lo && d.a < hi);
  used.forEach(d => Object.assign(need, d.assets || {}));

  window.ready = Promise.all([
    ...WA.PRELOAD_FONTS.map(f => document.fonts.load(f).catch(() => {})),
    ...Object.entries(need).map(([k, path]) => WA.loadImage(k, path).catch(e => console.warn(e.message))),
  ]).then(() => {
    // 1) Optimize & pattern-bake cut-outs once in ready (keep halftonePaper at native 1080x1920 so dots stay razor-sharp!)
    Object.entries(need).forEach(([k, path]) => {
      if (k === 'halftonePaper') return;
      if (/^(cutouts|props)\//.test(path) && !/fg_|rubble|bars|chain/.test(path) && !/^fg/.test(k)) {
        WA.TEX.bake(k);
      } else if (/^fx\/fog_/.test(path)) {
        WA.TEX.optimizeImage(k, 1120);
      } else {
        WA.TEX.optimizeImage(k, 1680);
      }
    });
    // 2) Init cinema micro-grain tile, vignette, and reusable FX sprites
    WA.TEX.init();
    WA.K.initSprites();
    // 3) Pre-bake all caption & title sprites once in ready (ZERO per-frame fillText / ctx.filter!)
    if (WA.TYPE && WA.TYPE.init) WA.TYPE.init();
    // 4) Run every set's prepare() once in ready
    used.forEach(d => d.prepare && d.prepare(IMG, S));
    // 5) Touch every decoded texture once on a tiny 16x16 canvas so GPU uploads happen in ready (ZERO first-frame hitches!)
    const warm = canvas(16, 16), wg = warm.getContext('2d');
    Object.values(IMG).forEach(im => { try { wg.drawImage(im, 0, 0, 16, 16); } catch (e) {} });
    Object.values(WA.CACHE).forEach(im => { if (im && im.width) try { wg.drawImage(im, 0, 0, 16, 16); } catch (e) {} });

    const prm = WA.params;
    if (prm.has('t') || window.top !== window) {
      render(parseFloat(prm.get('t') || '0'));
    } else {
      const t0 = performance.now();
      requestAnimationFrame(function loop() {
        render(((performance.now() - t0) / 1000) % duration);
        requestAnimationFrame(loop);
      });
    }
    return true;
  });

  function render(t) {
    frameAt(baseFrame + Math.min(Math.max(0, t), duration - 1e-6) * FPS);
  }
  window.renderAt = render;
}

// Individual shot stub runner (s01..s26.html for `motlab stills`)
function run(shotName) {
  const sh = SHOT[shotName]; if (!sh) throw new Error('no shot ' + shotName);
  boot(sh.a - 16, sh.b + 16, (sh.b - sh.a) / FPS, sh.a, [{ name: shotName, t: 0 }]);
}

// §1.2 Single continuous master page runner (ZERO iframe swaps in motlab viewer + ?shot= support!)
function runMaster() {
  const qShot = WA.params.get('shot');
  if (qShot && SHOT[qShot]) {
    const sh = SHOT[qShot];
    boot(-16, TOTALF + 16, (sh.b - sh.a) / FPS, sh.a, [{ name: sh.name, t: 0 }]);
    return;
  }
  const evs = TL.shots.map(s => ({ name: s.name, t: s.a }));
  boot(-16, TOTALF + 16, TL.total, 0, evs);
}

Object.assign(WA, { set, SETS, BY, SHOT, frameAt, run, runMaster });
})();

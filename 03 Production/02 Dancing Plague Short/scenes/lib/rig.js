// V2 Articulated 12-fps Rig Engine, Pre-Baked Crowd Sprite Bank, Stage Slicer & Loupe Helper.
//   - Always draws body & cropped parts by RIG_META box proportions (never natural image pixels, since TEX.bake caps at 1680 px).
//   - ZERO per-frame ctx.filter: all crowd rack-focus tiers (sharp/dim/far/cold) and dust puff sprites are baked once in prepare().
(function () {
'use strict';
const { FPS, E, DEG, TAU, clamp, mix, span, hash, noise, h12, sin12, noise12, canvas, IMG, CACHE } = WA;
const K = WA.K;

function metaOf(name) {
  return (window.RIG_META && window.RIG_META[name]) || null;
}

// Return { key: assetPath } map for any list of rigs (handles `stage` which has no body).
function rigAssets(names) {
  const out = {};
  (names || []).forEach(name => {
    const m = metaOf(name);
    if (!m) return;
    if (m.body) out[`rig_${name}_body`] = m.body;
    if (m.parts) {
      for (const [pn, pm] of Object.entries(m.parts)) {
        if (pm && pm.file) out[`rig_${name}_${pn}`] = pm.file;
      }
    }
  });
  return out;
}

// Pre-bake WA.graded() for a rig's body + all parts ONCE inside prepare().
function prebakeRigGrade(name, grade = 'cold') {
  const m = metaOf(name);
  if (!m) return;
  if (m.body && IMG[`rig_${name}_body`]) WA.graded(`rig_${name}_body`, grade);
  if (m.parts) {
    for (const pn of Object.keys(m.parts)) {
      const k = `rig_${name}_${pn}`;
      if (IMG[k]) WA.graded(k, grade);
    }
  }
}

// Pre-baked cobble dust puff sprite (zero per-frame radial gradient allocation).
function getDustSprite() {
  if (CACHE._dustPuff) return CACHE._dustPuff;
  const c = canvas(160, 96), g = c.getContext('2d');
  g.save();
  g.translate(80, 48);
  g.scale(1, 0.56);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 76);
  gr.addColorStop(0, 'rgba(198,176,142,0.58)');
  gr.addColorStop(0.45, 'rgba(156,136,108,0.28)');
  gr.addColorStop(1, 'rgba(120,104,84,0)');
  g.fillStyle = gr;
  g.beginPath(); g.arc(0, 0, 76, 0, TAU); g.fill();
  g.restore();
  return (CACHE._dustPuff = c);
}

function dustPuff(g, x, y, r = 90, alpha = 0.45) {
  if (alpha <= 0.01 || r <= 1) return;
  const sp = getDustSprite();
  g.save();
  g.globalAlpha *= clamp(alpha, 0, 1);
  g.drawImage(sp, x - r, y - r * 0.56, r * 2, r * 1.12);
  g.restore();
}

// ---------------------------------------------------------------- Live 12-fps Articulated Rig Drawer
// cfg: { x, y, h, flip=false, rot=0, alpha=1, shadow=true, rim=null, grade=null, ax=0.5, ay=1, redShoes=0 }
function drawRig(g, name, cfg, poseOrFn, tg, hooks) {
  const m = metaOf(name);
  if (!m || !m.order) return null;
  const {
    x, y, h, flip = false, rot = 0, alpha = 1, shadow = true,
    rim = null, grade = null, ax = 0.5, ay = 1, redShoes = 0,
  } = cfg;
  if (alpha <= 0.005) return null;

  const sc = h / m.h;
  const FW = m.w * sc;
  const FH = h;
  const t = h12(tg);
  const P = typeof poseOrFn === 'function' ? (poseOrFn(t, tg) || {}) : (poseOrFn || {});
  const bdx = (P.body && P.body.dx) || 0;
  const bdy = (P.body && P.body.dy) || 0;
  const brot = (P.body && P.body.rot) || 0;
  const partsPose = P.parts || P;
  const getImg = k => (grade && IMG[k]) ? WA.graded(k, grade) : IMG[k];

  if (shadow) K.contactShadow(g, x, y - 6, FW * 0.72, 0.62 * alpha);

  g.save();
  g.translate(x + bdx, y + bdy);
  // Rotate body about mid-hip pivot so torso leans organically while feet stay near ground
  const hipY = (0.52 - ay) * FH;
  if (rot || brot) {
    g.translate(0, hipY);
    g.rotate((rot + brot) * DEG);
    g.translate(0, -hipY);
  }
  if (flip) g.scale(-1, 1);
  g.globalAlpha *= alpha;

  const ox = -ax * FW;
  const oy = -ay * FH;

  for (let i = 0; i < m.order.length; i++) {
    const ln = m.order[i];
    if (ln === 'body') {
      const bKey = `rig_${name}_body`;
      const bim = getImg(bKey);
      if (bim) {
        g.drawImage(bim, ox, oy, FW, FH);
        if (rim) {
          const rimIm = K.rimLight(bKey, rim !== 'cool');
          if (rimIm) {
            g.save(); g.globalCompositeOperation = 'lighter';
            g.drawImage(rimIm, ox, oy, FW, FH);
            g.restore();
          }
        }
      }
      continue;
    }
    const pm = m.parts[ln];
    if (!pm) continue;
    const pv = partsPose[ln];
    if (pv && pv.hidden) continue;
    const pKey = `rig_${name}_${ln}`;
    const pim = getImg(pKey);
    if (!pim) continue;

    const pRot = typeof pv === 'number' ? pv : ((pv && pv.rot) || 0);
    const pDx = (pv && pv.dx) || 0;
    const pDy = (pv && pv.dy) || 0;
    const pAlpha = (pv && pv.alpha !== undefined) ? pv.alpha : 1;

    const px = (pm.pivot[0] - ax) * FW;
    const py = (pm.pivot[1] - ay) * FH;
    const rx = (pm.box[0] - ax) * FW;
    const ry = (pm.box[1] - ay) * FH;
    const rw = pm.box[2] * FW;
    const rh = pm.box[3] * FH;

    g.save();
    g.globalAlpha *= pAlpha;
    g.translate(px + pDx, py + pDy);
    if (pRot) g.rotate(pRot * DEG);
    g.translate(-px, -py);
    g.drawImage(pim, rx, ry, rw, rh);

    // Optional S18 crimson red-shoe overlay attached to foot/leg ends!
    if (redShoes > 0.01 && IMG.redShoe && (ln === 'foot_l' || ln === 'foot_r' || ln === 'leg_l' || ln === 'leg_r')) {
      const isLeft = ln.endsWith('_l');
      const shoeW = FW * 0.27;
      const shoeH = shoeW * (IMG.redShoe.height / Math.max(1, IMG.redShoe.width));
      const sx = isLeft ? (rx + rw * 0.44) : (rx + rw * 0.56);
      const sy = ry + rh - shoeH * 0.46;
      g.save();
      g.globalAlpha *= clamp(redShoes, 0, 1);
      g.translate(sx, sy);
      if (isLeft) g.scale(-1, 1);
      g.drawImage(IMG.redShoe, -shoeW * 0.5, -shoeH * 0.5, shoeW, shoeH);
      g.restore();
    }
    g.restore();
  }

  g.restore();

  const info = { x: x + ox + bdx, y: y + oy + bdy, w: FW, h: FH, s: sc, pose: P };
  if (hooks && hooks.after) hooks.after(P, t, info);
  return info;
}

// ---------------------------------------------------------------- 6-Key Dance Pose Tables (PLAN §0.5)
// Moderate joint-safe angles: arms [-7..+15 deg], legs [-5..+6.5 deg], head [-4..+4 deg], skirt [-3..+3 deg]
const T_BDY   = [0, -14, -24, -14, 0, 5];
const T_BROT  = [-2.0, -0.9, 0.2, 2.0, 0.9, -0.2];
const T_ARM   = [15.0, 8.0, -1.0, -7.0, -1.0, 8.0];
const T_HEAD  = [-4.0, -1.8, 0.3, 4.0, 1.8, -0.3];
const T_SKIRT = [3.2, 1.4, -0.8, -3.2, -1.4, 0.8];
const T_FOOT  = [0, -18, -32, -16, 0, 0];
const T_LEGR  = [6.5, 3.0, -0.5, -5.0, -1.8, 3.0];
const T_LEGDY = [0, -10, -18, -9, 0, 0];

function poseForKey(name, k, frenzy = 1, h = 1000) {
  const kk = ((k % 6) + 6) % 6;
  const k3 = (kk + 3) % 6;
  const klag = (kk + 5) % 6;
  const s = (h / 1000) * frenzy;
  const parts = {
    head:  { rot: T_HEAD[klag] * frenzy },
    arm_l: { rot: T_ARM[kk] * frenzy },
    arm_r: { rot: -T_ARM[k3] * frenzy },
  };
  if (name === 'troffea' || name === 'dancer_b') {
    parts.skirt  = { rot: T_SKIRT[klag] * frenzy };
    parts.foot_l = { dy: T_FOOT[kk] * s };
    parts.foot_r = { dy: T_FOOT[k3] * s };
  } else if (name === 'dancer_a' || name === 'dancer_c') {
    parts.leg_l = { rot: T_LEGR[kk] * frenzy, dy: T_LEGDY[kk] * s };
    parts.leg_r = { rot: -T_LEGR[k3] * frenzy, dy: T_LEGDY[k3] * s };
  }
  return {
    k: kk,
    stompL: kk === 0 && frenzy > 0.22,
    stompR: kk === 3 && frenzy > 0.22,
    body: { dx: 0, dy: T_BDY[kk] * s, rot: T_BROT[kk] * frenzy },
    parts,
  };
}

function dancePose(name, tg, opts = {}) {
  const {
    frenzy = 1, phase = 0, rate = 1, h = 1000,
    holdJerk = true, walk = false, sag = false, freezeKey = null,
  } = opts;
  const t12 = Math.floor(tg * 0.4 * rate + 1e-6);

  if (sag) {
    const sw = Math.sin((t12 * 0.16) + phase);
    const sc = h / 1000;
    return {
      k: 0, stompL: false, stompR: false,
      body: { dx: sw * 4 * sc, dy: (6 + sw * 4) * sc, rot: 1.4 + sw * 1.1 },
      parts: {
        head:  { rot: 4.8 + sw * 1.4, dy: 8 * sc },
        arm_l: { rot: -6.5 + sw * 1.2 },
        arm_r: { rot: 6.5 + sw * 1.2 },
        skirt: { rot: sw * 1.2 },
        foot_l: { dy: 0 },
        foot_r: { dy: 0 },
      },
    };
  }

  if (walk) {
    const kk = (((t12 + Math.round(phase)) % 6) + 6) % 6;
    const k3 = (kk + 3) % 6;
    const sc = h / 1000;
    return {
      k: kk, stompL: false, stompR: false,
      body: { dx: 0, dy: -6 * Math.abs(Math.sin(kk * Math.PI / 3)) * sc, rot: Math.sin(kk * Math.PI / 3) * 1.0 },
      parts: {
        head:   { rot: -Math.sin(kk * Math.PI / 3) * 1.4 },
        arm_l:  { rot: Math.sin(kk * Math.PI / 3) * 3.0 },
        arm_r:  { rot: Math.sin(kk * Math.PI / 3) * 3.0 },
        skirt:  { rot: Math.sin(kk * Math.PI / 3) * 2.0 },
        foot_l: { dy: T_FOOT[kk] * 0.45 * sc },
        foot_r: { dy: T_FOOT[k3] * 0.45 * sc },
      },
    };
  }

  if (freezeKey !== null) {
    return poseForKey(name, freezeKey, frenzy, h);
  }

  // Deterministic compulsive 1-key hold-jerk once every 24 steps
  let step = t12;
  if (holdJerk && frenzy > 0.25 && (((t12 + Math.round(phase)) % 24 + 24) % 24) === 17) {
    step = t12 - 1;
  }
  const kk = (((step + Math.round(phase)) % 6) + 6) % 6;
  return poseForKey(name, kk, frenzy, h);
}

// Drummer 12-fps alternate stick hits + rhythmic head nod & body bounce
function drummerPose(tg, opts = {}) {
  const { frenzy = 1, frozen = false, h = 1000 } = opts;
  if (frozen) return { body: { dy: 0, rot: -1 }, parts: { head: { rot: -2 }, arm_l: { rot: 14 }, arm_r: { rot: -4 } } };
  const t12 = Math.floor(tg * 0.4 + 1e-6);
  const k = ((t12 % 6) + 6) % 6;
  const sc = (h / 1000) * frenzy;
  const L = [18, 6, -6, 4, 14, 10];
  const R = [-6, 4, 16, 12, -4, 6];
  const B = [0, -8, -14, -6, -12, -4];
  return {
    body: { dy: B[k] * sc, rot: (k < 3 ? -1.4 : 1.4) * frenzy },
    parts: {
      head:  { rot: (k % 3 === 0 ? -4.0 : 2.5) * frenzy },
      arm_l: { rot: L[k] * frenzy },
      arm_r: { rot: R[k] * frenzy },
    },
  };
}

// Piper 12-fps reed sway & rhythmic bounce
function piperPose(tg, opts = {}) {
  const { frenzy = 1, frozen = false, h = 1000 } = opts;
  if (frozen) return { body: { dy: 0, rot: 1 }, parts: { head: { rot: 2 }, pipe_arms: { rot: 3 } } };
  const t12 = Math.floor(tg * 0.4 + 1e-6);
  const k = ((t12 % 6) + 6) % 6;
  const sc = (h / 1000) * frenzy;
  const S = [3.8, 2.0, -1.2, -3.8, -1.8, 1.5];
  const B = [0, -7, -12, -5, -10, -3];
  return {
    body: { dy: B[k] * sc, rot: S[k] * 0.45 * frenzy },
    parts: {
      head:      { rot: S[k] * 1.1 * frenzy },
      pipe_arms: { rot: S[(k + 5) % 6] * 1.2 * frenzy },
    },
  };
}

// Wagon 12-fps rolling wheels + bobbing horses
function wagonPose(tg, opts = {}) {
  const { speed = 1, h = 640 } = opts;
  const t12 = Math.floor(tg * 0.4 + 1e-6);
  const sc = h / 658;
  const ang = -t12 * 18 * speed; // CCW rolling left!
  const bob = Math.sin(t12 * 1.45);
  return {
    body: { dy: Math.abs(bob) * -5 * sc, rot: bob * 0.7 },
    parts: {
      horses:  { dy: bob * 10 * sc, rot: bob * 1.6 },
      wheel_f: { rot: ang },
      wheel_b: { rot: ang * 0.86 },
    },
  };
}

// ---------------------------------------------------------------- Pre-Baked Crowd Sprite Bank (6 keys x 4 variants)
// Keeps 20+ dancers under 0.6 ms/frame with ZERO per-frame ctx.filter!
const BANK_H = 620;
const PAD_X = 0.20;
const PAD_TOP = 0.10;
const PAD_BOT = 0.04;

function makeVariant(src, filterStr, tintCol, tintMode) {
  const c = canvas(src.width, src.height), g = c.getContext('2d');
  if (filterStr) g.filter = filterStr;
  g.drawImage(src, 0, 0);
  g.filter = 'none';
  if (tintCol) {
    g.globalCompositeOperation = tintMode || 'multiply';
    g.fillStyle = tintCol;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-over';
  }
  return c;
}

function bakeCrowdBank(names = ['dancer_a', 'dancer_b', 'dancer_c', 'troffea']) {
  const bank = CACHE._crowdBank || (CACHE._crowdBank = {});
  names.forEach(name => {
    if (bank[name]) return;
    const m = metaOf(name);
    if (!m || !IMG[`rig_${name}_body`]) return;
    const fw = Math.round(BANK_H * (m.w / m.h));
    const padX = Math.round(fw * PAD_X);
    const padTop = Math.round(BANK_H * PAD_TOP);
    const padBot = Math.round(BANK_H * PAD_BOT);
    const cw = fw + padX * 2;
    const ch = BANK_H + padTop + padBot;
    const axPx = cw * 0.5;
    const ayPx = padTop + BANK_H;

    const frames = [];
    for (let k = 0; k < 6; k++) {
      const sharp = canvas(cw, ch);
      const sg = sharp.getContext('2d');
      drawRig(sg, name, { x: axPx, y: ayPx, h: BANK_H, shadow: false }, poseForKey(name, k, 1.0, BANK_H), 0);
      const dim  = makeVariant(sharp, 'brightness(0.68) blur(1.6px)');
      const far  = makeVariant(sharp, 'brightness(0.45) blur(4.0px)');
      const cold = makeVariant(sharp, 'grayscale(0.78) brightness(0.76) contrast(1.08)', '#9cb2c6', 'multiply');
      frames.push({ sharp, dim, far, cold });
    }
    bank[name] = { frames, cw, ch, fw, fh: BANK_H, ax: axPx / cw, ay: ayPx / ch };
  });
  return bank;
}

// Draw ONE baked crowd instance in a single drawImage call (< 0.03 ms)!
function drawCrowdSprite(g, name, k, variant, cfg) {
  const bank = CACHE._crowdBank;
  const entry = bank && bank[name];
  if (!entry) return;
  const kk = ((Math.round(k) % 6) + 6) % 6;
  const fr = entry.frames[kk];
  const im = (fr && fr[variant]) || fr.sharp;
  if (!im) return;

  const { x, y, h, flip = false, alpha = 1, shadow = true, rot = 0 } = cfg;
  if (alpha <= 0.01) return;
  const sc = h / entry.fh;
  const dw = entry.cw * sc;
  const dh = entry.ch * sc;
  const ax = entry.ax * dw;
  const ay = entry.ay * dh;

  if (shadow) K.contactShadow(g, x, y - 5, entry.fw * sc * 0.72, 0.54 * alpha);

  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot * DEG);
  if (flip) g.scale(-1, 1);
  g.globalAlpha *= alpha;
  g.drawImage(im, -ax, -ay, dw, dh);
  g.restore();
}

// ---------------------------------------------------------------- Stage 3-Slice Drawer (S11 build / S14 fly-apart)
// opts: { grade, alpha, shadow, slices: { legs:{dx,dy,rot,alpha}, top:{...}, posts:{...} } }
function drawStage(g, x, y, h, opts = {}) {
  const m = metaOf('stage');
  if (!m || !m.parts) return null;
  const { grade = null, alpha = 1, shadow = true, slices = {} } = opts;
  const sc = h / m.h;
  const FW = m.w * sc;
  const FH = h;
  const ox = -0.5 * FW;
  const oy = -1.0 * FH;
  const getImg = k => (grade && IMG[k]) ? WA.graded(k, grade) : IMG[k];

  if (shadow) K.contactShadow(g, x, y - 10, FW * 0.96, 0.68 * alpha);

  g.save();
  g.translate(x, y);
  g.globalAlpha *= alpha;
  ['legs', 'posts', 'top'].forEach(pn => {
    const pm = m.parts[pn];
    const pim = getImg(`rig_stage_${pn}`);
    if (!pm || !pim) return;
    const sv = slices[pn] || {};
    const sa = sv.alpha ?? 1;
    if (sa <= 0.01) return;
    const rx = ox + pm.box[0] * FW;
    const ry = oy + pm.box[1] * FH;
    const rw = pm.box[2] * FW;
    const rh = pm.box[3] * FH;
    const cx = rx + rw * 0.5;
    const cy = ry + rh * 0.5;
    g.save();
    g.globalAlpha *= sa;
    g.translate(cx + (sv.dx || 0), cy + (sv.dy || 0));
    if (sv.rot) g.rotate(sv.rot * DEG);
    g.drawImage(pim, -rw * 0.5, -rh * 0.5, rw, rh);
    g.restore();
  });
  g.restore();

  // Return top-of-deck world y so musicians & dancers stand cleanly on the planks!
  return { x: x + ox, y: y + oy, w: FW, h: FH, deckY: y - FH * 0.445 };
}

// ---------------------------------------------------------------- Antique Brass Magnifier Loupe (S22 ledger & S26 ergot)
function drawLoupe(g, cx, cy, r, drawSubjectFn, opts = {}) {
  const { zoom = 1.38, alpha = 1, angle = 38, tg = 0 } = opts;
  if (alpha <= 0.01) return;
  g.save();
  g.globalAlpha *= alpha;

  // Handle extending down-right from brass bezel
  const rad = angle * DEG;
  const hx0 = cx + Math.cos(rad) * (r + 6);
  const hy0 = cy + Math.sin(rad) * (r + 6);
  const hx1 = cx + Math.cos(rad) * (r + 220);
  const hy1 = cy + Math.sin(rad) * (r + 220);
  g.save();
  g.strokeStyle = 'rgba(0,0,0,0.58)'; g.lineWidth = 30; g.lineCap = 'round';
  g.beginPath(); g.moveTo(hx0 + 8, hy0 + 12); g.lineTo(hx1 + 8, hy1 + 12); g.stroke();
  const hg = g.createLinearGradient(hx0, hy0, hx1, hy1);
  hg.addColorStop(0, '#a8833c'); hg.addColorStop(0.16, '#5b401c'); hg.addColorStop(0.55, '#2b1b10'); hg.addColorStop(1, '#1a1008');
  g.strokeStyle = hg; g.lineWidth = 24; g.lineCap = 'round';
  g.beginPath(); g.moveTo(hx0, hy0); g.lineTo(hx1, hy1); g.stroke();
  g.strokeStyle = 'rgba(246,216,138,0.45)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(hx0, hy0); g.lineTo(hx1, hy1); g.stroke();
  g.restore();

  // Drop shadow under lens ring
  K.contactShadow(g, cx + 10, cy + r * 0.96, r * 2.1, 0.52 * alpha);

  // Clipped magnified optical interior
  g.save();
  g.beginPath(); g.arc(cx, cy, r - 4, 0, TAU); g.clip();
  g.fillStyle = '#18110b'; g.fillRect(cx - r, cy - r, r * 2, r * 2);
  g.save();
  g.translate(cx, cy);
  g.scale(zoom, zoom);
  g.translate(-cx, -cy);
  if (drawSubjectFn) drawSubjectFn(g);
  g.restore();

  // Subtle curved lens vignette + warm glass reflection arc
  const ig = g.createRadialGradient(cx, cy, r * 0.55, cx, cy, r);
  ig.addColorStop(0, 'rgba(255,244,210,0.06)');
  ig.addColorStop(0.82, 'rgba(20,14,10,0.08)');
  ig.addColorStop(1, 'rgba(10,7,5,0.42)');
  g.fillStyle = ig; g.fillRect(cx - r, cy - r, r * 2, r * 2);

  g.strokeStyle = 'rgba(255,248,224,0.34)'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.arc(cx, cy, r * 0.78, -2.45, -1.45); g.stroke();
  g.restore();

  // Tarnished burnished-gold outer bezel
  const bg = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  bg.addColorStop(0, '#fff2c2'); bg.addColorStop(0.28, '#d4a64a');
  bg.addColorStop(0.62, '#7b5822'); bg.addColorStop(1, '#e8c46e');
  g.strokeStyle = bg; g.lineWidth = 14;
  g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(18,12,8,0.85)'; g.lineWidth = 2.5;
  g.beginPath(); g.arc(cx, cy, r + 7, 0, TAU); g.stroke();
  g.beginPath(); g.arc(cx, cy, r - 7, 0, TAU); g.stroke();

  // Subtle traveling specular glint on lens rim
  const glA = 0.35 + 0.25 * Math.sin(tg * 0.14);
  K.pinGlint(g, cx - r * 0.58, cy - r * 0.58, 36, glA * alpha, true);
  g.restore();
}

const API = {
  rigAssets, prebakeRigGrade, drawRig, dancePose, poseForKey,
  drummerPose, piperPose, wagonPose,
  bakeCrowdBank, drawCrowdSprite, dustPuff, drawStage, drawLoupe,
};
WA.RIG = API;
Object.assign(WA.K, API);
})();

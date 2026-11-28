// Short #3 Articulated 12-fps Rig Engine, 7-Piece Destructible Ming Armory Drawer,
// Antique Bronze Magnifier Loupe & Dust/Ash Puff Helper.
//   - Always draws body & cropped parts by RIG_META box proportions (never natural image pixels).
//   - ZERO per-frame ctx.filter: all sprites & dust puffs are pre-baked once in prepare().
(function () {
'use strict';
const { FPS, E, DEG, TAU, clamp, mix, span, hash, noise, h12, sin12, noise12, canvas, IMG, CACHE } = WA;
const K = WA.K;

function metaOf(name) {
  return (window.RIG_META && window.RIG_META[name]) || null;
}

// Return { key: assetPath } map for any list of rigs (including `armory` which has no body).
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

// Pre-baked dust/smoke puff sprite (zero per-frame radial gradient allocation).
function getDustSprite(dark = false) {
  const key = dark ? '_smokePuffDark' : '_dustPuff';
  if (CACHE[key]) return CACHE[key];
  const c = canvas(160, 112), g = c.getContext('2d');
  g.save();
  g.translate(80, 56);
  g.scale(1, 0.68);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 76);
  if (dark) {
    gr.addColorStop(0, 'rgba(34,26,20,0.74)');
    gr.addColorStop(0.5, 'rgba(24,18,14,0.38)');
    gr.addColorStop(1, 'rgba(18,14,11,0)');
  } else {
    gr.addColorStop(0, 'rgba(198,178,148,0.56)');
    gr.addColorStop(0.45, 'rgba(154,136,112,0.26)');
    gr.addColorStop(1, 'rgba(120,104,84,0)');
  }
  g.fillStyle = gr;
  g.beginPath(); g.arc(0, 0, 76, 0, TAU); g.fill();
  g.restore();
  return (CACHE[key] = c);
}

function dustPuff(g, x, y, r = 90, alpha = 0.45, dark = false) {
  if (alpha <= 0.01 || r <= 1) return;
  const sp = getDustSprite(dark);
  g.save();
  g.globalAlpha *= clamp(alpha, 0, 1);
  g.drawImage(sp, x - r, y - r * 0.68, r * 2, r * 1.36);
  g.restore();
}

// ---------------------------------------------------------------- Live 12-fps Articulated Rig Drawer
function drawRig(g, name, cfg, poseOrFn, tg, hooks) {
  const m = metaOf(name);
  if (!m || !m.order) return null;
  const {
    x, y, h, flip = false, rot = 0, alpha = 1, shadow = true,
    rim = null, grade = null, ax = 0.5, ay = 1,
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
    g.restore();
  }

  g.restore();
  const info = { x: x + ox + bdx, y: y + oy + bdy, w: FW, h: FH, s: sc, pose: P };
  if (hooks && hooks.after) hooks.after(P, t, info);
  return info;
}

// ---------------------------------------------------------------- Ming Documentary Character Poses (12-fps holds)
// Keep limb angles strictly within shoulder/neck safe bounds (±14° arms, ±5° head, ±5° legs/feet) so seams never open.
function witnessPose(tg, opts = {}) {
  const { tension = 0.25, walk = 0, lookUp = 0, h = 1200 } = opts;
  const t = h12(tg);
  const s = h / 1200;
  const sw = sin12(t, 0.72);
  const wstep = walk ? sin12(t, 2.2) : 0;
  return {
    body: {
      dx: walk ? wstep * 4 * s : 0,
      dy: -Math.abs(wstep) * 10 * s + sw * 2.5 * s,
      rot: -sw * 1.1 - lookUp * 1.6,
    },
    parts: {
      head:   { rot: -lookUp * 4.5 + sw * 1.6 },
      arm_l:  { rot:  2.5 + tension * 8.5 + sw * 2.4 + wstep * 5.0 },
      arm_r:  { rot: -2.5 - tension * 8.5 - sw * 2.2 - wstep * 5.0 },
      foot_l: { dy: walk ? -Math.max(0,  wstep) * 18 * s : 0, rot: walk ?  wstep * 3 : 0 },
      foot_r: { dy: walk ? -Math.max(0, -wstep) * 18 * s : 0, rot: walk ? -wstep * 3 : 0 },
    },
  };
}

function workerPose(tg, opts = {}) {
  const { alert = 0, h = 1280 } = opts;
  const t = h12(tg);
  const s = h / 1280;
  const sw = sin12(t, 0.9);
  const jitter = alert * (hash(Math.floor(tg * 0.4) * 5.3) - 0.5) * 4;
  return {
    body: { dx: jitter * s, dy: -alert * 10 * s + sw * 2.5 * s, rot: -alert * 2.4 + sw * 1.0 },
    parts: {
      head:  { rot: -alert * 5.0 + sw * 1.8 },
      arm_l: { rot:  4 + alert * 10 + sw * 3.0 },
      arm_r: { rot: -4 - alert * 9 - sw * 2.6 },
      leg_l: { rot:  alert * 3.5 },
      leg_r: { rot: -alert * 3.5 },
    },
  };
}

function fleePose(tg, opts = {}) {
  const { panic = 0.85, rate = 2.6, h = 1360 } = opts;
  const t = h12(tg);
  const s = h / 1360;
  const cy = sin12(t, rate);
  return {
    body: {
      dx: cy * 6 * s * panic,
      dy: -Math.abs(cy) * 14 * s * panic,
      rot: -3.4 * panic + cy * 1.6,
    },
    parts: {
      head:   { rot: 3.5 * panic - cy * 2.0 },
      arm_l:  { rot:  6 + cy * 10 * panic },
      arm_r:  { rot: -6 - cy * 10 * panic },
      foot_l: { dy: -Math.max(0,  cy) * 22 * s * panic, rot:  cy * 4 * panic },
      foot_r: { dy: -Math.max(0, -cy) * 22 * s * panic, rot: -cy * 4 * panic },
      leg_l:  { rot:  cy * 5.5 * panic },
      leg_r:  { rot: -cy * 5.5 * panic },
    },
  };
}

// ---------------------------------------------------------------- 7-Piece Destructible Ming Armory Drawer (S6 Blast!)
// explodeP: 0 (100% seamless intact compound) -> 1 (all 7 jagged masonry & tile slices blasted violently outward!)
function drawArmory(g, x, y, w, opts = {}) {
  const m = metaOf('armory');
  if (!m || !m.parts) return;
  const { explodeP = 0, shakeX = 0, shakeY = 0, alpha = 1, shadow = true } = opts;
  if (alpha <= 0.005) return;
  const sc = w / m.w;
  const FW = w;
  const FH = m.h * sc;
  const ox = -0.5 * FW;
  const oy = -1.0 * FH;

  if (shadow && explodeP < 0.35) {
    K.contactShadow(g, x + shakeX, y - 8, FW * 0.92, 0.72 * alpha * (1 - explodeP / 0.35));
  }

  g.save();
  g.translate(x + shakeX, y + shakeY);
  g.globalAlpha *= alpha;

  const t = clamp(explodeP, 0, 1.4);
  const grav = 680;
  const partsOrder = m.order || Object.keys(m.parts);
  for (let i = 0; i < partsOrder.length; i++) {
    const pn = partsOrder[i];
    const pm = m.parts[pn];
    const pim = IMG[`rig_armory_${pn}`];
    if (!pm || !pim) continue;
    const [vx, vy, vr] = pm.vel || [0, -0.5, 0];
    // Explosive outward impulse with realistic upward arc + gravity drop + fade late
    const dx = vx * t * 560;
    const dy = vy * t * 520 + 0.5 * grav * t * t;
    const rot = vr * t * 1.45;
    const pa = t > 0.72 ? clamp(1 - (t - 0.72) / 0.45, 0, 1) : 1;
    if (pa <= 0.01) continue;

    const rx = ox + pm.box[0] * FW;
    const ry = oy + pm.box[1] * FH;
    const rw = pm.box[2] * FW;
    const rh = pm.box[3] * FH;
    const px = ox + pm.pivot[0] * FW;
    const py = oy + pm.pivot[1] * FH;

    g.save();
    g.globalAlpha *= pa;
    g.translate(px + dx, py + dy);
    if (rot) g.rotate(rot * DEG);
    g.drawImage(pim, rx - px, ry - py, rw, rh);
    g.restore();
  }
  g.restore();
}

// ---------------------------------------------------------------- Antique Brass Magnifier Loupe (S16-S17 Records)
function drawLoupe(g, cx, cy, r, drawSubjectFn, opts = {}) {
  const { zoom = 1.38, alpha = 1, angle = 38, tg = 0 } = opts;
  if (alpha <= 0.01) return;
  g.save();
  g.globalAlpha *= alpha;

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

  K.contactShadow(g, cx + 10, cy + r * 0.96, r * 2.1, 0.52 * alpha);

  g.save();
  g.beginPath(); g.arc(cx, cy, r - 4, 0, TAU); g.clip();
  g.fillStyle = '#18110b'; g.fillRect(cx - r, cy - r, r * 2, r * 2);
  g.save();
  g.translate(cx, cy);
  g.scale(zoom, zoom);
  g.translate(-cx, -cy);
  if (drawSubjectFn) drawSubjectFn(g);
  g.restore();

  const ig = g.createRadialGradient(cx, cy, r * 0.55, cx, cy, r);
  ig.addColorStop(0, 'rgba(255,244,210,0.06)');
  ig.addColorStop(0.82, 'rgba(20,14,10,0.08)');
  ig.addColorStop(1, 'rgba(10,7,5,0.42)');
  g.fillStyle = ig; g.fillRect(cx - r, cy - r, r * 2, r * 2);
  g.strokeStyle = 'rgba(255,248,224,0.34)'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.arc(cx, cy, r * 0.78, -2.45, -1.45); g.stroke();
  g.restore();

  const bg = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  bg.addColorStop(0, '#fff2c2'); bg.addColorStop(0.28, '#d4a64a');
  bg.addColorStop(0.62, '#7b5822'); bg.addColorStop(1, '#e8c46e');
  g.strokeStyle = bg; g.lineWidth = 14;
  g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(18,12,8,0.85)'; g.lineWidth = 2.5;
  g.beginPath(); g.arc(cx, cy, r + 7, 0, TAU); g.stroke();
  g.beginPath(); g.arc(cx, cy, r - 7, 0, TAU); g.stroke();

  const glA = 0.35 + 0.25 * Math.sin(tg * 0.14);
  K.pinGlint(g, cx - r * 0.58, cy - r * 0.58, 36, glA * alpha, true);
  g.restore();
}

const API = {
  rigAssets, prebakeRigGrade, drawRig, witnessPose, workerPose, fleePose,
  drawArmory, dustPuff, drawLoupe,
};
WA.RIG = API;
Object.assign(WA.K, API);
})();

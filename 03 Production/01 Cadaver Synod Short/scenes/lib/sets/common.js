// Shared V2 set helpers (SHOT_DESIGN_V2.md §1.7–§1.9, §2.2–§2.3, §4.4–§4.5):
//   - Zero per-frame ctx.filter; all blurs, darkening, rims, shadows & fog tints baked once at ready
//   - Alpha-masked glintSprite (ZERO cropped rectangular light leaks), pre-baked pinGlint & wide radial lightWash
//   - 6 articulated 12-fps rigs (deacon, stephen, formosus, gravediggers, monk, hand) with world-space hooks
//   - Global continuous 6-fog photographic plate stack (Resource Boy) & 90 persistent motes
(function () {
'use strict';
const { W, H, FPS, SCALE, C, E, DEG, TAU, clamp, mix, span, smooth, hash, noise, flicker, h12, lerpKeys, canvas, IMG, CACHE, cut, isz } = WA;
const PLATE = [-270, -480, 1350, 2400], SURF = [-540, -960, 1620, 2880];
const sec = f => f / FPS;
const pp = (u, v, R = PLATE) => [R[0] + u * (R[2] - R[0]), R[1] + v * (R[3] - R[1])];

function plate(g, im, R = PLATE, alpha = 1) {
  if (!im) return;
  g.save(); g.globalAlpha *= alpha;
  if (im.pad !== undefined && im.src) {
    const rw = R[2] - R[0], rh = R[3] - R[1], px = im.pad * rw / im.src.width, py = im.pad * rh / im.src.height;
    g.drawImage(im, R[0] - px, R[1] - py, rw + px * 2, rh + py * 2);
  } else g.drawImage(im, R[0], R[1], R[2] - R[0], R[3] - R[1]);
  g.restore();
}
function fill(g, col, a = 1) {
  g.save(); g.globalAlpha *= a; g.fillStyle = col; g.fillRect(-3000, -3000, 9000, 9000); g.restore();
}
function wl(cam, x, y, d = 1) {
  const c = Object.assign({}, cam, { fx: null });
  const [sx, sy] = WA.CAM.toScreen(c, x, y, d);
  return [sx, sy, Math.pow(cam.s, Math.min(d, 1.6))];
}

// ---------------------------------------------------------------- Pre-baked reusable FX sprites (zero per-frame grad/filter!)
const SPR = {};
function initSprites() {
  if (SPR._ready) return;
  SPR._ready = true;

  // 1) Pre-baked 256x256 inkPool (soft dark radial ellipse behind captions on location plates)
  {
    const c = canvas(256, 256), g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 126);
    gr.addColorStop(0, 'rgba(10,8,6,1)');
    gr.addColorStop(0.55, 'rgba(10,8,6,0.62)');
    gr.addColorStop(1, 'rgba(10,8,6,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    SPR.inkPool = c;
  }

  // 2) Pre-baked 256x128 contactShadow (soft ground shadow ellipse under rigs & props)
  {
    const c = canvas(256, 128), g = c.getContext('2d');
    g.save(); g.translate(128, 64); g.scale(1, 0.5);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 124);
    gr.addColorStop(0, 'rgba(8,6,5,0.88)');
    gr.addColorStop(0.58, 'rgba(8,6,5,0.45)');
    gr.addColorStop(1, 'rgba(8,6,5,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 124, 0, TAU); g.fill(); g.restore();
    SPR.contactShadow = c;
  }

  // 3) Pre-baked 256x256 pinGlint (warm & cool 4-point specular star — alpha hits 0 well inside border!)
  for (const [name, col] of [['starWarm', '255,244,210'], ['starCool', '210,232,255']]) {
    const c = canvas(256, 256), g = c.getContext('2d');
    g.translate(128, 128);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 108);
    gr.addColorStop(0, `rgba(${col},0.95)`);
    gr.addColorStop(0.28, `rgba(${col},0.42)`);
    gr.addColorStop(0.68, `rgba(${col},0.08)`);
    gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.fillRect(-128, -128, 256, 256);
    // 4 soft feathered star rays
    [0, 90].forEach(ang => {
      g.save(); g.rotate(ang * DEG);
      const rg = g.createLinearGradient(-118, 0, 118, 0);
      rg.addColorStop(0, `rgba(${col},0)`); rg.addColorStop(0.5, `rgba(${col},0.92)`); rg.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = rg;
      g.beginPath(); g.moveTo(-118, 0); g.lineTo(0, -9); g.lineTo(118, 0); g.lineTo(0, 9); g.closePath(); g.fill();
      g.restore();
    });
    SPR[name] = c;
  }

  // 4) Pre-baked 256x256 soft radial light washes (warm gold & cool moon — zero cropping!)
  for (const [name, stops] of [
    ['washWarm', [[0, 'rgba(255,222,158,1)'], [0.35, 'rgba(220,164,84,0.52)'], [0.72, 'rgba(130,86,38,0.14)'], [1, 'rgba(130,86,38,0)']]],
    ['washCool', [[0, 'rgba(192,216,238,1)'], [0.38, 'rgba(120,152,184,0.44)'], [0.75, 'rgba(64,86,110,0.10)'], [1, 'rgba(64,86,110,0)']]],
    ['washCrimson', [[0, 'rgba(215,58,44,1)'], [0.42, 'rgba(148,28,24,0.42)'], [1, 'rgba(110,18,16,0)']]],
  ]) {
    const c = canvas(256, 256), g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 126);
    stops.forEach(([s, col]) => gr.addColorStop(s, col));
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    SPR[name] = c;
  }

  // 5) Pre-baked 24x24 mote dot sprite (90 global motes draw in < 0.2 ms!)
  {
    const c = canvas(24, 24), g = c.getContext('2d');
    const gr = g.createRadialGradient(12, 12, 0, 12, 12, 11.5);
    gr.addColorStop(0, 'rgba(246,230,186,1)');
    gr.addColorStop(0.45, 'rgba(235,212,158,0.45)');
    gr.addColorStop(1, 'rgba(235,212,158,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 24, 24);
    SPR.mote = c;
  }

  // 6) Pre-bake ALL 12 feathered & warm/cold-tinted Resource Boy fog plates ONCE at ready (ZERO mid-playback spikes!)
  if (WA.P && WA.P.FOG && WA.P.FOG.assets) {
    Object.keys(WA.P.FOG.assets).forEach(k => {
      if (IMG[k]) { fogPlate(k, true); fogPlate(k, false); }
    });
  }
}

function inkPool(g, x, y, rx, ry, a = 0.55) {
  if (a <= 0.01) return;
  initSprites();
  g.save(); g.globalAlpha *= clamp(a, 0, 1);
  g.drawImage(SPR.inkPool, x - rx, y - ry, rx * 2, ry * 2);
  g.restore();
}

function contactShadow(g, x, y, w, a = 0.65) {
  if (a <= 0.01) return;
  initSprites();
  const h = w * 0.24;
  g.save(); g.globalAlpha *= clamp(a, 0, 1);
  g.drawImage(SPR.contactShadow, x - w / 2, y - h / 2, w, h);
  g.restore();
}

function pinGlint(g, x, y, r, a, warm = true) {
  if (a <= 0.01 || r <= 1) return;
  initSprites();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= clamp(a, 0, 1);
  g.drawImage(warm ? SPR.starWarm : SPR.starCool, x - r, y - r, r * 2, r * 2);
  g.restore();
}

// §1.7 & §4.5: Wide soft radial wash (r >= 600 for room washes, falls strictly to 0 before r — ZERO hard edge)
function lightWash(g, cx, cy, r, kind = 'warm', a = 0.24, ryScale = 1) {
  if (a <= 0.005 || r <= 1) return;
  initSprites();
  const sp = kind === 'cool' || kind === false ? SPR.washCool : kind === 'crimson' ? SPR.washCrimson : SPR.washWarm;
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha *= clamp(a, 0, 1);
  g.drawImage(sp, cx - r, cy - r * ryScale, r * 2, r * 2 * ryScale);
  g.restore();
}

// §4.5: Rotated tall radial gradient shaft (s24 -> s25 b24 stained-window bridge, ZERO clip!)
function lightShaft(g, cx, cy, ang = -28, rx = 260, ry = 1320, a = 0.28, kind = 'warm') {
  if (a <= 0.005) return;
  initSprites();
  const sp = kind === 'cool' ? SPR.washCool : SPR.washWarm;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= clamp(a, 0, 1);
  g.translate(cx, cy); g.rotate(ang * DEG);
  g.drawImage(sp, -rx, -ry, rx * 2, ry * 2);
  g.restore();
}

// ---------------------------------------------------------------- §1.7 outlineSprite() / glintSprite(): Smooth Vector Silhouette Trace!
const OUTLINE_CACHE = new Map();
const DIRS8 = [[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];

function extractContours(im) {
  if (OUTLINE_CACHE.has(im)) return OUTLINE_CACHE.get(im);
  const [iw, ih] = isz(im);
  const maxD = 200, sc = Math.min(1, maxD / Math.max(1, iw, ih));
  const sw = Math.max(8, Math.round(iw * sc)), sh = Math.max(8, Math.round(ih * sc));
  const pad = 8, mw = sw + pad * 2, mh = sh + pad * 2;
  const c = canvas(mw, mh), g = c.getContext('2d');
  g.drawImage(im, pad, pad, sw, sh);
  const d = g.getImageData(0, 0, mw, mh).data;

  const raw = new Uint8Array(mw * mh);
  for (let i = 0; i < mw * mh; i++) raw[i] = d[i * 4 + 3] > 38 ? 1 : 0;
  const occ = new Uint8Array(mw * mh);
  for (let y = 2; y < mh - 2; y++) {
    for (let x = 2; x < mw - 2; x++) {
      if (!raw[y * mw + x]) continue;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) occ[(y + dy) * mw + (x + dx)] = 1;
        }
      }
    }
  }

  const comp = new Int32Array(mw * mh);
  const comps = [];
  let cid = 0, totalArea = 0;
  const qx = new Int32Array(mw * mh), qy = new Int32Array(mw * mh);
  for (let y = 1; y < mh - 1; y++) {
    for (let x = 1; x < mw - 1; x++) {
      const idx = y * mw + x;
      if (!occ[idx] || comp[idx]) continue;
      cid++;
      let hd = 0, tl = 0;
      qx[tl] = x; qy[tl] = y; tl++; comp[idx] = cid;
      while (hd < tl) {
        const cx = qx[hd], cy = qy[hd]; hd++;
        const nb = [[cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1]];
        for (let ni = 0; ni < 4; ni++) {
          const nx = nb[ni][0], ny = nb[ni][1];
          if (nx <= 0 || nx >= mw - 1 || ny <= 0 || ny >= mh - 1) continue;
          const nidx = ny * mw + nx;
          if (occ[nidx] && !comp[nidx]) { comp[nidx] = cid; qx[tl] = nx; qy[tl] = ny; tl++; }
        }
      }
      totalArea += tl;
      comps.push({ id: cid, area: tl, sx: x, sy: y });
    }
  }

  const out = [];
  const minArea = Math.max(45, totalArea * 0.03);
  for (const cp of comps) {
    if (cp.area < minArea) continue;
    const id = cp.id;
    let cx = cp.sx, cy = cp.sy;
    let backDir = 0;
    const rawPts = [[cx, cy]];
    const maxSteps = Math.min(mw * mh * 2, 12000);
    for (let step = 0; step < maxSteps; step++) {
      let found = false;
      for (let k = 1; k <= 8; k++) {
        const dir = (backDir + k) & 7;
        const nx = cx + DIRS8[dir][0], ny = cy + DIRS8[dir][1];
        if (nx >= 0 && nx < mw && ny >= 0 && ny < mh && comp[ny * mw + nx] === id) {
          cx = nx; cy = ny;
          backDir = (dir & 1) ? ((dir + 5) & 7) : ((dir + 6) & 7);
          found = true;
          break;
        }
      }
      if (!found) break;
      if (cx === cp.sx && cy === cp.sy && rawPts.length > 4) break;
      rawPts.push([cx, cy]);
    }
    if (rawPts.length < 12) continue;

    const M = rawPts.length;
    const cum = new Float64Array(M + 1);
    for (let i = 0; i < M; i++) {
      const a = rawPts[i], b = rawPts[(i + 1) % M];
      cum[i + 1] = cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
    const perim = cum[M];
    if (perim < 20) continue;
    const N = clamp(Math.round(perim / 4.2), 48, 120);
    let pts = [];
    let j = 0;
    for (let i = 0; i < N; i++) {
      const target = (i / N) * perim;
      while (j < M - 1 && cum[j + 1] < target) j++;
      const seg = Math.max(1e-6, cum[j + 1] - cum[j]);
      const t = (target - cum[j]) / seg;
      const a = rawPts[j], b = rawPts[(j + 1) % M];
      pts.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]);
    }
    for (let pass = 0; pass < 3; pass++) {
      const nxt = new Array(N);
      for (let i = 0; i < N; i++) {
        const pL = pts[(i - 1 + N) % N], pC = pts[i], pR = pts[(i + 1) % N];
        nxt[i] = [0.25 * pL[0] + 0.5 * pC[0] + 0.25 * pR[0], 0.25 * pL[1] + 0.5 * pC[1] + 0.25 * pR[1]];
      }
      pts = nxt;
    }
    let topI = 0;
    for (let i = 1; i < N; i++) if (pts[i][1] < pts[topI][1]) topI = i;
    pts = pts.slice(topI).concat(pts.slice(0, topI));
    let botI = Math.floor(N / 2);
    for (let i = 1; i < N; i++) if (pts[i][1] > pts[botI][1]) botI = i;

    const uv = pts.map(([px, py]) => [(px - pad) / sw, (py - pad) / sh]);
    const left = uv.slice(0, botI + 1);
    const right = [uv[0], ...uv.slice(botI).reverse()];
    out.push({ left, right });
  }
  OUTLINE_CACHE.set(im, out);
  return out;
}

function outlineSprite(g, im, x, y, h, p, o = {}) {
  if (!im || p <= 0.004) return;
  const contours = extractContours(im);
  if (!contours.length) return;
  const [iw, ih] = isz(im), sc = h / ih, dw = iw * sc, dh = h;
  const ax = o.ax ?? 0.5, ay = o.ay ?? 1, rot = o.rot || 0;
  const pClamped = clamp(p, 0, 1);
  const alphaIn = smooth(0, 0.08, pClamped) * (o.alpha ?? 1);
  if (alphaIn <= 0.005) return;

  const tone = o.tone || (o.col && /212,188|230,192|235,196/.test(o.col) ? 'crimson' : 'gold');
  const auraCol = tone === 'crimson' ? '220,76,66' : tone === 'cool' ? '168,204,238' : '232,186,86';
  const lineCol = tone === 'crimson' ? '255,196,178' : tone === 'cool' ? '222,238,255' : '248,224,152';
  const shimCol = tone === 'crimson' ? '255,232,222' : tone === 'cool' ? '245,250,255' : '255,248,218';
  const lw = o.width ?? 2.5;
  const dashPhase = (o.tg !== undefined ? o.tg : pClamped * 45) * 12;

  const traceHalf = (arr, frac) => {
    const fIdx = frac * (arr.length - 1);
    const full = Math.floor(fIdx), rem = fIdx - full;
    g.beginPath();
    const x0 = -ax * dw, y0 = -ay * dh;
    let tx = x0 + arr[0][0] * dw, ty = y0 + arr[0][1] * dh;
    g.moveTo(tx, ty);
    for (let i = 1; i <= full; i++) {
      tx = x0 + arr[i][0] * dw; ty = y0 + arr[i][1] * dh;
      g.lineTo(tx, ty);
    }
    if (rem > 0.001 && full + 1 < arr.length) {
      const a = arr[full], b = arr[full + 1];
      tx = x0 + mix(a[0], b[0], rem) * dw;
      ty = y0 + mix(a[1], b[1], rem) * dh;
      g.lineTo(tx, ty);
    }
    return [tx, ty];
  };

  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot * DEG);
  g.lineCap = 'round';
  g.lineJoin = 'round';

  const tips = [];
  for (const ct of contours) {
    for (const half of [ct.left, ct.right]) {
      const tip = traceHalf(half, pClamped);
      tips.push(tip);
      g.strokeStyle = `rgba(${auraCol},${(0.22 * alphaIn).toFixed(3)})`;
      g.lineWidth = lw * 3.1;
      g.stroke();
      g.strokeStyle = `rgba(${lineCol},${(0.86 * alphaIn).toFixed(3)})`;
      g.lineWidth = lw;
      g.stroke();
      g.save();
      g.setLineDash([125, 235]);
      g.lineDashOffset = -dashPhase;
      g.strokeStyle = `rgba(${shimCol},${(0.62 * alphaIn).toFixed(3)})`;
      g.lineWidth = lw * 1.2;
      g.stroke();
      g.restore();
    }
  }
  const tipA = smooth(0.02, 0.10, pClamped) * (1 - smooth(0.88, 0.99, pClamped)) * (o.alpha ?? 1);
  if (tipA > 0.02 && o.tips !== false) {
    tips.forEach(([tx, ty]) => pinGlint(g, tx, ty, 24, tipA * 0.65, tone !== 'cool'));
  }
  g.restore();
}

function glintSprite(g, im, x, y, h, k, o = {}) {
  outlineSprite(g, im, x, y, h, k, o);
}

// ---------------------------------------------------------------- Baked asset helpers (ALL ctx.filter runs ONCE at ready!)
// §2.1: Depth-blurred plate / BG surface (baked once at half-res)
function plateBlur(key, sigma = 3, down = 0.5) {
  const id = 'pb|' + key + '|' + sigma; if (CACHE[id]) return CACHE[id];
  const im = IMG[key]; if (!im) return null;
  if (sigma <= 0.2) return im;
  const pad = Math.ceil(sigma * 2.5);
  const cw = Math.max(8, Math.round((im.width + pad * 2) * down));
  const ch = Math.max(8, Math.round((im.height + pad * 2) * down));
  const c = canvas(cw, ch), g = c.getContext('2d');
  g.filter = `blur(${(sigma * down).toFixed(2)}px)`;
  g.drawImage(im, pad * down, pad * down, im.width * down, im.height * down);
  g.filter = 'none';
  c.pad = pad; c.src = im;
  return (CACHE[id] = c);
}

// §2.2: Static foreground vegetation (baked σ9 + brightness 0.55 ONCE — ZERO runtime filter, ZERO scrolling!)
function staticVeg(key, sigma = 9, bright = 0.55) {
  const id = 'veg|' + key + '|' + sigma + '|' + bright; if (CACHE[id]) return CACHE[id];
  const im = IMG[key]; if (!im) return null;
  const down = 0.35, pad = Math.ceil(sigma * 3);
  const cw = Math.max(8, Math.round((im.width + pad * 2) * down));
  const ch = Math.max(8, Math.round((im.height + pad * 2) * down));
  const c = canvas(cw, ch), g = c.getContext('2d');
  g.filter = `brightness(${bright}) blur(${(sigma * down).toFixed(2)}px)`;
  g.drawImage(im, pad * down, pad * down, im.width * down, im.height * down);
  g.filter = 'none';
  c.pad = pad; c.src = im;
  return (CACHE[id] = c);
}

// Shallow-DOF painted foreground depth prop (baked ONCE at ready — crisp 0.55x scale, zero runtime ctx.filter!)
function fgProp(key, sigma = 5, bright = 0.82) {
  const id = 'fgp|' + key + '|' + sigma + '|' + bright; if (CACHE[id]) return CACHE[id];
  const im = IMG[key]; if (!im) return null;
  const down = 0.55, pad = Math.ceil(Math.max(4, sigma * 3));
  const cw = Math.max(8, Math.round((im.width + pad * 2) * down));
  const ch = Math.max(8, Math.round((im.height + pad * 2) * down));
  const c = canvas(cw, ch), g = c.getContext('2d');
  g.filter = `brightness(${bright}) blur(${(sigma * down).toFixed(2)}px)`;
  g.drawImage(im, pad * down, pad * down, im.width * down, im.height * down);
  g.filter = 'none';
  c.pad = pad; c.src = im;
  return (CACHE[id] = c);
}

// §2.2: Near-black moving foreground silhouette (baked brightness + optical bokeh blur ONCE — supports heavy σ24–28 close-to-camera FG!)
function darkSil(key, sigma = 5, bright = 0.10) {
  const id = 'dsil|' + key + '|' + sigma + '|' + bright; if (CACHE[id]) return CACHE[id];
  const im = IMG[key]; if (!im) return null;
  const down = sigma >= 14 ? 0.25 : 0.35;
  const pad = Math.ceil(sigma * 3.2);
  const cw = Math.max(8, Math.round((im.width + pad * 2) * down));
  const ch = Math.max(8, Math.round((im.height + pad * 2) * down));
  const s = canvas(cw, ch), sg = s.getContext('2d');
  sg.filter = `brightness(${bright})`;
  sg.drawImage(im, pad * down, pad * down, im.width * down, im.height * down);
  sg.filter = 'none';
  const c = canvas(cw, ch), g = c.getContext('2d');
  g.filter = `blur(${(sigma * down).toFixed(2)}px)`;
  g.drawImage(s, 0, 0);
  g.filter = 'none';
  c.pad = pad; c.src = im;
  return (CACHE[id] = c);
}

// §1.8: Pre-baked thin rim-light sliver (zero per-frame filter!)
function rimLight(key, warm = true) {
  const id = 'rim|' + key + '|' + (warm ? 'w' : 'c'); if (CACHE[id]) return CACHE[id];
  const im = IMG[key]; if (!im) return null;
  const sc = Math.min(1, 900 / Math.max(im.width, im.height));
  const w = Math.max(8, Math.round(im.width * sc)), h = Math.max(8, Math.round(im.height * sc));
  const c = canvas(w, h), g = c.getContext('2d');
  g.drawImage(im, -6 * sc, -4 * sc, w, h);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = warm ? 'rgba(255,181,96,0.38)' : 'rgba(138,166,200,0.34)';
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out';
  g.drawImage(im, 0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  return (CACHE[id] = c);
}

// Baked drop-shadow soft silhouette for cards/props (replaces per-frame shadowBlur where needed)
function contact(g, o, fn) {
  g.save();
  g.shadowColor = `rgba(0,0,0,${o.a ?? 0.58})`;
  g.shadowBlur = (o.blur ?? 28) * SCALE * (o.k || 1);
  g.shadowOffsetX = (o.dx ?? 10) * SCALE * (o.k || 1);
  g.shadowOffsetY = (o.dy ?? 12) * SCALE * (o.k || 1);
  fn(g);
  g.restore();
}

// ---------------------------------------------------------------- §1.8 & §4.4: 6 Articulated 12-fps Character Rigs
const RIGS = {
  deacon: {
    body: 'rigDeaconBody',
    parts: {
      head:  { key: 'rigDeaconHead',  p: [0.71, 0.155] },
      hands: { key: 'rigDeaconHands', p: [0.56, 0.335] },
    },
  },
  stephen: {
    body: 'rigStephenBody',
    parts: {
      arm:  { key: 'rigStephenArm',  p: [0.355, 0.325] },
      head: { key: 'rigStephenHead', p: [0.52,  0.215] },
    },
  },
  formosus: {
    body: 'rigFormosusBody',
    parts: {
      head: { key: 'rigFormosusHead', p: [0.555, 0.225] },
    },
  },
  gravediggers: {
    body: 'rigDiggersBody',
    parts: {
      shovel:  { key: 'rigDiggersShovel',  p: [0.452, 0.282] },
      crowbar: { key: 'rigDiggersCrowbar', p: [0.638, 0.355] },
    },
  },
  monk: {
    body: 'rigMonkBody',
    parts: {
      head:    { key: 'rigMonkHead',    p: [0.29,  0.165] },
      lantern: { key: 'rigMonkLantern', p: [0.085, 0.375], tip: [0.085, 0.555] },
    },
  },
  hand: {
    body: 'rigHandBase',
    parts: {
      fingers: { key: 'rigHandFingers', p: [0.46, 0.315] },
    },
  },
};

const RIG_ASSETS = {
  deacon:       { rigDeaconBody: 'cutouts/rig/deacon_body.png', rigDeaconHead: 'cutouts/rig/deacon_head.png', rigDeaconHands: 'cutouts/rig/deacon_hands.png' },
  stephen:      { rigStephenBody: 'cutouts/rig/stephen_body.png', rigStephenHead: 'cutouts/rig/stephen_head.png', rigStephenArm: 'cutouts/rig/stephen_arm.png' },
  formosus:     { rigFormosusBody: 'cutouts/rig/formosus_body.png', rigFormosusHead: 'cutouts/rig/formosus_head.png' },
  gravediggers: { rigDiggersBody: 'cutouts/rig/gravediggers_body.png', rigDiggersShovel: 'cutouts/rig/gravediggers_shovel.png', rigDiggersCrowbar: 'cutouts/rig/gravediggers_crowbar.png' },
  monk:         { rigMonkBody: 'cutouts/rig/monk_body.png', rigMonkHead: 'cutouts/rig/monk_head.png', rigMonkLantern: 'cutouts/rig/monk_lantern.png' },
  hand:         { rigHandBase: 'cutouts/rig/hand_base.png', rigHandBaseCut: 'cutouts/rig/hand_base_cut.png', rigHandFingers: 'cutouts/rig/hand_fingers.png', rigHandFingersDark: 'cutouts/rig/hand_fingers_dark.png' },
};

// §1.8 drawRig(): 12-fps held poses, pre-baked contact shadow + optional rim light + hooks.after(P, t, info)
function drawRig(g, name, cfg, poseFn, tg, hooks = {}) {
  const def = RIGS[name]; if (!def) return null;
  const { x, y, h, flip = false, rot = 0, shadow = true, rim = null, grade = null, alpha = 1, ax = 0.5, ay = 1, bodyKey = null, partKeys = null } = cfg;
  const bKey = bodyKey || def.body;
  const getImg = k => grade ? WA.graded(k, grade) : IMG[k];
  const body = getImg(bKey); if (!body) return null;
  const [iw, ih] = isz(body), sc = h / ih, w = iw * sc;
  const t = h12(tg);
  const P = typeof poseFn === 'function' ? (poseFn(t, tg) || {}) : (poseFn || {});
  const bdx = (P.body && P.body.dx) || 0, bdy = (P.body && P.body.dy) || 0, brot = (P.body && P.body.rot) || 0;

  if (shadow) contactShadow(g, x, y - 8, w * 0.78, 0.65 * alpha);

  g.save();
  g.translate(x + bdx, y + bdy);
  if (rot || brot) g.rotate((rot + brot) * DEG);
  if (flip) g.scale(-1, 1);
  g.globalAlpha *= alpha;

  g.drawImage(body, -ax * w, -ay * h, w, h);
  if (rim) {
    const rimIm = rimLight(bKey, rim !== 'cool');
    if (rimIm) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(rimIm, -ax * w, -ay * h, w, h); g.restore(); }
  }

  const tips = {};
  for (const [pn, ps] of Object.entries(def.parts)) {
    const pKey = (partKeys && partKeys[pn]) || ps.key;
    const pv = P[pn];
    if (pv && pv.hidden) continue;
    const pim = getImg(pKey); if (!pim) continue;
    const pRot = typeof pv === 'number' ? pv : (pv && pv.rot) || 0;
    const pDx = (pv && pv.dx) || 0, pDy = (pv && pv.dy) || 0;
    const pAlpha = (pv && pv.alpha !== undefined) ? pv.alpha : 1;
    const px = (ps.p[0] - ax) * w, py = (ps.p[1] - ay) * h;

    g.save();
    g.globalAlpha *= pAlpha;
    g.translate(px + pDx, py + pDy);
    if (pRot) g.rotate(pRot * DEG);
    g.translate(-px, -py);
    g.drawImage(pim, -ax * w, -ay * h, w, h);
    // Optional pre-baked darkened crossfade twin (e.g., s17 falling severed fingers — ZERO ctx.filter!)
    if (pv && pv.darkKey && pv.darkMix > 0.01 && IMG[pv.darkKey]) {
      g.globalAlpha *= clamp(pv.darkMix, 0, 1);
      g.drawImage(IMG[pv.darkKey], -ax * w, -ay * h, w, h);
    }
    g.restore();

    // Compute world-space tip coordinate for hooks.after (e.g. monk swinging lantern!)
    if (ps.tip) {
      const tx0 = (ps.tip[0] - ps.p[0]) * w, ty0 = (ps.tip[1] - ps.p[1]) * h;
      const ar = pRot * DEG, ca = Math.cos(ar), sa = Math.sin(ar);
      const lx = px + pDx + tx0 * ca - ty0 * sa, ly = py + pDy + tx0 * sa + ty0 * ca;
      const fx = flip ? -lx : lx;
      const br = (rot + brot) * DEG, cb = Math.cos(br), sb = Math.sin(br);
      tips[pn] = {
        x: x + bdx + fx * cb - ly * sb,
        y: y + bdy + fx * sb + ly * cb,
        rot: pRot + rot + brot,
      };
    }
  }
  g.restore();

  const info = { x: x - ax * w + bdx, y: y - ay * h + bdy, w, h, s: sc, tips, body };
  if (hooks && hooks.after) hooks.after(P, t, info);
  return info;
}

// ---------------------------------------------------------------- §2.3 Global Continuous 6-Fog Stack (Resource Boy plates!)
// Pre-multiplies each Resource Boy fog plate with a feathered oval edge + warm/cold tint ONCE at ready!
function fogPlate(key, warm = true) {
  const id = 'rfog|' + key + '|' + (warm ? 'w' : 'c'); if (CACHE[id]) return CACHE[id];
  const im = IMG[key]; if (!im) return null;
  const w = Math.min(1120, im.width), h = Math.round(im.height * w / im.width);
  const c = canvas(w, h), g = c.getContext('2d');
  g.drawImage(im, 0, 0, w, h);
  // Multiply with subtle warm (#d9b98c) or cold (#8aa6c8) atmospheric tint
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = warm ? '#d9b98c' : '#8aa6c8';
  g.fillRect(0, 0, w, h);
  // Feather all four borders softly to black/transparent so screen-blend NEVER shows any rectangle border!
  g.globalCompositeOperation = 'destination-in';
  const gx = g.createLinearGradient(0, 0, w, 0);
  gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(0.10, 'rgba(0,0,0,1)');
  gx.addColorStop(0.90, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gx; g.fillRect(0, 0, w, h);
  const gy = g.createLinearGradient(0, 0, 0, h);
  gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(0.10, 'rgba(0,0,0,1)');
  gy.addColorStop(0.90, 'rgba(0,0,0,1)'); gy.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gy; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  return (CACHE[id] = c);
}

// Draws the entire continuous global fog stack at global frame `tg` (NEVER resets across cuts!)
function fogAt(g, tg, fogWarm = 0.5, extra = null) {
  const layers = WA.P.FOG.layers;
  const warm = fogWarm >= 0.45;
  g.save();
  g.globalCompositeOperation = 'screen';
  for (const [key, spec] of Object.entries(layers)) {
    let a = lerpKeys(spec.keys, tg);
    if (extra && extra[key]) a = Math.max(a, extra[key]);
    // Keep photographic Resource Boy fog atmospheric & silky without washing out cut-frame luma (preserve opening b00 reveal)
    if (!(key === 'fogBillow' && tg < 26)) a *= 0.62;
    if (a <= 0.008) continue;
    const im = fogPlate(key, warm); if (!im) continue;
    // Continuous screen-space drift wrapped cleanly with twin tiles so fog NEVER jumps or resets!
    const tileW = W * 1.65;
    const dx = ((tg * spec.drift[0] * 1.4) % tileW + tileW) % tileW;
    const dy = Math.sin(tg * 0.006 + key.length) * 36 + Math.cos(tg * 0.0035 + key.length * 1.7) * 28;
    g.globalAlpha = clamp(a, 0, 0.95);
    g.drawImage(im, dx - tileW * 0.55, spec.y + dy * 0.35, tileW, spec.h);
    g.drawImage(im, dx - tileW * 1.55, spec.y + dy * 0.35, tileW, spec.h);
  }
  g.restore();
}

// Optional back ground-fog helper for sets (d=0.95 behind rigs, same continuous drift!)
function fogGroundBack(g, tg, alphaMul = 0.75, warm = true) {
  const spec = WA.P.FOG.layers.fogGround;
  const a = lerpKeys(spec.keys, tg) * alphaMul;
  if (a <= 0.01) return;
  const im = fogPlate('fogGround', warm); if (!im) return;
  const tileW = W * 1.65;
  const dx = ((tg * spec.drift[0] * 1.4) % tileW + tileW) % tileW;
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = clamp(a, 0, 0.8);
  g.drawImage(im, dx - tileW * 0.55, 1180, tileW, 840);
  g.drawImage(im, dx - tileW * 1.55, 1180, tileW, 840);
  g.restore();
}

// ---------------------------------------------------------------- §1.9 Global Persistent Motes (90 sprites, seed 11)
const MOTES_DATA = (() => {
  const out = [];
  for (let i = 0; i < 90; i++) {
    out.push({
      x0: hash(i * 3.17 + 11) * (W + 240) - 120,
      y0: hash(i * 7.73 + 22) * (H + 240) - 120,
      sp: 0.65 + hash(i * 1.91 + 33) * 0.9,
      sz: 2.2 + hash(i * 5.41 + 44) * 3.8,
      a0: 0.12 + hash(i * 9.13 + 55) * 0.23,
      ph: hash(i * 2.57 + 66) * TAU,
    });
  }
  return out;
})();

function globalMotes(g, tg, moteScale = 1.0, rotDeg = 0) {
  initSprites();
  const t = h12(tg);
  const sp = SPR.mote;
  const bw = W + 240, bh = H + 240;
  g.save();
  g.globalCompositeOperation = 'lighter';
  if (Math.abs(rotDeg) > 0.05) {
    g.translate(W / 2, H / 2); g.rotate(rotDeg * DEG); g.translate(-W / 2, -H / 2);
  }
  for (let i = 0; i < MOTES_DATA.length; i++) {
    const m = MOTES_DATA[i];
    const x = (((m.x0 - tg * 0.35 * m.sp) % bw) + bw) % bw - 120;
    const y = (((m.y0 - tg * 0.22 * m.sp) % bh) + bh) % bh - 120;
    const shimmer = 0.55 + 0.45 * Math.sin(t * 0.09 * m.sp + m.ph);
    const a = clamp(m.a0 * moteScale * shimmer, 0, 0.65);
    if (a < 0.02) continue;
    const r = m.sz * 2.4;
    g.globalAlpha = a;
    g.drawImage(sp, x - r, y - r, r * 2, r * 2);
  }
  g.restore();
}

// ---------------------------------------------------------------- Flame / Candle / Column / Odometer (all filter-free!)
function flame(g, x, y, s, tg, seed = 0, a = 1) {
  if (a <= 0.01) return;
  const f = flicker(tg / FPS, seed, 0.10), sway = (noise(h12(tg) / 7 + seed * 9) - 0.5) * 5 * s;
  lightWash(g, x, y - 20 * s, 190 * s * f, 'warm', 0.48 * a);
  g.save(); g.globalCompositeOperation = 'lighter';
  g.translate(x, y); g.beginPath();
  g.moveTo(-9 * s, 0); g.quadraticCurveTo(-11 * s, -26 * s, sway, -48 * s * f); g.quadraticCurveTo(11 * s, -26 * s, 9 * s, 0); g.closePath();
  const fg = g.createLinearGradient(0, 0, 0, -48 * s);
  fg.addColorStop(0, `rgba(255,170,70,${a})`); fg.addColorStop(0.4, `rgba(255,236,180,${a})`); fg.addColorStop(1, 'rgba(255,250,230,0)');
  g.fillStyle = fg; g.fill(); g.restore();
}
function candle(g, x, y, s, tg, seed, a = 1) {
  g.save(); const gr = g.createLinearGradient(x - 22 * s, 0, x + 22 * s, 0);
  gr.addColorStop(0, '#5c4a36'); gr.addColorStop(0.35, '#d8c39a'); gr.addColorStop(1, '#4a3a2a');
  g.fillStyle = gr; g.fillRect(x - 22 * s, y + 4 * s, 44 * s, 220 * s);
  g.fillStyle = '#e8d6b0'; g.beginPath(); g.ellipse(x, y + 4 * s, 22 * s, 7 * s, 0, 0, TAU); g.fill();
  g.strokeStyle = '#1a120c'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(x, y + 4 * s); g.lineTo(x, y - 4 * s); g.stroke(); g.restore();
  if (a > 0) flame(g, x, y - 2 * s, s, tg, seed, a);
}
function column(w = 240, h = 3200, blur = 10) {
  const id = 'col|' + w + h + blur; if (CACHE[id]) return CACHE[id];
  const c = canvas(w + blur * 6, h), g = c.getContext('2d');
  g.filter = `blur(${blur}px)`; g.translate(blur * 3, 0);
  const gr = g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, '#060505'); gr.addColorStop(0.7, '#0d0a08'); gr.addColorStop(0.92, '#3a2818'); gr.addColorStop(1, '#0a0806');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#080605'; g.fillRect(-30, 300, w + 60, 70); g.fillRect(-40, 370, w + 80, 40);
  g.filter = 'none';
  return (CACHE[id] = c);
}

// Brass mechanical odometer counter (s06_odometer, §4.1: 5-reel / month-year counter with alpha-masked glintSprite!)
function brassOdometer(g, items, x, y, tg, aF, bF, o = {}) {
  const w = o.w || 820, h = o.h || 310;
  // Build static brass housing once so glintSprite can alpha-mask cleanly to the exact housing silhouette!
  const id = `brassBox|${w}|${h}`;
  let box = CACHE[id];
  if (!box) {
    box = canvas(w, h);
    const bg = box.getContext('2d');
    const r = 22;
    bg.beginPath(); bg.roundRect(4, 4, w - 8, h - 8, r);
    const metal = bg.createLinearGradient(0, 0, 0, h);
    metal.addColorStop(0, '#5a4424'); metal.addColorStop(0.18, '#9e7a3c');
    metal.addColorStop(0.45, '#3b2c17'); metal.addColorStop(0.82, '#6d5228'); metal.addColorStop(1, '#261b0e');
    bg.fillStyle = metal; bg.fill();
    bg.lineWidth = 4; bg.strokeStyle = 'rgba(235,204,132,0.55)'; bg.stroke();
    // Recessed dark charcoal drum aperture
    bg.beginPath(); bg.roundRect(28, 30, w - 56, h - 60, 12);
    const drum = bg.createLinearGradient(0, 30, 0, h - 30);
    drum.addColorStop(0, '#070605'); drum.addColorStop(0.22, '#1d1814');
    drum.addColorStop(0.5, '#27211b'); drum.addColorStop(0.78, '#1b1612'); drum.addColorStop(1, '#070605');
    bg.fillStyle = drum; bg.fill();
    bg.lineWidth = 2.5; bg.strokeStyle = 'rgba(218,184,108,0.45)'; bg.stroke();
    // Corner rivets
    [[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18]].forEach(([rx, ry]) => {
      bg.fillStyle = '#c8a256'; bg.beginPath(); bg.arc(rx, ry, 5, 0, TAU); bg.fill();
      bg.fillStyle = '#24190c'; bg.beginPath(); bg.arc(rx + 1, ry + 1, 2.5, 0, TAU); bg.fill();
    });
    CACHE[id] = box;
  }

  // Contact shadow + brass housing
  contactShadow(g, x, y + h * 0.54, w * 0.92, 0.72);
  g.save(); g.translate(x, y);
  g.drawImage(box, -w / 2, -h / 2);

  // Stepped 12-fps rolling drum text with soft top/bottom vignette mask (no hard clip edge)
  const t = h12(tg);
  const steps = items.length - 1;
  const p = span(t, aF, bF) * steps, i = Math.min(steps, Math.floor(p)), f = p - i, k = i >= steps ? 0 : E.inOut(f);
  const lineH = 148, moving = k > 0.06 && k < 0.94, v = moving ? Math.sin(k * Math.PI) : 0;
  const oc = CACHE._odoReel || (CACHE._odoReel = canvas(w - 72, h - 72));
  if (oc.width !== w - 72 || oc.height !== h - 72) { oc.width = w - 72; oc.height = h - 72; }
  const og = oc.getContext('2d'); og.clearRect(0, 0, oc.width, oc.height);
  og.save(); og.font = WA.F.playIt(124); og.textAlign = 'center'; og.textBaseline = 'middle';
  try { og.fontVariantNumeric = 'lining-nums'; } catch (e) {}
  const ox = oc.width / 2, oy = oc.height / 2;
  const drawItem = (idx, yy) => {
    if (idx < 0 || idx >= items.length) return;
    og.save();
    if (v > 0.05) {
      for (let s = -2; s <= 2; s++) { og.globalAlpha = (1 - Math.abs(s) / 3.2) * 0.28; og.fillStyle = '#F2E5C8'; og.fillText(items[idx], ox, yy + s * 9 * v); }
    }
    og.globalAlpha = 1; og.fillStyle = '#F5E7CA'; og.fillText(items[idx], ox, yy);
    og.restore();
  };
  drawItem(i, oy - k * lineH);
  if (i + 1 < items.length) drawItem(i + 1, oy + (1 - k) * lineH);
  // Vertical cylinder shade + fade mask
  og.globalCompositeOperation = 'destination-in';
  const mg = og.createLinearGradient(0, 0, 0, oc.height);
  mg.addColorStop(0, 'rgba(0,0,0,0)'); mg.addColorStop(0.20, 'rgba(0,0,0,1)');
  mg.addColorStop(0.80, 'rgba(0,0,0,1)'); mg.addColorStop(1, 'rgba(0,0,0,0)');
  og.fillStyle = mg; og.fillRect(0, 0, oc.width, oc.height);
  og.restore();
  g.drawImage(oc, -oc.width / 2, -oc.height / 2);
  g.restore();
  return { step: i, moving, box };
}

WA.K = {
  PLATE, SURF, sec, pp, plate, fill, wl,
  initSprites, inkPool, contactShadow, pinGlint, lightWash, lightShaft,
  outlineSprite, glintSprite, plateBlur, staticVeg, fgProp, darkSil, rimLight, contact,
  RIGS, RIG_ASSETS, drawRig,
  fogPlate, fogAt, fogGroundBack, globalMotes,
  flame, candle, column, brassOdometer,
};
})();

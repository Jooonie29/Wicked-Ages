// Wicked Ages rework engine: core (math, easing, assets, primitives). Loaded first; the other modules extend window.WA.
// Ported from engine.js (backup/1/), which is now a reference only.
(function () {
'use strict';
const TL = window.TL, FPS = TL.fps, W = TL.W, H = TL.H;
const params = new URLSearchParams(location.search), SCALE = parseFloat(params.get('scale') || '1');
const C = { black: '#16120F', bone: '#ECE4D4', boneDim: '#cfc6b4', gold: '#B08A3E', goldHi: '#DDBF73', goldLo: '#6b5224',
  crimson: '#7A1C1A', crimsonHi: '#A1302B', slate: '#3a4046', slateHi: '#59636b', parchment: '#d8c9a6', cream: '#f4e6cc' };
const TAU = Math.PI * 2, DEG = Math.PI / 180;

// ---------- timing ----------
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a, b, k) => a + (b - a) * k;
const span = (t, a, b) => clamp((t - a) / (b - a));
function bez(x1, y1, x2, y2) {   // CSS cubic-bezier easing
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = s => ((ax * s + bx) * s + cx) * s, Y = s => ((ay * s + by) * s + cy) * s;
  return k => {
    k = clamp(k); if (k === 0 || k === 1) return k;
    let lo = 0, hi = 1, s = k;
    for (let i = 0; i < 40; i++) { if (X(s) < k) lo = s; else hi = s; s = (lo + hi) / 2; }
    return Y(s);
  };
}
const E = {
  expoOut: bez(.16, 1, .3, 1), easeIn: bez(.42, 0, 1, 1), strongIn: bez(.7, 0, .84, 0), under: bez(.25, .46, .45, .94),
  card: bez(.12, .8, .3, 1), pan: bez(.33, 0, .67, 1), inOut: bez(.65, 0, .35, 1), outQuad: k => 1 - (1 - clamp(k)) ** 2,
  inQuad: k => clamp(k) ** 2, outCubic: k => 1 - (1 - clamp(k)) ** 3,
};
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(hash(i), hash(i + 1), u); };
const held = (t, poses = 12) => Math.floor(t * poses + 1e-6) / poses;          // held poses for cut-out micro-motion
const flicker = (lt, seed = 0, amt = 0.06) => 1 + amt * (noise(held(lt, 8) * 8 * 0.37 + seed * 17) * 2 - 1); // 4–8% over 6–9 f

// ---------- assets ----------
const IMG = {}, CACHE = {};
function loadImage(key, path) {
  return new Promise((res, rej) => {
    const im = new Image(); im.onload = () => { IMG[key] = im; res(im); };
    im.onerror = () => rej(new Error('missing asset ' + path)); im.src = '../assets/' + path;
  });
}
function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h)); return c; }
function blurred(key, px, down = 0.25) {   // a pre-blurred, downsized copy (foreground silhouettes, defocused plates)
  const id = key + '|b' + px + '|' + down; if (CACHE[id]) return CACHE[id];
  const im = IMG[key], pad = px * 2.5, c = canvas((im.width + pad * 2) * down, (im.height + pad * 2) * down), g = c.getContext('2d');
  g.filter = `blur(${px * down}px)`; g.drawImage(im, pad * down, pad * down, im.width * down, im.height * down);
  c.pad = pad; c.down = down; c.src = im; return (CACHE[id] = c);
}
function graded(key, look) {   // cached regrades: 'cold' = the warm-to-cold slate flip, 'dim' = darker
  const id = key + '|' + look; if (CACHE[id]) return CACHE[id];
  const im = IMG[key], c = canvas(im.width, im.height), g = c.getContext('2d');
  if (look === 'cold') {
    g.filter = 'grayscale(0.9) brightness(0.78) contrast(1.12)'; g.drawImage(im, 0, 0); g.filter = 'none';
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#a9bac8'; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(30,38,46,0.35)'; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0);   // keep cut-out alpha
  } else if (look === 'dim') {
    g.filter = 'brightness(0.55) saturate(0.8)'; g.drawImage(im, 0, 0);
  } else if (look === 'silhouette') {
    g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0b0907'; g.fillRect(0, 0, c.width, c.height);
  }
  c.src = im; return (CACHE[id] = c);
}
const isz = im => [im.src && im.src.width ? im.src.width : im.width, im.src && im.src.height ? im.src.height : im.height];

// ---------- drawing primitives (all in 1080x1920 frame units; the page applies SCALE) ----------
// Plate, cover-fitted; (fx, fy) is the image point put at the frame centre, z > 1 zooms in.
function plate(g, im, { fx = 0.5, fy = 0.5, z = 1, alpha = 1, free = false } = {}) {
  const [iw, ih] = isz(im), s = Math.max(W / iw, H / ih) * z, dw = iw * s, dh = ih * s;
  let dx = W / 2 - fx * dw, dy = H / 2 - fy * dh;
  if (!free) { dx = clamp(dx, W - dw, 0); dy = clamp(dy, H - dh, 0); }
  g.save(); g.globalAlpha *= alpha;
  if (im.pad !== undefined) g.drawImage(im, dx - im.pad * s, dy - im.pad * s, dw + im.pad * 2 * s, dh + im.pad * 2 * s);
  else g.drawImage(im, dx, dy, dw, dh);
  g.restore();
}
// Cut-out with its anchor (ax, ay of the image) at (x, y), drawn h tall. Brown-room shadow: 60%, 11 px down, blur 30.
function cut(g, im, x, y, h, { ax = 0.5, ay = 1, rot = 0, flip = false, alpha = 1, shadow = true, sx = 1, sy = 1, filter = null } = {}) {
  const [iw, ih] = isz(im), s = h / ih, w = iw * s;
  g.save(); g.translate(x, y); if (rot) g.rotate(rot * DEG); g.scale((flip ? -1 : 1) * sx, sy); g.globalAlpha *= alpha;
  if (filter) g.filter = filter;
  if (shadow) { g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 30 * SCALE; g.shadowOffsetY = 11 * SCALE; }
  if (im.pad !== undefined) g.drawImage(im, -ax * w - im.pad * s, -ay * h - im.pad * s, w + im.pad * 2 * s, h + im.pad * 2 * s);
  else g.drawImage(im, -ax * w, -ay * h, w, h);
  g.restore();
  return { x: x - ax * w, y: y - ay * h, w, h, s };
}
// Picture-light / torch cone: warm gold ellipse, screen blend.
function cone(g, x, y, rx, ry, a = 0.5, warm = true) {
  g.save(); g.globalCompositeOperation = 'screen'; g.translate(x, y); g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  if (warm) { gr.addColorStop(0, `rgba(244,218,131,${a})`); gr.addColorStop(0.35, `rgba(176,138,62,${a * 0.55})`); gr.addColorStop(0.7, `rgba(107,82,36,${a * 0.2})`); gr.addColorStop(1, 'rgba(107,82,36,0)'); }
  else { gr.addColorStop(0, `rgba(190,210,226,${a})`); gr.addColorStop(0.5, `rgba(90,110,128,${a * 0.4})`); gr.addColorStop(1, 'rgba(60,70,80,0)'); }
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
}
function darken(g, a, col = '#000') { g.save(); g.globalAlpha = a; g.fillStyle = col; g.fillRect(-W, -H, W * 3, H * 3); g.restore(); }
// Dust motes in a box: slow drift, twinkle, gold-bone.
function motes(g, lt, n, [bx, by, bw, bh], seed = 1, { size = 1, alpha = 0.55 } = {}) {
  g.save(); g.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) {
    const h1 = hash(i * 3.1 + seed), h2 = hash(i * 7.7 + seed * 2), h3 = hash(i * 1.3 + seed * 5);
    const x = bx + ((h1 * bw + lt * (8 + h3 * 14) + Math.sin(lt * 0.7 + i) * 12) % bw + bw) % bw;
    const y = by + ((h2 * bh - lt * (10 + h1 * 22)) % bh + bh) % bh;
    const r = (1.5 + h3 * 3.5) * size, tw = 0.45 + 0.55 * Math.sin(lt * (2 + h2 * 3) + i * 1.7) ** 2;
    const gr = g.createRadialGradient(x, y, 0, x, y, r * 3);
    gr.addColorStop(0, `rgba(240,222,170,${alpha * tw})`); gr.addColorStop(1, 'rgba(240,222,170,0)');
    g.fillStyle = gr; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  }
  g.restore();
}
// Soft candle bokeh dots.
function bokeh(g, lt, pts, { alpha = 0.35, r = 30 } = {}) {
  g.save(); g.globalCompositeOperation = 'screen';
  pts.forEach(([x, y, s = 1], i) => {
    const rr = r * s, xx = x + Math.sin(lt * 0.4 + i) * 6, yy = y - lt * 4 * s, f = flicker(lt, i, 0.12);
    const gr = g.createRadialGradient(xx, yy, 0, xx, yy, rr);
    gr.addColorStop(0, `rgba(255,214,140,${alpha * f})`); gr.addColorStop(0.6, `rgba(220,160,80,${alpha * 0.45 * f})`); gr.addColorStop(1, 'rgba(200,140,60,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(xx, yy, rr, 0, TAU); g.fill();
  });
  g.restore();
}
// ---------- type ----------
const F = {
  cap: s => `italic 600 ${s}px "Cormorant Garamond"`,       // V2 body captions (Italic 600)
  sc: s => `700 ${s}px "Cormorant SC"`,                     // Small caps tags & titles
  bold: s => `700 ${s}px "Cormorant"`,
  boldIt: s => `italic 700 ${s}px "Cormorant"`,
  med: s => `500 ${s}px "Cormorant"`,
};
function textShadow(g, a = 0.8, blur = 16, dy = 4) { g.shadowColor = `rgba(8,6,5,${a})`; g.shadowBlur = blur * SCALE; g.shadowOffsetY = dy * SCALE; g.shadowOffsetX = 0; }
function noShadow(g) { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0; }
function goldFill(g, y, size) { const gr = g.createLinearGradient(0, y - size * 0.8, 0, y + size * 0.1); gr.addColorStop(0, '#EBD08A'); gr.addColorStop(0.55, '#C9A24E'); gr.addColorStop(1, '#9C7632'); return gr; }
// Word pop: hard-in, scale from s0 to 1 in n frames, expoOut.
const pop = (lt, at, s0 = 0.78, n = 10) => mix(s0, 1, E.expoOut(span(lt, at, at + n / FPS)));

// T8 label (Cormorant SC Bold, gold, tracked +0.04em). align 'left' | 'center' | 'right'. Optional underline/strike wipe.
function label(g, text, x, y, lt, at, o = {}) {
  if (lt < at || (o.until !== undefined && lt >= o.until)) return null;
  const { size = 66, align = 'center', colour = null, under = null, strike = null, rot = 0, s0 = 0.86, n = 7 } = o;
  g.save(); g.font = F.sc(size); g.letterSpacing = `${0.04 * size}px`; g.textBaseline = 'alphabetic';
  const w = g.measureText(text).width - 0.04 * size, k = pop(lt, at, s0, n);
  const ox = align === 'center' ? -w / 2 : align === 'right' ? -w : 0;
  g.translate(x, y); if (rot) g.rotate(rot * DEG); g.scale(k, k);
  textShadow(g, 0.85, 18, 4); g.fillStyle = colour || goldFill(g, 0, size); g.fillText(text, ox, 0); noShadow(g);
  const lineIn = (c, yy, th) => { const kk = E.under(span(lt, at + 2 / FPS, at + 9 / FPS)); if (kk > 0) { g.fillStyle = c; g.fillRect(ox - 6, yy, (w + 12) * kk, th); } };
  if (under) lineIn(under, size * 0.2, Math.max(6, size * 0.09));
  if (strike) lineIn(strike, -size * 0.3, Math.max(7, size * 0.1));
  g.restore();
  return { w, ox };
}
// T6 torn tag: foil (gold strip, black text) or parchment strip. Width wipe 11 f easeOutQuad, torn left/right edges.
function tag(g, text, x, y, lt, at, o = {}) {
  if (lt < at || (o.until !== undefined && lt >= o.until)) return;
  const { size = 64, rot = -3, kind = 'foil', sub = null, subAt = at + 6 / FPS, align = 'left' } = o;
  g.save(); g.font = F.sc(size); g.letterSpacing = `${0.04 * size}px`;
  const tw = g.measureText(text).width, padX = size * 0.45, bw = tw + padX * 2, bh = size * 1.32;
  const k = E.outQuad(span(lt, at, at + 11 / FPS)), cw = mix(Math.min(90, bw), bw, k);
  g.translate(x - (align === 'center' ? bw / 2 : 0), y); g.rotate(rot * DEG);
  const seed = text.length * 13.7, edge = (yy, side) => (noise(yy * 0.09 + seed + side * 50) - 0.5) * 9 + (hash(Math.floor(yy / 3) + seed + side) - 0.5) * 2.2;
  const path = () => {
    g.beginPath(); g.moveTo(edge(0, 0), -bh / 2);
    for (let yy = -bh / 2; yy <= bh / 2; yy += 4) g.lineTo(cw + edge(yy, 1), yy);
    for (let yy = bh / 2; yy >= -bh / 2; yy -= 4) g.lineTo(edge(yy, 0), yy);
    g.closePath();
  };
  g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 18 * SCALE; g.shadowOffsetY = 8 * SCALE;
  path();
  if (kind === 'foil') { const gr = g.createLinearGradient(0, -bh / 2, cw, bh / 2); gr.addColorStop(0, '#9b7634'); gr.addColorStop(0.45, '#D9B969'); gr.addColorStop(0.6, '#B08A3E'); gr.addColorStop(1, '#8a6a2c'); g.fillStyle = gr; }
  else g.fillStyle = C.parchment;
  g.fill(); noShadow(g);
  g.strokeStyle = kind === 'foil' ? 'rgba(246,232,190,0.55)' : 'rgba(250,244,228,0.7)'; g.lineWidth = 1.6; path(); g.stroke();   // fibre rim
  g.save(); path(); g.clip(); g.fillStyle = kind === 'foil' ? C.black : C.crimson; g.textBaseline = 'middle'; g.fillText(text, padX, size * 0.06); g.restore();
  g.restore();
  if (sub) label(g, sub, x + (align === 'center' ? 0 : 10), y + bh * 0.5 + size * 0.95, lt, subAt, { size: size * 0.62, align: align === 'center' ? 'center' : 'left', colour: C.bone, rot });
}
// T5 year stamp: Cormorant Bold, cream, underline wipe 7 f. parts = [{text, at}] build left to right.
function stamp(g, parts, x, y, lt, o = {}) {
  const { size = 190, align = 'center', line = C.gold, lineAt = null, colour = C.cream, track = 0.02 } = o;
  g.save(); g.font = F.bold(size); g.letterSpacing = `${track * size}px`;
  const ws = parts.map(p => g.measureText(p.text).width), sp = size * 0.26, total = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  let xx = align === 'center' ? x - total / 2 : x;
  textShadow(g, 0.85, 22, 6);
  parts.forEach((p, i) => {
    if (lt >= p.at) { const k = pop(lt, p.at, 0.8, 9); g.save(); g.translate(xx + ws[i] / 2, y); g.scale(k, k); g.fillStyle = colour; g.fillText(p.text, -ws[i] / 2, 0); g.restore(); }
    xx += ws[i] + sp;
  });
  noShadow(g);
  const la = lineAt ?? parts[parts.length - 1].at;
  const kk = E.under(span(lt, la + 1 / FPS, la + 8 / FPS));
  if (kk > 0) { g.fillStyle = line; const x0 = align === 'center' ? x - total / 2 : x; g.fillRect(x0, y + size * 0.16, total * kk, Math.max(10, size * 0.07)); }
  g.restore();
}
// T14 big roman word (fits the safe width), word pop; optional underline colour.
function big(g, text, x, y, lt, at, o = {}) {
  if (lt < at) return;
  const { size = 300, colour = C.bone, under = null, maxW = 860, s0 = 0.72 } = o;
  g.save(); let sz = size; g.font = F.bold(sz); let w = g.measureText(text).width;
  if (w > maxW) { sz = sz * maxW / w; g.font = F.bold(sz); w = g.measureText(text).width; }
  const k = pop(lt, at, s0, 10); g.translate(x, y); g.scale(k, k);
  textShadow(g, 0.9, 30, 8); g.fillStyle = colour; g.fillText(text, -w / 2, 0); noShadow(g);
  if (under) { const kk = E.under(span(lt, at + 2 / FPS, at + 9 / FPS)); g.fillStyle = under; g.fillRect(-w / 2, sz * 0.12, w * kk, Math.max(12, sz * 0.06)); }
  g.restore();
}
// T7 tilted heavy caps.
function tilt(g, text, x, y, lt, at, o = {}) {
  if (lt < at) return;
  const { size = 170, rot = -12, colour = '#e0cabc' } = o;
  g.save(); g.font = F.bold(size); g.letterSpacing = `${0.04 * size}px`; const w = g.measureText(text).width;
  const k = pop(lt, at, 0.74, 10); g.translate(x, y); g.rotate(rot * DEG); g.scale(k, k);
  textShadow(g, 0.9, 26, 8); g.fillStyle = colour; g.fillText(text, -w / 2, size * 0.32); g.restore();
}
// Odometer column of strings: rolls from index i0 to i1 over [a, b] (easeInOut per step), vertical blur between steps.
function odometer(g, items, x, y, lt, a, b, o = {}) {
  const { size = 150, font = F.boldIt, colour = C.cream, align = 'center', steps = items.length - 1 } = o;
  const p = span(lt, a, b) * steps, i = Math.min(steps, Math.floor(p)), f = p - i, k = i >= steps ? 0 : E.inOut(f);
  const lineH = size * 1.05;
  g.save(); g.font = font(size); g.textBaseline = 'middle'; g.textAlign = align;
  g.beginPath(); g.rect(x - 700, y - lineH * 0.62, 1400, lineH * 1.24); g.clip();
  const moving = k > 0.05 && k < 0.95;
  textShadow(g, 0.85, 20, 5);
  [0, 1].forEach(j => {
    const idx = i + j; if (idx >= items.length) return;
    const yy = y + (j - k) * lineH;
    if (moving) { g.save(); g.globalAlpha = 0.5; g.fillStyle = colour; g.fillText(items[idx], x, yy - 10); g.fillText(items[idx], x, yy + 10); g.restore(); }
    g.fillStyle = colour; g.fillText(items[idx], x, yy);
  });
  g.restore();
  return { step: i, moving };
}

// ---------- the Wicked Ages crest: Hourglass Eye, rebuilt as vector from refs/wicked-ages-avatar-800.png ----------
// 800-unit geometry: almond x 130–670 at y 393 (two arcs R 303.4, centres (400,531.4) and (400,254.6)), gold iris r 120,
// black hourglass bars y 303 and 483 (x 350–450), waist x 393–407 at y 393.
function crest(g, cx, cy, size, { glow = 0, iris = 1 } = {}) {
  const s = size / 800; g.save(); g.translate(cx - 400 * s, cy - 393 * s); g.scale(s, s);
  const R = 303.4, a1 = Math.asin(270 / R);
  if (glow > 0) { g.save(); g.shadowColor = `rgba(221,191,115,${0.6 * glow})`; g.shadowBlur = 60 * glow * SCALE * s * 3; }
  g.beginPath(); g.arc(400, 531.4, R, -Math.PI / 2 - a1, -Math.PI / 2 + a1); g.arc(400, 254.6, R, Math.PI / 2 - a1, Math.PI / 2 + a1); g.closePath();
  g.fillStyle = C.bone; g.fill(); if (glow > 0) g.restore();
  g.save(); g.clip();
  g.beginPath(); g.arc(400, 393, 120 * iris, 0, TAU); g.fillStyle = C.gold; g.fill();
  g.fillStyle = C.black;
  g.beginPath(); g.moveTo(350, 303); g.lineTo(450, 303); g.lineTo(450, 313); g.lineTo(407, 393); g.lineTo(450, 473); g.lineTo(450, 483); g.lineTo(350, 483); g.lineTo(350, 473); g.lineTo(393, 393); g.lineTo(350, 313); g.closePath();
  g.fill(); g.restore(); g.restore();
}
// ---------- additions for the rework ----------
Object.assign(E, { linear: k => clamp(k), cubicOut: bez(.33, 1, .68, 1), cubicIn: bez(.32, 0, .67, 0), cubicInOut: bez(.65, 0, .35, 1),
  expoIn: bez(.7, 0, .84, 0), expoInOut: bez(.87, 0, .13, 1), easeInOut: bez(.42, 0, .58, 1), sOut: bez(.22, 1, .36, 1),
  outBack: k => { const t = clamp(k) - 1, c1 = 1.05, c3 = c1 + 1; return 1 + c3 * t * t * t + c1 * t * t; },
});
const stepT = (t, fps = 12) => Math.floor(t * fps + 1e-6) / fps;       // stepped props (A1): hands, crumple, cards
const h12 = tg => Math.floor(tg * 0.4 + 1e-6) / 0.4;                   // 12 fps hold in global frames (3,2,3,2...)
const sin12 = (t, hz, ph = 0) => Math.sin(TAU * (t / FPS) * hz + ph);  // t already h12-held
const noise12 = (t, seed = 0) => noise(t * 0.17 + seed * 13.7) * 2 - 1;
const pulse = (t, t0, up = 3, dn = 8) => t < t0 ? 0 : t < t0 + up ? E.expoOut((t - t0) / up) : Math.max(0, 1 - (t - t0 - up) / dn);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerpKeys = (keys, x) => {   // [[x, v], ...] piecewise linear
  if (x <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (x < keys[i][0]) { const [x0, v0] = keys[i - 1], [x1, v1] = keys[i]; return mix(v0, v1, (x - x0) / (x1 - x0)); }
  return keys[keys.length - 1][1];
};
function prng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
// clear and reset a context to device pixels
function reset(g, fill = null) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  if (fill) { g.fillStyle = fill; g.fillRect(0, 0, g.canvas.width, g.canvas.height); } else g.clearRect(0, 0, g.canvas.width, g.canvas.height);
}
F.play = s => `400 ${s}px "Instrument Serif"`; F.playIt = s => `italic 400 ${s}px "Instrument Serif"`;
const PRELOAD_FONTS = ['400 132px "Instrument Serif"', 'italic 400 132px "Instrument Serif"',
  '400 64px "Instrument Sans"', '500 64px "Instrument Sans"', '600 64px "Instrument Sans"',
  '700 66px "Cormorant SC"', '700 100px "Cormorant"', '500 100px "Cormorant"'];
window.WA = { TL, FPS, W, H, SCALE, C, TAU, DEG, clamp, mix, span, bez, E, hash, noise, held, flicker, IMG, CACHE, loadImage, blurred, graded,
  canvas, isz, plate, cut, cone, darken, motes, bokeh, F, textShadow, noShadow, goldFill, pop, label, tag, stamp, big, tilt, odometer, crest,
  stepT, h12, sin12, noise12, pulse, smooth, lerpKeys, prng, reset, PRELOAD_FONTS, params };
})();

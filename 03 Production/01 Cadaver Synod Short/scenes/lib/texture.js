// Texture system (V4 HD Cinema Grain):
//   - Ultra-fine 1px soft-light cinema film micro-grain (enhances sharpness & shadow smoothness, ZERO blurry wrinkles or polka-dot mud!)
//   - ONE uniform elliptical vignette across the entire short
//   - Smooth 12-frame grade cross-fade + lumaBridge multiplier
//   - Full-clarity native cut-outs & props (ZERO coarse halftone stamped over faces!)
(function () {
'use strict';
const { SCALE, canvas, clamp, mix, smooth, IMG } = WA;
const T = WA.P.TEX, G = WA.P.GRADE;
let GRAIN_PAT = null, VIG = null;

// Crisp 1-pixel photographic luminance film grain tile (pre-signed alpha for ultra-fast source-over blit < 0.3 ms!)
function filmGrainTile(sz = 256) {
  const c = canvas(sz, sz), g = c.getContext('2d'), im = g.createImageData(sz, sz), d = im.data;
  let s = 8971337;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const amp = (T.grainA ?? 0.055) * 180; // ~10/255 max per-pixel grain delta -> crisp 35mm micro-grain, zero mud!
  for (let i = 0; i < sz * sz * 4; i += 4) {
    const v = rnd() + rnd() - 1; // triangular [-1..1]
    d[i] = d[i + 1] = d[i + 2] = v > 0 ? 255 : 0;
    d[i + 3] = Math.min(24, Math.round(Math.abs(v) * amp));
  }
  g.putImageData(im, 0, 0);
  return c;
}

// §1.3: ONE consistent elliptical multiply vignette for all 64.5 s (built once at 270x480)
function buildVignette(w, h) {
  const c = canvas(w, h), g = c.getContext('2d'), id = g.createImageData(c.width, c.height), d = id.data, V = T.vignette;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const nx = (x / c.width - 0.5) * 2, ny = (y / c.height - 0.5) * 2;
    const r = Math.hypot(nx, ny), wy = ny / (r || 1);
    const edge = wy > 0 ? mix(V.side, V.bottom, wy) : mix(V.side, V.top, -wy);
    const m = 1 - (1 - edge) * smooth(V.r0, V.r1, r);
    const v = Math.round(clamp(m) * 255), i = (y * c.width + x) * 4;
    d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
  }
  g.putImageData(id, 0, 0);
  return c;
}

function init() {
  const grTile = filmGrainTile(T.grainTile || 256);
  GRAIN_PAT = grTile.getContext('2d').createPattern(grTile, 'repeat');
  VIG = buildVignette(270, 480);
}

function hex2rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mixHex(a, b, k) {
  const ca = hex2rgb(a), cb = hex2rgb(b);
  return `rgb(${Math.round(mix(ca[0], cb[0], k))},${Math.round(mix(ca[1], cb[1], k))},${Math.round(mix(ca[2], cb[2], k))})`;
}

function parseRgb(s) {
  const m = s.match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  return m ? [+m[1], +m[2], +m[3]] : [10, 8, 7];
}
function mixRgb(a, b, k) {
  if (a === b || k <= 0.001) return a;
  if (k >= 0.999) return b;
  const ca = parseRgb(a), cb = parseRgb(b);
  return `rgb(${Math.round(mix(ca[0], cb[0], k))},${Math.round(mix(ca[1], cb[1], k))},${Math.round(mix(ca[2], cb[2], k))})`;
}

// §1.3 step 4: smooth cross-faded grade + optional dark dip (zero discontinuous black-floor snap!)
function tone(g, lookA = 'warm', lookB = null, mixK = 0, lumaMul = 1) {
  const cw = g.canvas.width, ch = g.canvas.height;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none'; g.globalAlpha = 1;
  const gA = G.looks[lookA] || G.looks.warm;
  const gB = (lookB && G.looks[lookB]) || gA;
  const k = clamp(mixK);
  const hiCol = k > 0.001 && lookA !== lookB ? mixHex(gA.hi, gB.hi, k) : gA.hi;
  const hiA = mix(gA.hiA, gB.hiA, k);
  if (hiA > 0.002) {
    g.globalCompositeOperation = 'soft-light'; g.globalAlpha = hiA; g.fillStyle = hiCol; g.fillRect(0, 0, cw, ch);
  }
  // Smoothly interpolated black-floor discipline & highlight parchment cap
  g.globalCompositeOperation = 'lighten'; g.globalAlpha = 1; g.fillStyle = mixRgb(gA.lo, gB.lo, k); g.fillRect(0, 0, cw, ch);
  g.globalCompositeOperation = 'darken'; g.globalAlpha = 1; g.fillStyle = G.whiteCap; g.fillRect(0, 0, cw, ch);

  // Subtle lumaBridge adjustment (0.90..1.10) or darkzoom dip (< 1)
  if (lumaMul < 0.995) {
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1;
    const v = Math.round(clamp(lumaMul, 0, 1) * 255);
    g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, 0, cw, ch);
  } else if (lumaMul > 1.005) {
    g.globalCompositeOperation = 'screen'; g.globalAlpha = clamp((lumaMul - 1) * 0.65, 0, 0.25);
    g.fillStyle = '#e8dfd0'; g.fillRect(0, 0, cw, ch);
  }
  g.restore();
}

// Steps 6–7: ONE clean cinema vignette -> 1:1 high-pass halftone paper (overlay, zero fade!) -> fine 1px micro-grain
function overlay(g) {
  const cw = g.canvas.width, ch = g.canvas.height;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none';
  if (VIG) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1; g.drawImage(VIG, 0, 0, cw, ch); }
  if (IMG.halftonePaper && (T.halftoneA || 0) > 0.002) {
    g.globalCompositeOperation = 'overlay';
    g.globalAlpha = T.halftoneA;
    g.drawImage(IMG.halftonePaper, 0, 0, cw, ch);
  }
  if (GRAIN_PAT && (T.grainA || 0) > 0.002) {
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.fillStyle = GRAIN_PAT;
    g.fillRect(0, 0, cw, ch);
  }
  g.restore();
}

// Keep cut-outs & props at crisp native painted detail (downscale only if > 1680 px for GPU budget — ZERO halftone mud over faces!)
function bake(key) {
  const im = IMG[key]; if (!im || im.baked) return im;
  const sc = Math.min(1, 1680 / Math.max(im.width, im.height));
  if (sc >= 0.999) { im.baked = true; return im; }
  const w = Math.max(2, Math.round(im.width * sc)), h = Math.max(2, Math.round(im.height * sc));
  const c = canvas(w, h), g = c.getContext('2d');
  g.drawImage(im, 0, 0, w, h);
  c.baked = true; IMG[key] = c; return c;
}

// Downscale oversized plates/surfaces once on decode so drawImage stays within <= 650 MB & zero stalls
function optimizeImage(key, maxDim = 1920) {
  const im = IMG[key]; if (!im || im.baked || im._opt) return im;
  if (Math.max(im.width, im.height) <= maxDim) { im._opt = true; return im; }
  const sc = maxDim / Math.max(im.width, im.height);
  const c = canvas(Math.round(im.width * sc), Math.round(im.height * sc));
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  c._opt = true; IMG[key] = c; return c;
}

WA.TEX = { init, tone, overlay, bake, optimizeImage, filmGrainTile, buildVignette };
})();

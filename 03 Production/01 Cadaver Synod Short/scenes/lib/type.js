// V4 OpenMotion Unified Kinetic Typography & Caption Engine:
//   - TRUE SenseVoice acoustic per-word synchronization (sub-30 ms alignment from TL.captions & TL.titleWords).
//   - Rich vertical metallic/editorial gradients (burnished gold, vivid archival crimson, sculptural pearl bone)
//     and 3-pass deep editorial drop shadows baked ONCE at ready — ZERO runtime canvas filter calls!
//   - Snappy OpenMotion optical curves (blurReveal + slide, soft-feathered textReveal wipeR, spring, slam,
//     fromL, dissolveOut + slideUpExit) with zero premature disappearing and zero dual-phrase overlap.
//   - Sub-0.5s fragments merged cleanly into rhythmic 2-tier beats; new s25b_legacy bookend closing beats (#55–#57).
(function () {
'use strict';
const { TL, FPS, W, H, DEG, clamp, mix, smooth, hash, canvas } = WA;
const P = WA.P.CAP;

const COL = {
  bone: P.bone,       // #ECE4D4
  gold: '#E8C164',    // luminous burnished gold
  crimson: '#DC2E26', // vivid archival crimson
  cream: P.cream,     // #F9E8CF
  ink: '#16120F',
};

function fontSizeFor(kind, size) {
  if (kind === 'H' || kind === 'H0') return Math.round(size * 1.20);
  if (kind === 'B') return Math.round(size * 0.74);
  return size;
}
function fontCss(kind, size) {
  const s = fontSizeFor(kind, size);
  if (kind === 'H')  return `italic 400 ${s}px "Instrument Serif"`;
  if (kind === 'H0') return `400 ${s}px "Instrument Serif"`;
  if (kind === 'SC') return `700 ${s}px "Cormorant SC"`;
  return `500 ${s}px "Instrument Sans"`; // 'B'
}

// ---------------------------------------------------------------- Snappy OpenMotion Easing & Motion Primitives
// Tuned so every word resolves into razor-sharp focus within 4–6 frames (0.14–0.20 s) and NEVER stays blurry!
const oc = q => { const t = clamp(q); return 1 - Math.pow(1 - t, 3); };          // outCubic
const oq = q => { const t = clamp(q); return 1 - Math.pow(1 - t, 4); };          // outQuart
const ios = q => 0.5 - 0.5 * Math.cos(Math.PI * clamp(q));                       // inOutSine
const outBackSoft = q => {
  const t = clamp(q) - 1, c1 = 1.05, c3 = c1 + 1;
  return 1 + c3 * t * t * t + c1 * t * t;
};

// 1) open-motion/blurReveal + slide (snappy 0.28 s glide, blur clears in 0.17 s!)
function omBlurRise(dt, d = 0.28) {
  if (dt <= 0) return { o: 0, dx: 0, dy: 22, blur: 7.8, scale: 1.035, rot: 0, wipe: 1, glow: 0 };
  const p = dt / d;
  return {
    o: oc(dt / 0.13),
    dx: 0,
    dy: 22 * (1 - oq(p)),
    blur: 7.8 * (1 - oc(dt / 0.17)),
    scale: 1 + 0.035 * (1 - oq(p)),
    rot: 0,
    wipe: 1,
    glow: 0,
  };
}

// 2) open-motion/textReveal: soft-feathered horizontal L->R clip wipe + x glide + fast blur clear
function omWipeR(dt, d = 0.26) {
  if (dt <= 0) return { o: 0, dx: -14, dy: 0, blur: 7.2, scale: 1, rot: 0, wipe: 0, glow: 0 };
  const k = oc(dt / d);
  return {
    o: oc(dt / 0.10),
    dx: -14 * (1 - k),
    dy: 0,
    blur: 7.2 * (1 - oc(dt / 0.18)),
    scale: 1,
    rot: 0,
    wipe: k,
    glow: dt >= 0.03 && dt < 0.17 ? 0.24 * Math.sin(((dt - 0.03) / 0.14) * Math.PI) : 0,
  };
}

// 3) open-motion/spring: soft overshoot elastic scale settle + fast focus clear
function omSpring(dt, d = 0.30) {
  if (dt <= 0) return { o: 0, dx: 0, dy: 8, blur: 6.2, scale: 0.68, rot: 0, wipe: 1, glow: 0 };
  const p = dt / d;
  return {
    o: oc(dt / 0.11),
    dx: 0,
    dy: 8 * (1 - oq(p)),
    blur: 6.2 * (1 - oc(dt / 0.17)),
    scale: 0.68 + 0.32 * outBackSoft(p),
    rot: 0,
    wipe: 1,
    glow: dt >= 0.03 && dt < 0.16 ? 0.32 * Math.sin(((dt - 0.03) / 0.13) * Math.PI) : 0,
  };
}

// 4) open-motion/anticipation + slam: dramatic downward impact settle for verdict / shock beats
function omSlam(dt, d = 0.28) {
  if (dt <= 0) return { o: 0, dx: 0, dy: 0, blur: 7.6, scale: 1.46, rot: -3.0, wipe: 1, glow: 0 };
  const p = dt / d;
  return {
    o: oc(dt / 0.07),
    dx: 0,
    dy: 0,
    blur: 7.6 * (1 - oc(dt / 0.14)),
    scale: 1.46 - 0.46 * outBackSoft(p),
    rot: -3.0 * (1 - oq(dt / 0.24)),
    wipe: 1,
    glow: dt >= 0 && dt < 0.14 ? 0.38 * (1 - dt / 0.14) : 0,
  };
}

// 5) open-motion/slide + blurReveal from left (for uniform top-left documentary context tags)
function omFromL(dt, d = 0.34) {
  if (dt <= 0) return { o: 0, dx: -32, dy: 0, blur: 7.6, scale: 1, rot: 0, wipe: 1, glow: 0 };
  return {
    o: oc(dt / 0.16),
    dx: -32 * (1 - oq(dt / d)),
    dy: 0,
    blur: 7.6 * (1 - oc(dt / 0.22)),
    scale: 1,
    rot: 0,
    wipe: 1,
    glow: 0,
  };
}

// 6) open-motion/dissolveOut + slideUpExit: crisp 4-frame blur-up exit (NEVER starts prematurely!)
function omDissolveUp(dt, d = 0.13) {
  if (dt <= 0) return { o: 1, dy: 0, blur: 0 };
  const k = ios(dt / d);
  return { o: 1 - k, dy: -24 * k, blur: 8.5 * k };
}

function evalEntrance(mode, dt) {
  if (mode === 'wipeR')  return omWipeR(dt);
  if (mode === 'spring') return omSpring(dt);
  if (mode === 'slam')   return omSlam(dt);
  if (mode === 'fromL')  return omFromL(dt);
  return omBlurRise(dt);
}

// ---------------------------------------------------------------- Metallic Gradients + 3-Pass Shadow + Optical Blur Pyramid
const SPRITES = {};
let MEAS_CTX = null;
let WIPE_BUF = null;

function measCtx() {
  if (!MEAS_CTX) MEAS_CTX = canvas(16, 16).getContext('2d');
  return MEAS_CTX;
}

// Build subtle vertical metallic / archival gradient matching the typography color role
function makeFillStyle(gg, colKey, size) {
  const yTop = -size * 0.86, yBot = size * 0.14;
  if (colKey === 'gold') {
    const gr = gg.createLinearGradient(0, yTop, 0, yBot);
    gr.addColorStop(0.00, '#FFF5CC'); // bright illuminated gold leaf catchlight
    gr.addColorStop(0.38, '#ECC66B'); // burnished antique gold
    gr.addColorStop(0.78, '#C89236'); // rich tarnished gold
    gr.addColorStop(1.00, '#96651D'); // warm bronze base depth
    return gr;
  }
  if (colKey === 'crimson') {
    const gr = gg.createLinearGradient(0, yTop, 0, yBot);
    gr.addColorStop(0.00, '#FF6E5E'); // hot ember vermilion top rim
    gr.addColorStop(0.36, '#E03128'); // vivid archival scarlet-crimson
    gr.addColorStop(0.78, '#AE1B17'); // deep blood garnet
    gr.addColorStop(1.00, '#7B100E'); // dark velvet oxblood depth
    return gr;
  }
  if (colKey === 'cream') {
    const gr = gg.createLinearGradient(0, yTop, 0, yBot);
    gr.addColorStop(0.00, '#FFFDF7');
    gr.addColorStop(0.55, '#FAEDD4');
    gr.addColorStop(1.00, '#DFC496');
    return gr;
  }
  if (colKey === 'bone') {
    const gr = gg.createLinearGradient(0, yTop, 0, yBot);
    gr.addColorStop(0.00, '#FFFFFF');
    gr.addColorStop(0.52, '#F4EDE0');
    gr.addColorStop(1.00, '#D4C6AF');
    return gr;
  }
  return COL[colKey] || colKey;
}

// Bilinear downscale + 5-tap scatter produces smooth Gaussian-like optical blur with ZERO runtime canvas filter!
function bakeBilinearBlur(src, down, spread) {
  const sw = Math.max(4, Math.round(src.width * down));
  const sh = Math.max(4, Math.round(src.height * down));
  const q = canvas(sw, sh), qg = q.getContext('2d');
  qg.imageSmoothingEnabled = true; qg.imageSmoothingQuality = 'high';
  qg.drawImage(src, 0, 0, sw, sh);
  const out = canvas(src.width, src.height), og = out.getContext('2d');
  og.imageSmoothingEnabled = true; og.imageSmoothingQuality = 'high';
  og.globalAlpha = 0.28;
  const s = spread;
  [[-s, -s * 0.7], [s, -s * 0.7], [-s, s * 0.7], [s, s * 0.7], [0, 0]].forEach(([dx, dy]) => {
    og.drawImage(q, dx, dy, src.width, src.height);
  });
  og.globalAlpha = 1;
  return out;
}

// Bake a single word or lockup sprite with rich vertical gradient + 3-pass editorial shadow + 3 blur mips ONCE at ready!
function bakeText(id, text, style = {}) {
  const font = style.font || 'B';
  const rawSize = style.size || 82;
  const size = fontSizeFor(font, rawSize);
  const colKey = style.col || 'bone';
  const defaultTrack = font === 'B' ? -0.015 : 0;
  const track = (style.track ?? defaultTrack) * size;
  const slant = style.slant || 0;
  const hs = style.hs || 1;
  const outline = style.outline || (
    colKey === 'crimson' ? ['rgba(255,232,218,0.28)', 0.8]
    : colKey === 'gold'  ? ['rgba(255,248,224,0.16)', 0.6]
    : null
  );
  const glowCol = style.glow === false ? null : (
    style.glow || (
      colKey === 'crimson' ? 'rgba(225,48,38,0.44)'
      : colKey === 'gold'  ? 'rgba(238,196,96,0.36)'
      : null
    )
  );
  const wantGlowLayer = !!(style.glowLayer || colKey === 'crimson' || colKey === 'gold' || colKey === 'cream');

  const m = measCtx();
  const css = fontCss(font, rawSize);
  m.font = css;
  try { m.letterSpacing = `${track}px`; } catch (e) {}
  const met = m.measureText(text);
  const advW = met.width * hs;
  const trueDesc = Math.ceil(met.actualBoundingBoxDescent || 0);
  const trueAsc = Math.ceil(met.actualBoundingBoxAscent || size * 0.72);
  const italicExtra = (font === 'H' ? size * 0.16 : 0) + Math.abs(slant) * size * 0.35;
  const padX = Math.ceil(size * 0.36) + 34;
  const padTop = Math.ceil(size * 1.14) + 32;
  const padBot = Math.ceil(size * 0.48) + 38;
  const cw = Math.ceil(advW + italicExtra + padX * 2);
  const ch = Math.ceil(padTop + padBot);

  const c = canvas(cw, ch), g = c.getContext('2d');
  const drawCore = (gg, isGlowPass) => {
    gg.save();
    gg.translate(padX, padTop);
    gg.transform(hs, 0, -slant, 1, 0, 0);
    gg.font = css;
    gg.textBaseline = 'alphabetic';
    gg.textAlign = 'left';
    try { gg.letterSpacing = `${track}px`; } catch (e) {}
    try { gg.fontVariantNumeric = 'lining-nums'; } catch (e) {}
    const fillGrad = makeFillStyle(gg, colKey, size);

    if (isGlowPass) {
      gg.fillStyle = COL[colKey] || colKey;
      gg.shadowColor = glowCol || 'rgba(255,234,180,0.68)';
      gg.shadowBlur = 26; gg.shadowOffsetX = 0; gg.shadowOffsetY = 0;
      gg.fillText(text, 0, 0);
    } else {
      // Pass 1: Deep wide ambient lift shadow (separates text cleanly from detailed chiaroscuro oil paintings!)
      gg.shadowColor = 'rgba(4,3,2,0.88)';
      gg.shadowBlur = 30; gg.shadowOffsetX = 0; gg.shadowOffsetY = 9;
      gg.fillStyle = '#080605';
      gg.fillText(text, 0, 0);

      // Pass 2: Tight crisp directional contact shadow (razor edge definition even over parchment/gold robes!)
      gg.shadowColor = 'rgba(0,0,0,0.96)';
      gg.shadowBlur = 7; gg.shadowOffsetX = 3; gg.shadowOffsetY = 5;
      gg.fillStyle = '#050403';
      gg.fillText(text, 0, 0);

      // Pass 3: Warm subtle color bloom on gold & crimson hero lettering
      if (glowCol) {
        gg.shadowColor = glowCol; gg.shadowBlur = 20; gg.shadowOffsetX = 0; gg.shadowOffsetY = 0;
        gg.fillStyle = fillGrad;
        gg.fillText(text, 0, 0);
      }

      // Pass 4: Crisp hairline rim + rich vertical metallic/editorial gradient face!
      gg.shadowColor = 'transparent'; gg.shadowBlur = 0; gg.shadowOffsetX = 0; gg.shadowOffsetY = 0;
      if (outline) {
        gg.lineWidth = outline[1] || 1.5;
        gg.strokeStyle = outline[0];
        gg.lineJoin = 'round';
        gg.strokeText(text, 0, 0);
      }
      gg.fillStyle = fillGrad;
      gg.fillText(text, 0, 0);
    }
    gg.restore();
  };

  drawCore(g, false);
  const mid = bakeBilinearBlur(c, 0.44, 2.0);
  const soft = bakeBilinearBlur(c, 0.22, 3.8);
  let glow = null;
  if (wantGlowLayer) {
    glow = canvas(cw, ch);
    drawCore(glow.getContext('2d'), true);
  }

  const spr = {
    c, mid, soft, glow, cw, ch,
    ax: padX, ay: padTop,
    w: advW, h: size,
    asc: trueAsc, desc: trueDesc,
    cx: advW * 0.5, cy: -size * 0.34,
  };
  if (id) SPRITES[id] = spr;
  return spr;
}

// Bake sleek modern centered sans-serif documentary context pill (clean typographic contrast vs italic serif captions; zero gold bar!)
function bakeContextTag(id, text) {
  const size = 25;
  const sansCss = `600 ${size}px -apple-system, "SF Pro Text", "Helvetica Neue", "Inter", system-ui, sans-serif`;
  const m = measCtx();
  m.font = sansCss;
  try { m.letterSpacing = `${(size * 0.18).toFixed(2)}px`; } catch (e) {}
  const tw = m.measureText(text).width;
  const padX = 28, bh = 54, bw = Math.ceil(tw + padX * 2);
  const ox = 24, oy = 20, cw = bw + 48, ch = bh + 44;
  const c = canvas(cw, ch), g = c.getContext('2d');

  g.save();
  g.shadowColor = 'rgba(0,0,0,0.68)'; g.shadowBlur = 22; g.shadowOffsetY = 8;
  g.beginPath(); g.roundRect(ox, oy, bw, bh, 7);
  g.fillStyle = 'rgba(11,9,8,0.74)';
  g.fill();
  g.shadowColor = 'transparent'; g.shadowBlur = 0;
  g.strokeStyle = 'rgba(236,228,212,0.18)'; g.lineWidth = 1.25; g.stroke();

  g.font = sansCss;
  try { g.letterSpacing = `${(size * 0.18).toFixed(2)}px`; } catch (e) {}
  g.textBaseline = 'middle'; g.textAlign = 'center';
  g.fillStyle = '#F2ECE2';
  g.fillText(text, ox + bw * 0.5, oy + bh * 0.52);
  g.restore();

  const mid = bakeBilinearBlur(c, 0.44, 2.0);
  const soft = bakeBilinearBlur(c, 0.22, 3.8);
  const spr = { c, mid, soft, glow: null, cw, ch, ax: ox, ay: oy + bh * 0.5, w: bw, h: bh, cx: bw * 0.5, cy: 0 };
  SPRITES[id] = spr;
  return spr;
}

// Bake crimson wax/rubber verdict oval ring behind GUILTY. / BANNED.
function bakeStampRing(id, rx = 405, ry = 136) {
  const cw = rx * 2 + 44, ch = ry * 2 + 44;
  const c = canvas(cw, ch), g = c.getContext('2d');
  g.translate(cw / 2, ch / 2);
  g.strokeStyle = 'rgba(218,46,38,0.56)'; g.lineWidth = 7;
  g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(218,46,38,0.30)'; g.lineWidth = 3;
  g.beginPath(); g.ellipse(0, 0, rx - 14, ry - 12, 0, 0, Math.PI * 2); g.stroke();
  const spr = { c, mid: c, soft: c, glow: null, cw, ch, ax: cw / 2, ay: ch / 2, w: rx * 2, h: ry * 2, cx: 0, cy: 0 };
  SPRITES[id] = spr;
  return spr;
}

function drawBlurMip(gg, spr, alpha, blur) {
  if (blur <= 0.18 || !spr.mid) {
    gg.globalAlpha = alpha;
    gg.drawImage(spr.c, 0, 0);
  } else if (blur <= 4.2 || !spr.soft) {
    const k = clamp(blur / 4.2);
    gg.globalAlpha = alpha * (1 - k * 0.72);
    gg.drawImage(spr.c, 0, 0);
    gg.globalAlpha = alpha * k;
    gg.drawImage(spr.mid, 0, 0);
  } else {
    const k = clamp((blur - 4.2) / 5.2);
    gg.globalAlpha = alpha * (1 - k * 0.72);
    gg.drawImage(spr.mid, 0, 0);
    gg.globalAlpha = alpha * k;
    gg.drawImage(spr.soft, 0, 0);
  }
}

function blitOptical(g, spr, x, y, o = {}) {
  if (!spr) return;
  const alpha = clamp(o.alpha ?? 1, 0, 1);
  if (alpha <= 0.008) return;
  const dx = o.dx || 0, dy = o.dy || 0, sc = o.scale ?? 1, rot = o.rot || 0;
  const blur = clamp(o.blur || 0, 0, 10), wipe = o.wipe ?? 1, glow = o.glow || 0;
  if (wipe <= 0.008) return;

  g.save();
  g.translate(x + dx + spr.cx, y + dy + spr.cy);
  if (rot) g.rotate(rot * DEG);
  if (sc !== 1) g.scale(sc, sc);
  g.translate(-spr.ax - spr.cx, -spr.ay - spr.cy);

  if (wipe < 0.994) {
    const bw = spr.cw, bh = spr.ch;
    if (!WIPE_BUF) WIPE_BUF = canvas(Math.max(512, bw), Math.max(256, bh));
    if (WIPE_BUF.width < bw || WIPE_BUF.height < bh) {
      WIPE_BUF.width = Math.max(WIPE_BUF.width, bw);
      WIPE_BUF.height = Math.max(WIPE_BUF.height, bh);
    }
    const wg = WIPE_BUF.getContext('2d');
    wg.globalCompositeOperation = 'source-over';
    wg.globalAlpha = 1;
    wg.clearRect(0, 0, bw, bh);
    drawBlurMip(wg, spr, 1, blur);
    const feath = 46;
    const xStart = Math.max(0, spr.ax - 24);
    const xEnd = Math.min(bw, spr.ax + spr.w + 48);
    const cutX = mix(xStart, xEnd + feath, wipe);
    wg.globalCompositeOperation = 'destination-in';
    const gr = wg.createLinearGradient(cutX - feath, 0, cutX, 0);
    gr.addColorStop(0, 'rgba(0,0,0,1)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    wg.fillStyle = gr;
    wg.fillRect(0, 0, bw, bh);
    wg.globalCompositeOperation = 'source-over';
    g.globalAlpha = alpha;
    g.drawImage(WIPE_BUF, 0, 0, bw, bh, 0, 0, bw, bh);
  } else {
    drawBlurMip(g, spr, alpha, blur);
  }

  if (glow > 0.02 && spr.glow) {
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = alpha * glow;
    g.drawImage(spr.glow, 0, 0);
  }
  g.restore();
}

function drawRuleWipe(g, cx, y, fullW, col, dt, exitAlpha = 1, centerOut = false) {
  if (dt <= 0 || exitAlpha <= 0.01) return;
  const k = oc(dt / 0.28);
  const w = fullW * k;
  if (w < 2) return;
  g.save();
  g.globalAlpha = 0.90 * exitAlpha * oc(dt / 0.12);
  const lx = centerOut ? cx - w / 2 : cx - fullW / 2;
  // Subtle metallic gradient hairline rule
  const gr = g.createLinearGradient(lx, y, lx + Math.max(4, w), y);
  if (col === COL.gold) {
    gr.addColorStop(0, '#B5802B'); gr.addColorStop(0.5, '#FFF0B8'); gr.addColorStop(1, '#C48D32');
  } else {
    gr.addColorStop(0, '#961714'); gr.addColorStop(0.5, '#FF6859'); gr.addColorStop(1, '#A81C18');
  }
  g.fillStyle = gr;
  g.fillRect(lx, y, w, 3.5);
  g.restore();
}

function blitCentered(g, spr, cx, y, o = {}) {
  if (!spr) return;
  blitOptical(g, spr, cx - spr.w / 2, y, o);
}

// ---------------------------------------------------------------- Unified Data-Driven Caption Beat Composer (#0–#57)
// Sub-0.5s fragments are merged cleanly into rhythmic 2-tier beats (`mergeNext`) so NO beat flashes unreadably!
const MERGE_WITH_NEXT = new Set([3, 27, 35, 40]); // (Pope Stephen + the Sixth), (The three blessing + fingers), (Legend says + a monk), (the Lateran + itself)

const STAGE_CFG = {
  // s05–s06 (BG1 + portrait frame / brass odometer)
  0:  { y: 1485, pool: 0,    heroAnim: 'wipeR'  }, // Pope / Formosus
  1:  { y: 1485, pool: 0,    heroAnim: 'spring' }, // had been / dead
  2:  { y: 1485, pool: 0,    heroAnim: 'wipeR'  }, // nine / months.
  // s07 (Stephen: merged #3+#4 = "Pope Stephen / the Sixth" -> 1.15s clean!)
  3:  { y: 1360, pool: 0.56, heroAnim: 'wipeR', inlineLead: true },
  // s08 (Crypt gravediggers — upper stage clear of diggers!)
  5:  { y: 440,  pool: 0.52 },                     // ordered him
  6:  { y: 440,  pool: 0.54, heroAnim: 'spring', mergeHero: true, rule: COL.crimson }, // dug up.
  // s09 (Enthroned Formosus)
  7:  { y: 1380, pool: 0.54 },                     // Chroniclers say
  8:  { y: 1380, pool: 0.56, heroAnim: 'wipeR', inlineLead: true }, // the corpse / was robed
  9:  { y: 1380, pool: 0.54 },                     // and enthroned
  10: { y: 1380, pool: 0.58, heroAnim: 'wipeR', rule: COL.gold },   // in the / Lateran.
  // s10 (Trial dock)
  11: { y: 1360, pool: 0.56 },                     // Then the trial
  12: { y: 1360, pool: 0.58, heroAnim: 'spring', forceCol: 'crimson', rule: COL.crimson }, // began.
  // s11 (Deacon)
  13: { y: 1380, pool: 0.56, heroAnim: 'wipeR'  }, // A / deacon
  14: { y: 1380, pool: 0.54 },                     // spoke for
  15: { y: 1380, pool: 0.58, heroAnim: 'spring' }, // the / corpse.
  // s12 (BG2 + Manuscript)
  16: { y: 430,  pool: 0.36, special: 'charges' }, // THE CHARGES
  17: { y: 1120, pool: 0.66, heroAnim: 'slam', rule: COL.crimson }, // perjury,
  // s13 (BG2 + Centered Map Card y 625–1325)
  18: { y: 470,  pool: 0,    heroAnim: 'wipeR'  }, // and ruling / Rome
  19: { y: 470,  pool: 0 },                        // while still
  20: { y: 470,  pool: 0,    heroAnim: 'spring', forceCol: 'crimson', rule: COL.crimson }, // bishop of / Porto.
  // s14 (BG2 + Canon law decree)
  21: { y: 1040, pool: 0.54, redact: 'bone' },
  22: { y: 1040, pool: 0.58, redact: 'crimson', strike: true },
  23: { y: 1040, pool: 0.54, redact: 'bone' },
  // s15 (BG2 + Burning decree + GUILTY. stamp above)
  24: { y: 1465, pool: 0.46 },
  25: { y: 1465, pool: 0.46 },
  26: { y: 1465, pool: 0.52, redact: 'crimson', strike: true },
  // s16 (BG1 + Raised Hand: merged #27+#28 = "The three blessing / fingers" -> 1.45s crisp!)
  27: { y: 440,  pool: 0,    heroAnim: 'spring', forceCol: 'gold', rule: COL.gold },
  29: { y: 440,  pool: 0 },                        // of his right hand
  // s17 (Cold BG1 + Severed Falling Fingers)
  30: { y: 440,  pool: 0,    heroAnim: 'slam', mergeTailHero: true, upperHero: true, rule: COL.crimson }, // were / CUT OFF.
  // s18 (Common grave + pallbearers)
  31: { y: 1360, pool: 0.54 },
  32: { y: 1360, pool: 0.58, heroAnim: 'wipeR', forceCol: 'gold' },
  // s19 (Tiber night + sinking bundle)
  33: { y: 440,  pool: 0.50 },
  34: { y: 440,  pool: 0.54, heroAnim: 'wipeR', rule: COL.gold },
  // s20 (Tiber riverbank + Monk: merged #35+#36 = "Legend says / a monk" -> 1.05s crisp!)
  35: { y: 1360, pool: 0.56, heroAnim: 'wipeR' },
  37: { y: 1360, pool: 0.54 },
  38: { y: 1360, pool: 0.54 },
  // s21 (Lateran exterior night collapse: merged #40+#41 = "the Lateran / itself" -> 1.05s crisp!)
  39: { y: 1360, pool: 0.54 },
  40: { y: 1360, pool: 0.56, heroAnim: 'wipeR', inlineLead: true },
  42: { y: 1360, pool: 0.58, heroAnim: 'slam', shake: 6, rule: COL.crimson },
  // s22 (Cold BG1 + mob & torches below)
  43: { y: 900,  pool: 0,    heroAnim: 'spring' },
  44: { y: 900,  pool: 0,    heroAnim: 'slam', upperHero: true, rule: COL.crimson },
  // s23 (Prison cell + cold Stephen)
  45: { y: 1360, pool: 0.56, heroAnim: 'wipeR', inlineAll: true },
  46: { y: 1360, pool: 0.56 },
  47: { y: 1360, pool: 0.60, heroAnim: 'slam', rule: COL.crimson },
  48: { y: 1360, pool: 0.54 },
  // s24 (St. Peter's nave + pallbearers)
  49: { y: 1360, pool: 0.56, heroAnim: 'wipeR' },
  50: { y: 1360, pool: 0.56, heroAnim: 'wipeR' },
  51: { y: 1360, pool: 0.58, heroAnim: 'wipeR', rule: COL.gold },
  // s25 (BG2 + Decree + BANNED. stamp above)
  52: { y: 1485, pool: 0.46, heroAnim: 'wipeR', inlineAll: true },
  53: { y: 1485, pool: 0.48, heroAnim: 'spring', inlineAll: true },
  54: { y: 1485, pool: 0.52, heroAnim: 'slam', rule: COL.crimson },
  // s25b_legacy (Close-up Formosus on plain BG1 dark umber -> captions sit cleanly below his clasped hands at y=1445!)
  55: { y: 1445, pool: 0.56, heroAnim: 'spring', rule: COL.crimson }, // The verdict was / erased,
  56: { y: 1445, pool: 0.54 },                                        // yet history never forgot
  57: { y: 1445, pool: 0.60, heroAnim: 'wipeR', mergeTailHero: true, forceCol: 'gold', rule: COL.gold, maxEnd: 60.18 }, // the / Cadaver Synod.
};

const BEATS = [];
let READY = false;

function layoutRow(items, maxW = 880) {
  let totalW = 0;
  const gaps = [];
  for (let i = 0; i < items.length; i++) {
    totalW += items[i].spr.w;
    if (i < items.length - 1) {
      const spSize = Math.min(items[i].spr.h, items[i + 1].spr.h);
      const gap = Math.round(spSize * 0.28);
      gaps.push(gap);
      totalW += gap;
    }
  }
  const fit = totalW > maxW ? maxW / totalW : 1;
  let curX = -(totalW * fit) / 2;
  const laid = items.map((it, i) => {
    const x = curX;
    curX += (it.spr.w + (gaps[i] || 0)) * fit;
    return Object.assign({}, it, { ox: x, fit });
  });
  return {
    items: laid,
    width: totalW * fit,
    fit,
    maxH: Math.max(...items.map(it => it.spr.h)) * fit,
    maxDesc: Math.max(...items.map(it => (it.spr.desc || 0))) * fit,
  };
}

function buildBeat(cap) {
  const n = cap.n;
  const cfg = STAGE_CFG[n] || { y: 1360, pool: 0.54 };
  const a = cap.a;
  const b = cap.b;
  const words = cap.words.map(w => Object.assign({}, w));

  if (cfg.special === 'charges') {
    const r1 = layoutRow([{ w: 'THE', a: words[0].a, spr: bakeText(null, 'THE', { font: 'SC', size: 60, col: 'bone', track: 0.14 }), anim: 'blurRise', isHero: false }]);
    const r2 = layoutRow([{ w: 'CHARGES', a: words[1].a, spr: bakeText(null, 'CHARGES', { font: 'H', size: 124, col: 'crimson' }), anim: 'wipeR', isHero: true }]);
    return { n, a, b, cfg, rows: [r1, r2], rowOffsets: [-64, 48], heroAt: words[1].a, ruleW: r2.width, ruleY: 64, framed: true };
  }

  let normWords = words;
  if (cfg.mergeHero) {
    const joined = words.map(w => w.w).join(' ');
    normWords = [{ w: cfg.upperHero ? joined.toUpperCase() : joined, a: words[0].a, emph: 'red' }];
  } else if (cfg.mergeTailHero && words.length >= 2) {
    const tail = words.slice(1).map(w => w.w).join(' ');
    normWords = [words[0], { w: cfg.upperHero ? tail.toUpperCase() : tail, a: words[1].a, emph: cfg.forceCol === 'gold' ? 'gold' : 'red' }];
  } else if (cfg.upperHero) {
    normWords = words.map(w => w.emph ? Object.assign({}, w, { w: w.w.toUpperCase() }) : w);
  }

  let heroIdx = normWords.findIndex(w => w.emph);
  if (heroIdx === -1 && cfg.forceCol) heroIdx = normWords.length - 1;

  // Format N: no emphasis word -> 1 crisp centered sculptural italic line
  if (heroIdx === -1) {
    const sz = normWords.length >= 4 ? 76 : 86;
    const row = layoutRow(normWords.map(w => ({
      w: w.w, a: w.a,
      spr: bakeText(null, w.w, { font: 'B', size: sz, col: 'bone' }),
      anim: 'blurRise', isHero: false,
    })), 900);
    return { n, a, b, cfg, rows: [row], rowOffsets: [20], heroAt: a, ruleW: row.width, ruleY: 20 + Math.max(20, row.maxDesc + 16) };
  }

  const heroWord = normWords[heroIdx];
  const heroCol = cfg.forceCol || (heroWord.emph === 'red' ? 'crimson' : 'gold');
  const heroAnim = cfg.heroAnim || (heroCol === 'crimson' ? 'spring' : 'wipeR');
  const leadWords = normWords.slice(0, heroIdx);
  const tailWords = normWords.slice(heroIdx + 1);

  if (cfg.inlineAll) {
    const items = normWords.map((w, idx) => {
      const isH = idx === heroIdx;
      return {
        w: w.w, a: w.a,
        spr: bakeText(null, w.w, isH ? { font: 'H', size: 114, col: heroCol } : { font: 'B', size: 78, col: 'bone' }),
        anim: isH ? heroAnim : 'blurRise',
        isHero: isH,
      };
    });
    const row = layoutRow(items, 900);
    return { n, a, b, cfg, rows: [row], rowOffsets: [24], heroAt: heroWord.a, ruleW: row.width, ruleY: 24 + Math.max(20, row.maxDesc + 16) };
  }

  if (cfg.inlineLead && leadWords.length > 0 && tailWords.length > 0) {
    const r1Items = [
      ...leadWords.map(w => ({ w: w.w, a: w.a, spr: bakeText(null, w.w, { font: 'B', size: 68, col: 'bone' }), anim: 'blurRise', isHero: false })),
      { w: heroWord.w, a: heroWord.a, spr: bakeText(null, heroWord.w, { font: 'H', size: 128, col: heroCol }), anim: heroAnim, isHero: true },
    ];
    const r2Items = tailWords.map(w => ({ w: w.w, a: w.a, spr: bakeText(null, w.w, { font: 'B', size: 68, col: 'bone' }), anim: 'blurRise', isHero: false }));
    const r1 = layoutRow(r1Items, 900), r2 = layoutRow(r2Items, 900);
    return { n, a, b, cfg, rows: [r1, r2], rowOffsets: [-16, 78], heroAt: heroWord.a, ruleW: r1.width, ruleY: -16 + Math.max(18, r1.maxDesc + 12) };
  }

  // Standard Format S: 2-tier centered editorial lockup with true descender-aware underline spacing!
  const rows = [], offsets = [];
  const heroSize = (leadWords.length === 0 && tailWords.length === 0) ? 148 : 136;
  if (leadWords.length > 0) {
    rows.push(layoutRow(leadWords.map(w => ({
      w: w.w, a: w.a,
      spr: bakeText(null, w.w, { font: 'B', size: 64, col: 'bone' }),
      anim: 'blurRise', isHero: false,
    })), 860));
  }
  const rHero = layoutRow([{
    w: heroWord.w, a: heroWord.a,
    spr: bakeText(null, heroWord.w, { font: 'H', size: heroSize, col: heroCol }),
    anim: heroAnim, isHero: true,
  }], 900);
  rows.push(rHero);
  if (tailWords.length > 0) {
    rows.push(layoutRow(tailWords.map(w => ({
      w: w.w, a: w.a,
      spr: bakeText(null, w.w, { font: 'B', size: 66, col: 'bone' }),
      anim: 'blurRise', isHero: false,
    })), 860));
  }

  const heroDrop = Math.max(22, (rHero.maxDesc || 0) + 16);
  let ruleY = 48;
  if (rows.length === 1) {
    offsets.push(34); ruleY = 34 + heroDrop;
  } else if (rows.length === 2 && leadWords.length > 0) {
    offsets.push(-78, 56); ruleY = 56 + heroDrop;
  } else if (rows.length === 2 && tailWords.length > 0) {
    offsets.push(-8, 86); ruleY = -8 + heroDrop;
  } else {
    offsets.push(-94, 18, 102); ruleY = 18 + heroDrop;
  }
  return { n, a, b, cfg, rows, rowOffsets: offsets, heroAt: heroWord.a, ruleW: Math.min(580, rHero.width + 28), ruleY };
}

// ---------------------------------------------------------------- Pre-bake ALL Titles, Tags & Merged Synced Caption Beats!
function init() {
  if (READY) return;
  READY = true;

  // 1) Merge sub-0.5s fragment chunks cleanly into natural 2-tier rhythmic beats while preserving EVERY word's exact SenseVoice timestamp!
  const raw = TL.captions || [];
  const merged = [];
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (MERGE_WITH_NEXT.has(c.n) && i + 1 < raw.length) {
      const nx = raw[i + 1];
      merged.push({
        n: c.n, id: c.id + '+' + nx.id,
        text: c.text + ' ' + nx.text,
        a: c.a, b: nx.b,
        words: [...c.words, ...nx.words],
      });
      i++; // consume merged partner
    } else {
      merged.push(c);
    }
  }

  BEATS.length = 0;
  merged.forEach(cap => BEATS.push(buildBeat(cap)));

  // Precompute exact non-overlapping exitStart for every beat so captions NEVER vanish prematurely,
  // NEVER collide, AND clear cleanly BEFORE inter-set visual transitions (rotwhip / smoke / portal / etc.)!
  const bnds = Object.values((WA.P && WA.P.BND) || {}).filter(b => b.dev !== 'internal' && b.dev !== 'fogreveal');
  for (let i = 0; i < BEATS.length; i++) {
    const cur = BEATS[i];
    const nextA = (i + 1 < BEATS.length) ? BEATS[i + 1].a : 999;
    const gap = nextA - cur.b;
    // If there is a natural pause after this beat (e.g. end of sentence), linger gracefully up to +0.24s!
    // Otherwise hold solid until 0.14s before next beat arrives and finish dissolveUp (0.11s) EXACTLY as next beat starts (0.00s overlap!)
    let exStart = gap >= 0.20 ? Math.min(cur.b + 0.24, nextA - 0.14) : (nextA - 0.14);
    for (let bi = 0; bi < bnds.length; bi++) {
      const b = bnds[bi];
      const cutSec = b.cut / FPS;
      if (cutSec >= cur.a + 0.25 && cutSec <= Math.min(nextA + 0.12, cur.b + 0.70)) {
        const leadF = b.dev === 'rotwhip' ? Math.min(b.pre || 0, 7) : Math.min(b.pre || 0, 5);
        const clearAt = (b.cut - leadF) / FPS;
        const lastRow = cur.rows[cur.rows.length - 1];
        const lastWordA = (lastRow && lastRow.items.length) ? lastRow.items[lastRow.items.length - 1].a : cur.a;
        const minHold = Math.max(cur.a + 0.30, lastWordA + 0.26);
        exStart = Math.min(exStart, Math.max(minHold, clearAt - EXIT_DUR));
      }
    }
    if (cur.cfg.maxEnd) exStart = Math.min(exStart, cur.cfg.maxEnd);
    cur.exitStart = Math.max(cur.a + 0.20, exStart);
  }

  // 2) Dedicated Full-Screen Hero Title Sprites (rich metallic gradients + 3-pass shadows!)
  bakeText('T1_l1',   'Could you put a',   { font: 'B',  size: 76,  col: 'bone' });
  bakeText('T1_dead', 'DEAD',              { font: 'H',  size: 154, col: 'crimson' });
  bakeText('T1_pope', 'POPE',              { font: 'H',  size: 154, col: 'crimson' });
  bakeText('T1_l3',   'on trial?',         { font: 'H',  size: 104, col: 'cream' });

  bakeText('T2_they', 'they',              { font: 'B',  size: 84,  col: 'bone' });
  bakeText('T2_did',  'DID.',              { font: 'H',  size: 230, col: 'crimson' });

  // Prestige documentary chapter title lockup (s04_year): true upright Roman lining numerals in Cormorant SC!
  bakeText('T3_jan',  'JANUARY',                 { font: 'SC', size: 70,  col: 'gold',  track: 0.28 });
  bakeText('T3_8',    '8',                       { font: 'SC', size: 356, col: 'cream', outline: ['rgba(255,244,214,0.34)', 1.2], glowLayer: true });
  bakeText('T3_9',    '9',                       { font: 'SC', size: 356, col: 'cream', outline: ['rgba(255,244,214,0.34)', 1.2], glowLayer: true });
  bakeText('T3_7',    '7',                       { font: 'SC', size: 356, col: 'cream', outline: ['rgba(255,244,214,0.34)', 1.2], glowLayer: true });
  bakeText('T3_sub',  'THE CADAVER SYNOD',       { font: 'SC', size: 50,  col: 'gold',  track: 0.18 });
  bakeText('T3_loc',  'ROME  ·  LATERAN PALACE', { font: 'SC', size: 30,  col: 'bone',  track: 0.24, glow: false });

  bakeText('T14_g',   'GUILTY.',           { font: 'H',  size: 184, col: 'crimson' });
  bakeStampRing('T14_ring', 445, 146);

  bakeText('T25_ban', 'BANNED.',           { font: 'H',  size: 176, col: 'crimson' });
  bakeStampRing('T25_ring', 465, 146);

  bakeText('T26_wa',  'WICKED AGES',       { font: 'SC', size: 92,  col: 'gold',  track: 0.13 });
  bakeText('T27_fol', 'Follow',            { font: 'H',  size: 184, col: 'bone',  glowLayer: true });
  bakeText('T27_mor', 'for more.',         { font: 'B',  size: 88,  col: 'gold' });
}

// ---------------------------------------------------------------- Beat & Redact Renderers
const EXIT_DUR  = 0.11; // crisp 3.3-frame blur-up exit finishing cleanly before next phrase enters (0.00s overlap!)
const WORD_LEAD = 0.03; // 1-frame responsiveness lead right on true SenseVoice acoustic onset!

function drawCaptionBeat(g, beat, tSec, tg) {
  const startT = beat.a - WORD_LEAD;
  const exitStart = beat.exitStart;
  const endT = exitStart + EXIT_DUR;
  if (tSec < startT || tSec > endT) return;

  const ex = omDissolveUp(tSec - exitStart, EXIT_DUR);
  if (ex.o <= 0.008) return;

  const cfg = beat.cfg;
  const cy = cfg.y;

  let shX = 0, shY = 0;
  if (cfg.shake && tSec >= beat.heroAt && tSec < beat.heroAt + 0.34) {
    const dec = 1 - (tSec - beat.heroAt) / 0.34;
    shX = (hash(Math.floor(tg) * 3.7) - 0.5) * 2 * cfg.shake * dec;
    shY = (hash(Math.floor(tg) * 7.1 + 2) - 0.5) * 2 * cfg.shake * dec;
  }

  if (cfg.pool > 0) {
    const maxW = Math.max(...beat.rows.map(r => r.width));
    const rx = Math.max(320, Math.min(540, maxW * 0.68 + 140));
    const ry = beat.rows.length > 1 ? 190 : 136;
    const poolIn = oc((tSec - startT) / 0.16);
    WA.K.inkPool(g, 540, cy, rx, ry, cfg.pool * poolIn * ex.o);
  }

  if (beat.framed) {
    const kIn = oc((tSec - startT) / 0.24);
    const bw = 660 * kIn, bh = 236 * kIn;
    g.save();
    g.globalAlpha = 0.84 * kIn * ex.o;
    g.strokeStyle = 'rgba(236,228,212,0.72)'; g.lineWidth = 2.5;
    g.strokeRect(540 - bw / 2, cy - 16 - bh / 2, bw, bh);
    g.restore();
  }

  // Legal Redaction Mode (s14 #21-#23 & s15 #26)
  if (cfg.redact) {
    const dt = tSec - (beat.a - WORD_LEAD);
    const barCol = cfg.redact === 'crimson' ? COL.crimson : COL.bone;
    const sweepDur = 0.13, peelDur = 0.13;
    const row = beat.rows[beat.rows.length - 1];
    const fullW = Math.max(...beat.rows.map(r => r.width)) + 34;
    const topY = cy + beat.rowOffsets[0] - beat.rows[0].maxH * 0.86;
    const botY = cy + beat.rowOffsets[beat.rows.length - 1] + 24;
    const boxH = botY - topY;
    const leftX = 540 - fullW / 2;

    if (dt >= sweepDur * 0.80) {
      const revA = oc((dt - sweepDur * 0.80) / 0.08);
      beat.rows.forEach((r, ri) => {
        const ry = cy + beat.rowOffsets[ri] + ex.dy;
        r.items.forEach(it => {
          blitOptical(g, it.spr, 540 + it.ox, ry, { alpha: revA * ex.o, scale: it.fit, blur: ex.blur });
        });
      });
    }

    if (cfg.strike && dt >= sweepDur + peelDur * 0.55) {
      const sk = oc((dt - (sweepDur + peelDur * 0.55)) / 0.20);
      const ry = cy + beat.rowOffsets[beat.rows.length - 1] + ex.dy;
      const rw = row.width + 20;
      g.save();
      g.globalAlpha = ex.o;
      g.fillStyle = COL.crimson;
      g.fillRect(540 - rw / 2, ry - row.maxH * 0.30, rw * sk, 5.5);
      g.restore();
    }

    if (dt >= 0 && dt < sweepDur + peelDur) {
      let bx = leftX, bw = 0;
      if (dt <= sweepDur) bw = fullW * oc(dt / sweepDur);
      else { const pk = oc((dt - sweepDur) / peelDur); bx = leftX + fullW * pk; bw = fullW * (1 - pk); }
      if (bw > 1) {
        g.save(); g.globalAlpha = ex.o; g.fillStyle = barCol;
        g.fillRect(bx, topY + ex.dy, bw, boxH);
        g.restore();
      }
    }
    return;
  }

  // Standard Snappy OpenMotion Per-Word Animated Rows
  beat.rows.forEach((row, ri) => {
    const baseY = cy + beat.rowOffsets[ri] + shY;
    row.items.forEach(it => {
      const dt = tSec - (it.a - WORD_LEAD);
      if (dt <= 0) return;
      const m = evalEntrance(it.anim, dt);
      blitOptical(g, it.spr, 540 + it.ox + shX, baseY, {
        alpha: m.o * ex.o,
        dx: m.dx,
        dy: m.dy + ex.dy,
        scale: m.scale * it.fit,
        rot: m.rot,
        blur: Math.min(10, m.blur + ex.blur),
        wipe: m.wipe,
        glow: m.glow,
      });
    });
  });
}

function drawContextTag(g, id, tSec, aSec, bSec) {
  const exitStart = bSec - 0.14;
  if (tSec < aSec || tSec > exitStart + 0.18) return;
  const spr = SPRITES[id]; if (!spr) return;
  const m = omBlurRise(tSec - aSec, 0.28);
  const ex = omDissolveUp(tSec - exitStart, 0.18);
  blitCentered(g, spr, 540, 214, {
    alpha: m.o * ex.o,
    dy: m.dy * 0.65 + ex.dy,
    scale: m.scale,
    blur: Math.min(10, m.blur + ex.blur),
  });
}

// ---------------------------------------------------------------- Dedicated Hero Title Renderers (True SenseVoice Sync!)
function drawHeroTitles(g, tg, tSec, S) {
  const K = WA.K;
  const tw = TL.titleWords || {};

  // ===================== s01–s02: T1 Hook A — "Could you put a / DEAD POPE / on trial?" =====================
  if (tSec >= 0.18 && tSec < 2.16) {
    const p1 = tw.p01 || [];
    const tL1 = (p1[0] ? p1[0].a : 0.28) - WORD_LEAD;
    const tDead = (p1[4] ? p1[4].a : 0.83) - WORD_LEAD;
    const tPope = (p1[5] ? p1[5].a : 1.07) - WORD_LEAD;
    const tL3 = (p1[6] ? p1[6].a : 1.37) - WORD_LEAD;
    const ex = omDissolveUp(tSec - 1.98, 0.14);
    if (ex.o > 0.01) {
      K.inkPool(g, 540, 960, 520, 360, 0.56 * oc((tSec - tL1) / 0.16) * ex.o);
      if (tSec >= tL1) {
        const m1 = omBlurRise(tSec - tL1);
        blitCentered(g, SPRITES.T1_l1, 540, 810, { alpha: m1.o * ex.o, dy: m1.dy + ex.dy, scale: m1.scale, blur: Math.min(10, m1.blur + ex.blur) });
      }
      const spD = SPRITES.T1_dead, spP = SPRITES.T1_pope, gap = 36;
      const totW = spD.w + gap + spP.w;
      const xD = 540 - totW / 2, xP = xD + spD.w + gap;
      if (tSec >= tDead) {
        const mD = omSpring(tSec - tDead);
        blitOptical(g, spD, xD, 1020, { alpha: mD.o * ex.o, dy: mD.dy + ex.dy, scale: mD.scale, blur: Math.min(10, mD.blur + ex.blur), glow: mD.glow });
      }
      if (tSec >= tPope) {
        const mP = omSpring(tSec - tPope);
        blitOptical(g, spP, xP, 1020, { alpha: mP.o * ex.o, dy: mP.dy + ex.dy, scale: mP.scale, blur: Math.min(10, mP.blur + ex.blur), glow: mP.glow });
      }
      if (tSec >= tL3) {
        const m3 = omWipeR(tSec - tL3, 0.28);
        blitCentered(g, SPRITES.T1_l3, 540, 1154, { alpha: m3.o * ex.o, dx: m3.dx, dy: ex.dy, blur: Math.min(10, m3.blur + ex.blur), wipe: m3.wipe, glow: m3.glow });
      }
    }
  }

  // ===================== s03: T2 Hook B — "they / DID." (positioned cleanly over dark lower vestments below the bishops' faces!) =====================
  if (tSec >= 2.08 && tSec < 3.30) {
    const p2 = tw.p02 || [];
    const tThey = (p2[0] ? p2[0].a : 2.15) - WORD_LEAD;
    const tDid  = (p2[1] ? p2[1].a : 2.40) - WORD_LEAD;
    const ex = omDissolveUp(tSec - 3.12, 0.14);
    if (ex.o > 0.01) {
      K.inkPool(g, 540, 1330, 500, 320, 0.58 * oc((tSec - tThey) / 0.14) * ex.o);
      if (tSec >= tThey) {
        const m1 = omBlurRise(tSec - tThey);
        blitCentered(g, SPRITES.T2_they, 540, 1215, { alpha: m1.o * ex.o, dy: m1.dy + ex.dy, scale: m1.scale, blur: Math.min(10, m1.blur + ex.blur) });
      }
      if (tSec >= tDid) {
        const m2 = omSlam(tSec - tDid, 0.30);
        blitCentered(g, SPRITES.T2_did, 540, 1445, { alpha: m2.o * ex.o, dy: ex.dy, scale: m2.scale, rot: m2.rot, blur: Math.min(10, m2.blur + ex.blur), glow: m2.glow });
      }
    }
  }

  // ===================== s04: T3 Prestige Archival Chapter Card — "— JANUARY — / 897 / ◆ / THE CADAVER SYNOD" =====================
  if (tSec >= 3.28 && tSec < 5.93) {
    const ySec = TL.beats.year_897 || 4.67;
    const ex = omDissolveUp(tSec - 5.72, 0.16);
    if (ex.o > 0.01) {
      const mJ = omBlurRise(tSec - 3.32);
      const jk = oc((tSec - 3.38) / 0.34);
      // Soft dark vignette pocket behind the chapter card so cream/gold typography gleams with archival depth
      K.inkPool(g, 540, 995, 480, 390, 0.34 * mJ.o * ex.o);

      // Flanking tapered antique-gold eyebrow hairlines beside "JANUARY"
      if (jk > 0.01) {
        g.save();
        g.globalAlpha = 0.68 * jk * ex.o;
        const jLineY = 786 + mJ.dy + ex.dy;
        const jHalf = SPRITES.T3_jan.w * 0.5 + 28;
        const jLen = 115 * jk;
        const lgL = g.createLinearGradient(540 - jHalf - jLen, jLineY, 540 - jHalf, jLineY);
        lgL.addColorStop(0, 'rgba(221,191,115,0)'); lgL.addColorStop(1, 'rgba(221,191,115,0.92)');
        g.fillStyle = lgL; g.fillRect(540 - jHalf - jLen, jLineY, jLen, 2);
        const lgR = g.createLinearGradient(540 + jHalf, jLineY, 540 + jHalf + jLen, jLineY);
        lgR.addColorStop(0, 'rgba(221,191,115,0.92)'); lgR.addColorStop(1, 'rgba(221,191,115,0)');
        g.fillStyle = lgR; g.fillRect(540 + jHalf, jLineY, jLen, 2);
        g.restore();
      }
      blitCentered(g, SPRITES.T3_jan, 540, 810, { alpha: mJ.o * ex.o, dy: mJ.dy + ex.dy, scale: mJ.scale, blur: Math.min(10, mJ.blur + ex.blur) });

      // Monumental aligned lining numerals "8 9 7" (all 3 sit cleanly on baseline y=1086, ZERO hanging tails!)
      const baseY = 1086;
      const d8 = SPRITES.T3_8, d9 = SPRITES.T3_9, d7 = SPRITES.T3_7;
      const maxDigitDesc = Math.max(d8.desc || 0, d9.desc || 0, d7.desc || 0);
      [['T3_8', 370, ySec - 0.08], ['T3_9', 540, ySec - 0.02], ['T3_7', 710, ySec + 0.04]].forEach(([k, dx, atS]) => {
        if (tSec < atS) return;
        const m = omSpring(tSec - atS, 0.30);
        // Subtle per-digit optical bottom alignment in case any numeral has minor descender variance
        const alignDy = -(SPRITES[k].desc || 0);
        blitCentered(g, SPRITES[k], dx, baseY + alignDy, { alpha: m.o * ex.o, dy: m.dy + ex.dy, scale: m.scale, blur: Math.min(10, m.blur + ex.blur), glow: m.glow });
      });

      // Refined archival crimson & gold ornamental divider placed cleanly BELOW 897 (+40px guaranteed gap!)
      const ruleY = baseY + Math.max(38, Math.min(48, maxDigitDesc + 36)) + ex.dy;
      if (tSec >= ySec) {
        const uk = oc((tSec - ySec) / 0.32);
        const halfW = 248 * uk;
        g.save();
        g.globalAlpha = ex.o;
        // Crisp tapered crimson bar radiating symmetrically from center
        const rg = g.createLinearGradient(540 - halfW, ruleY, 540 + halfW, ruleY);
        rg.addColorStop(0.00, 'rgba(158,24,21,0)');
        rg.addColorStop(0.18, '#B8211C');
        rg.addColorStop(0.50, '#F03D32');
        rg.addColorStop(0.82, '#B8211C');
        rg.addColorStop(1.00, 'rgba(158,24,21,0)');
        g.fillStyle = rg;
        g.fillRect(540 - halfW, ruleY, halfW * 2, 5.5);
        // Delicate gold echo hairline beneath
        const gg2 = g.createLinearGradient(540 - halfW * 0.85, ruleY, 540 + halfW * 0.85, ruleY);
        gg2.addColorStop(0, 'rgba(232,193,100,0)'); gg2.addColorStop(0.5, 'rgba(246,216,138,0.88)'); gg2.addColorStop(1, 'rgba(232,193,100,0)');
        g.fillStyle = gg2;
        g.fillRect(540 - halfW * 0.85, ruleY + 8, halfW * 1.70, 1.8);
        // Centered antique gold diamond keystone emblem
        const dm = 7.5 * uk;
        g.translate(540, ruleY + 3);
        g.rotate(Math.PI / 4);
        g.fillStyle = '#F6DC92';
        g.fillRect(-dm, -dm, dm * 2, dm * 2);
        g.strokeStyle = '#6A1210'; g.lineWidth = 1.6;
        g.strokeRect(-dm, -dm, dm * 2, dm * 2);
        g.restore();
      }
      if (tSec >= ySec + 0.24) {
        const mS = omWipeR(tSec - (ySec + 0.24), 0.34);
        blitCentered(g, SPRITES.T3_sub, 540, ruleY - ex.dy + 76, { alpha: mS.o * ex.o, dx: mS.dx, dy: ex.dy, blur: Math.min(10, mS.blur + ex.blur), wipe: mS.wipe });
      }
      if (tSec >= ySec + 0.42) {
        const mL = omBlurRise(tSec - (ySec + 0.42), 0.32);
        blitCentered(g, SPRITES.T3_loc, 540, ruleY - ex.dy + 132, { alpha: mL.o * ex.o * 0.64, dy: mL.dy * 0.6 + ex.dy, blur: Math.min(10, mL.blur + ex.blur) });
      }
    }
  }

  // ===================== s15: T14 Hero Verdict Stamp — "GUILTY." =====================
  if (tSec >= 26.18 && tSec < 29.88) {
    const gAt = (TL.beats.guilty || 26.23) - WORD_LEAD;
    const ex = omDissolveUp(tSec - 29.66, 0.16);
    const dimK = mix(1.0, 0.42, smooth(27.20, 27.60, tSec));
    if (tSec >= gAt && ex.o > 0.01) {
      const m = omSlam(tSec - gAt, 0.30);
      K.inkPool(g, 540, 960, 480, 220, 0.44 * m.o * ex.o * dimK);
      blitOptical(g, SPRITES.T14_ring, 540, 956, { alpha: m.o * ex.o * dimK * 0.90, dy: ex.dy, scale: m.scale, rot: m.rot - 3 });
      blitCentered(g, SPRITES.T14_g, 540, 1004, { alpha: m.o * ex.o * dimK, dy: ex.dy, scale: m.scale, rot: m.rot, blur: Math.min(10, m.blur + ex.blur), glow: m.glow });
    }
  }

  // ===================== s25: T25 Hero Decree Stamp — "BANNED." =====================
  if (tSec >= 53.55 && tSec < 55.62) {
    const bAt = (TL.beats.banned || 53.72) - WORD_LEAD;
    const ex = omDissolveUp(tSec - 55.40, 0.16);
    const dimK = mix(1.0, 0.46, smooth(54.45, 54.80, tSec));
    if (tSec >= bAt && ex.o > 0.01) {
      const m = omSlam(tSec - bAt, 0.30);
      K.inkPool(g, 540, 960, 480, 220, 0.44 * m.o * ex.o * dimK);
      blitOptical(g, SPRITES.T25_ring, 540, 956, { alpha: m.o * ex.o * dimK * 0.90, dy: ex.dy, scale: m.scale, rot: m.rot - 3 });
      blitCentered(g, SPRITES.T25_ban, 540, 1004, { alpha: m.o * ex.o * dimK, dy: ex.dy, scale: m.scale, rot: m.rot, blur: Math.min(10, m.blur + ex.blur), glow: m.glow });
    }
  }

  // ===================== s26: T26–T27 End Card CTA — "WICKED AGES / Follow / for more." (True SenseVoice Sync!) =====================
  const s26Sec = S.f('s26') / FPS;
  if (tSec >= s26Sec + 0.04) {
    const tFol = (TL.beats.follow || 60.76) - WORD_LEAD;
    const tWic = (TL.beats.wicked || 61.12) - WORD_LEAD;
    const tMor = (TL.beats.for_more || 62.20) - WORD_LEAD;
    if (tSec >= tFol) {
      const mF = omBlurRise(tSec - tFol, 0.36);
      blitCentered(g, SPRITES.T27_fol, 540, 1232, { alpha: mF.o, dy: mF.dy, scale: mF.scale, blur: mF.blur, glow: mF.o * 0.14 });
    }
    if (tSec >= tWic) {
      const mW = omWipeR(tSec - tWic, 0.34);
      blitCentered(g, SPRITES.T26_wa, 540, 932, { alpha: mW.o, dx: mW.dx, blur: mW.blur, wipe: mW.wipe, glow: mW.glow });
      drawRuleWipe(g, 540, 986, 460, COL.gold, tSec - tWic - 0.06, 1.0, true);
    }
    if (tSec >= tMor) {
      const mM = omBlurRise(tSec - tMor, 0.34);
      blitCentered(g, SPRITES.T27_mor, 540, 1348, { alpha: mM.o, dy: mM.dy, scale: mM.scale, blur: mM.blur });
    }
  }
}

// ---------------------------------------------------------------- Master Frame Renderer
function drawAll(g, tg, cam, S) {
  init();
  const tSec = tg / FPS;

  drawHeroTitles(g, tg, tSec, S);

  for (let i = 0; i < BEATS.length; i++) {
    drawCaptionBeat(g, BEATS[i], tSec, tg);
  }
}

WA.TYPE = { init, drawAll, SPRITES, BEATS };
})();

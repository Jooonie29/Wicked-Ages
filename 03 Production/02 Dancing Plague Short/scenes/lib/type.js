// V2 Kinetic Typography & Caption Engine — The Town That Couldn't Stop Dancing (Strasbourg 1518).
//   Primitives (gradients, 3-pass shadow, blur mips, OpenMotion entrances) are the locked V1 engine
//   (PRODUCTION_WORKFLOW §typography). Caption beats come pre-merged from tools/build_timeline.py;
//   adjacent same-colour emphasis words merge into one hero ("four hundred.", "hot blood.", "red shoes").
//   ZERO runtime ctx.filter: every sprite and blur mip is baked once at ready.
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


// ---------------------------------------------------------------- V2 Caption Beat Composer
// Caption y / pool per shot (safe zones: top 220, bottom 380; caption band 1215–1500).
const SHOT_CAP = {
  s04_street: { y: 1380, pool: 0.54 }, s05_dance: { y: 1380, pool: 0.54 },
  s06_bust: { y: 1480, pool: 0.50 },
  s07_dozens: { y: 1370, pool: 0.56 }, s08_crowd: { y: 1370, pool: 0.56 },
  s09_doctor: { y: 1390, pool: 0.54 }, s10_guildhall: { y: 1390, pool: 0.54 },
  s11_stage: { y: 1400, pool: 0.54 }, s12_musicians: { y: 1420, pool: 0.56 },
  s13_spread: { y: 1380, pool: 0.56 }, s14_reverse: { y: 1380, pool: 0.56 },
  s15_decree: { y: 1500, pool: 0.46 }, s16_wagon: { y: 1440, pool: 0.54 },
  s17_map: { y: 455, pool: 0 }, s18_shrine: { y: 1400, pool: 0.54 },
  s19_shoes: { y: 1470, pool: 0.48 }, s20_faded: { y: 1390, pool: 0.54 },
  s21_death: { y: 1480, pool: 0.50 }, s22_record: { y: 1500, pool: 0.46 },
  s23_waller: { y: 1390, pool: 0.56 }, s24_famine: { y: 1480, pool: 0.48 },
  s25_curse: { y: 1450, pool: 0.54 }, s26_ergot: { y: 1490, pool: 0.46 },
  s27_fear: { y: 1450, pool: 0.52 },
};
// Per-beat overrides, keyed by caption n (timeline.json).
const STAGE_CFG = {
  2:  { heroAnim: 'wipeR', rule: COL.gold },            // and began to / dance.
  4:  { heroAnim: 'wipeR', inlineLead: true },           // call her Frau / Troffea.
  5:  { heroAnim: 'spring' },                            // She danced for / days.
  6:  { heroAnim: 'spring', inlineLead: true },          // Soon, dozens / joined her.
  8:  { heroAnim: 'slam', rule: COL.gold },              // four hundred.
  9:  { heroAnim: 'wipeR' },                             // Doctors blamed / hot blood.
  11: { heroAnim: 'wipeR' },                             // gave them / guildhalls.
  13: { heroAnim: 'spring', inlineAll: true },           // it built a stage
  14: { heroAnim: 'wipeR', inlineAll: true },            // and hired musicians
  16: { heroAnim: 'slam', rule: COL.gold },              // backfired.
  17: { heroAnim: 'wipeR' },                             // spread.
  18: { heroAnim: 'wipeR', inlineLead: true },           // So the council / reversed / course.
  20: { heroAnim: 'slam', rule: COL.crimson, shake: 5 }, // banned.
  22: { heroAnim: 'wipeR' },                             // to Saint Vitus's shrine at / Saverne.
  24: { heroAnim: 'spring', rule: COL.crimson },         // they were given / red shoes
  26: { heroAnim: 'wipeR' },                             // faded.
  28: { heroAnim: 'slam', rule: COL.gold },              // death.
  29: { heroAnim: 'wipeR', rule: COL.gold },             // No record
  32: { heroAnim: 'wipeR' },                             // mass stress:
  33: { heroAnim: 'spring' },                            // famine,
  34: { heroAnim: 'spring' },                            // disease,
  35: { heroAnim: 'wipeR', inlineLead: true },           // and fear of Saint Vitus's / curse.
  36: { heroAnim: 'slam' },                              // doubted.
  37: { heroAnim: 'wipeR', inlineLead: true },           // Perhaps / dancing
  39: { heroAnim: 'slam', rule: COL.crimson, shake: 4 }, // Fear / was.
};

const BEATS = [];
let READY = false;

function shotAt(sec) {
  const sh = TL.shots;
  for (let i = sh.length - 1; i >= 0; i--) if (sec >= sh[i].a - 1e-6) return sh[i].name;
  return sh[0].name;
}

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
    items: laid, width: totalW * fit, fit,
    maxH: Math.max(...items.map(it => it.spr.h)) * fit,
    maxDesc: Math.max(...items.map(it => (it.spr.desc || 0))) * fit,
  };
}

// Merge adjacent emphasis words of the same colour into ONE hero word (keeps the first word's onset).
function mergeEmph(words) {
  const out = [];
  for (const w of words) {
    const last = out[out.length - 1];
    if (last && w.emph && last.emph === w.emph) {
      last.w = last.w + ' ' + w.w; last.b = w.b;
    } else out.push(Object.assign({}, w));
  }
  return out;
}

function buildBeat(cap) {
  const n = cap.n;
  const base = SHOT_CAP[shotAt(cap.a + 0.05)] || { y: 1380, pool: 0.54 };
  const cfg = Object.assign({}, base, STAGE_CFG[n] || {});
  const a = cap.a, b = cap.b;
  const normWords = mergeEmph(cap.words);
  const heroIdx = normWords.findIndex(w => w.emph);

  // Format N: no emphasis -> 1 centred italic line
  if (heroIdx === -1) {
    const sz = normWords.length >= 4 ? 76 : 86;
    const row = layoutRow(normWords.map(w => ({
      w: w.w, a: w.a, spr: bakeText(null, w.w, { font: 'B', size: sz, col: 'bone' }), anim: 'blurRise', isHero: false,
    })), 900);
    return { n, a, b, cfg, rows: [row], rowOffsets: [20], heroAt: a, ruleW: row.width, ruleY: 20 + Math.max(20, row.maxDesc + 16) };
  }

  const heroWord = normWords[heroIdx];
  const heroCol = cfg.forceCol || (heroWord.emph === 'red' ? 'crimson' : 'gold');
  const heroAnim = cfg.heroAnim || (heroCol === 'crimson' ? 'spring' : 'wipeR');
  const leadWords = normWords.slice(0, heroIdx);
  const tailWords = normWords.slice(heroIdx + 1);
  const bone = (w, size) => ({ w: w.w, a: w.a, spr: bakeText(null, w.w, { font: 'B', size, col: 'bone' }), anim: 'blurRise', isHero: false });
  const hero = size => ({ w: heroWord.w, a: heroWord.a, spr: bakeText(null, heroWord.w, { font: 'H', size, col: heroCol }), anim: heroAnim, isHero: true });

  if (cfg.inlineAll) {
    const items = normWords.map((w, idx) => idx === heroIdx ? hero(114) : bone(w, 78));
    const row = layoutRow(items, 900);
    return { n, a, b, cfg, rows: [row], rowOffsets: [24], heroAt: heroWord.a, ruleW: row.width, ruleY: 24 + Math.max(20, row.maxDesc + 16) };
  }

  if (cfg.inlineLead && leadWords.length > 0) {
    // lead words + hero on one line; tail (if any) on a second line
    const r1 = layoutRow([...leadWords.map(w => bone(w, 68)), hero(128)], 900);
    if (!tailWords.length) {
      return { n, a, b, cfg, rows: [r1], rowOffsets: [30], heroAt: heroWord.a, ruleW: r1.width, ruleY: 30 + Math.max(20, r1.maxDesc + 14) };
    }
    const r2 = layoutRow(tailWords.map(w => bone(w, 68)), 900);
    return { n, a, b, cfg, rows: [r1, r2], rowOffsets: [-16, 78], heroAt: heroWord.a, ruleW: r1.width, ruleY: -16 + Math.max(18, r1.maxDesc + 12) };
  }

  // Standard Format S: lead / HERO / tail
  const rows = [], offsets = [];
  const heroSize = (leadWords.length === 0 && tailWords.length === 0) ? 148 : 136;
  if (leadWords.length > 0) rows.push(layoutRow(leadWords.map(w => bone(w, 64)), 860));
  const rHero = layoutRow([hero(heroSize)], 900);
  rows.push(rHero);
  if (tailWords.length > 0) rows.push(layoutRow(tailWords.map(w => bone(w, 66)), 860));
  const heroDrop = Math.max(22, (rHero.maxDesc || 0) + 16);
  let ruleY = 48;
  if (rows.length === 1) { offsets.push(34); ruleY = 34 + heroDrop; }
  else if (rows.length === 2 && leadWords.length > 0) { offsets.push(-78, 56); ruleY = 56 + heroDrop; }
  else if (rows.length === 2) { offsets.push(-8, 86); ruleY = -8 + heroDrop; }
  else { offsets.push(-94, 18, 102); ruleY = 18 + heroDrop; }
  return { n, a, b, cfg, rows, rowOffsets: offsets, heroAt: heroWord.a, ruleW: Math.min(580, rHero.width + 28), ruleY };
}

// ---------------------------------------------------------------- Context tags [id, text, frameA, frameB]
const TAGS = [
  ['TAG_lane',   'A NARROW STREET · NO MUSIC',          196, 245],
  ['TAG_named',  'NAMED IN LATER ACCOUNTS',             298, 378],
  ['TAG_6days',  'ABOUT 6 DAYS · CHRONICLE',            392, 421],
  ['TAG_30',     '30+ WITHIN DAYS',                     426, 475],
  ['TAG_differ', 'ACCOUNTS DIFFER · 50 TO 400',         480, 538],
  ['TAG_blood',  'A NATURAL DISEASE · OVERHEATED BLOOD', 552, 598],
  ['TAG_halls',  "TANNERS' HALL · CARPENTERS' HALL",    604, 664],
  ['TAG_chron1', 'CHRONICLE ACCOUNT',                   668, 694],
  ['TAG_mkt',    'HORSE MARKET · GRAIN MARKET',         696, 712],
  ['TAG_drums',  'DRUMS AND PIPES',                     728, 786],
  ['TAG_waller1', "JOHN WALLER'S READING",              790, 890],
  ['TAG_stages', 'STAGES PULLED DOWN',                  896, 942],
  ['TAG_until',  'UNTIL 29 SEPTEMBER',                  952, 990],
  ['TAG_fine',   'FINE · 30 SHILLINGS',                 992, 1023],
  ['TAG_wagons', 'HOSPITAL WAGONS',                     1028, 1072],
  ['TAG_vitus',  "ST VITUS'S SHRINE",                   1082, 1146],
  ['TAG_chron2', 'CHRONICLE ACCOUNT',                   1150, 1207],
  ['TAG_holy',   'HOLY WATER · SMALL CROSSES',          1212, 1248],
  ['TAG_sept',   'BY EARLY SEPTEMBER',                  1253, 1307],
  ['TAG_disp',   'DISPUTED',                            1311, 1345],
  ['TAG_later',  'LATER ACCOUNTS ONLY',                 1347, 1383],
  ['TAG_rec',    'CITY RECORDS · 1518',                 1387, 1420],
  ['TAG_nocount', 'NO DEATH COUNT GIVEN',               1422, 1455],
  ['TAG_waller', 'JOHN WALLER · HISTORIAN',             1460, 1512],
  ['TAG_mpi',    'MASS PSYCHOGENIC ILLNESS',            1514, 1553],
  ['TAG_harv',   'HARVEST FAILURES',                    1557, 1574],
  ['TAG_epi',    'EPIDEMICS',                           1576, 1598],
  ['TAG_curse',  "ST VITUS'S CURSE · BELIEF",           1603, 1665],
  ['TAG_ergot',  'ERGOT RESTRICTS BLOOD FLOW',          1672, 1735],
];

const EXIT_DUR  = 0.11;
const WORD_LEAD = 0.03;

// ---------------------------------------------------------------- Pre-bake everything once
function init() {
  if (READY) return;
  READY = true;

  BEATS.length = 0;
  (TL.captions || []).forEach(cap => BEATS.push(buildBeat(cap)));

  // exitStart: never overlap the next beat, and clear before every non-hard-cut transition.
  const bnds = Object.values((WA.P && WA.P.BND) || {}).filter(b => b.dev !== 'internal' && b.dev !== 'fogreveal');
  for (let i = 0; i < BEATS.length; i++) {
    const cur = BEATS[i];
    const nextA = (i + 1 < BEATS.length) ? BEATS[i + 1].a : 999;
    const gap = nextA - cur.b;
    let exStart = gap >= 0.20 ? Math.min(cur.b + 0.24, nextA - 0.14) : (nextA - 0.14);
    for (const bd of bnds) {
      const cutSec = bd.cut / FPS;
      if (cutSec >= cur.a + 0.25 && cutSec <= Math.min(nextA + 0.12, cur.b + 0.70)) {
        const leadF = bd.dev === 'rotwhip' ? Math.min(bd.pre || 0, 7) : Math.min(bd.pre || 0, 5);
        const clearAt = (bd.cut - leadF) / FPS;
        const lastRow = cur.rows[cur.rows.length - 1];
        const lastWordA = (lastRow && lastRow.items.length) ? lastRow.items[lastRow.items.length - 1].a : cur.a;
        const minHold = Math.max(cur.a + 0.30, lastWordA + 0.26);
        exStart = Math.min(exStart, Math.max(minHold, clearAt - EXIT_DUR));
      }
    }
    // last beat "Fear was." must be gone before the box collapse starts
    if (cur.n === 39) exStart = Math.min(exStart, (TL.beats.collapse_box || 61.53) - EXIT_DUR - 0.02);
    cur.exitStart = Math.max(cur.a + 0.20, exStart);
  }

  // Hook — "Could dancing / become a / plague?"
  bakeText('H_could',  'Could',    { font: 'B', size: 84,  col: 'bone' });
  bakeText('H_dancing','dancing',  { font: 'H', size: 150, col: 'gold' });
  bakeText('H_become', 'become a', { font: 'B', size: 84,  col: 'bone' });
  bakeText('H_plague', 'plague?',  { font: 'H', size: 176, col: 'crimson' });
  // "It / did."
  bakeText('H_it',  'It',   { font: 'B', size: 84,  col: 'bone' });
  bakeText('H_did', 'did.', { font: 'H', size: 230, col: 'gold' });
  // Year card — JULY / 1518 / ◆ / STRASBOURG / ALSACE · HOLY ROMAN EMPIRE
  bakeText('Y_july', 'JULY', { font: 'SC', size: 70, col: 'gold', track: 0.28 });
  const dig = { font: 'SC', size: 330, col: 'cream', outline: ['rgba(255,244,214,0.34)', 1.2], glowLayer: true };
  ['1', '5', '1', '8'].forEach((d, i) => bakeText('Y_d' + i, d, dig));
  bakeText('Y_city', 'STRASBOURG', { font: 'SC', size: 52, col: 'gold', track: 0.20 });
  bakeText('Y_loc',  'ALSACE  ·  HOLY ROMAN EMPIRE', { font: 'SC', size: 30, col: 'bone', track: 0.24, glow: false });
  // CTA
  bakeText('C_wa',  'WICKED AGES', { font: 'SC', size: 92,  col: 'gold', track: 0.13 });
  bakeText('C_fol', 'Follow',      { font: 'H',  size: 184, col: 'bone', glowLayer: true });
  bakeText('C_mor', 'for more.',   { font: 'B',  size: 88,  col: 'gold' });
}

// ---------------------------------------------------------------- Beat renderers
function drawCaptionBeat(g, beat, tSec, tg) {
  const startT = beat.a - WORD_LEAD;
  const endT = beat.exitStart + EXIT_DUR;
  if (tSec < startT || tSec > endT) return;
  const ex = omDissolveUp(tSec - beat.exitStart, EXIT_DUR);
  if (ex.o <= 0.008) return;
  const cfg = beat.cfg, cy = cfg.y;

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
    WA.K.inkPool(g, 540, cy, rx, ry, cfg.pool * oc((tSec - startT) / 0.16) * ex.o);
  }
  beat.rows.forEach((row, ri) => {
    const baseY = cy + beat.rowOffsets[ri] + shY;
    row.items.forEach(it => {
      const dt = tSec - (it.a - WORD_LEAD);
      if (dt <= 0) return;
      const m = evalEntrance(it.anim, dt);
      blitOptical(g, it.spr, 540 + it.ox + shX, baseY, {
        alpha: m.o * ex.o, dx: m.dx, dy: m.dy + ex.dy, scale: m.scale * it.fit, rot: m.rot,
        blur: Math.min(10, m.blur + ex.blur), wipe: m.wipe, glow: m.glow,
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
  blitCentered(g, spr, 540, 214, { alpha: m.o * ex.o, dy: m.dy * 0.65 + ex.dy, scale: m.scale, blur: Math.min(10, m.blur + ex.blur) });
}

const tw = (pid, i, fb) => { const w = (TL.titleWords[pid] || [])[i]; return (w ? w.a : fb) - WORD_LEAD; };
const blitM = (g, spr, x, y, m, ex, extra = {}) => blitCentered(g, spr, x, y, Object.assign({
  alpha: m.o * ex.o, dx: m.dx || 0, dy: (m.dy || 0) + ex.dy, scale: m.scale ?? 1, rot: m.rot || 0,
  blur: Math.min(10, (m.blur || 0) + ex.blur), wipe: m.wipe ?? 1, glow: m.glow || 0,
}, extra));

function drawHeroTitles(g, tg, tSec, S) {
  const K = WA.K;

  // ===== s01: "Could dancing / become a / plague?" =====
  if (tSec >= 0.2 && tSec < 2.05) {
    const tC = tw('p01', 0, 0.3), tD = tw('p01', 1, 0.6), tB = tw('p01', 2, 1.07), tP = tw('p01', 4, 1.5);
    const ex = omDissolveUp(tSec - 1.90, 0.12);
    if (ex.o > 0.01) {
      K.inkPool(g, 540, 1340, 520, 300, 0.58 * oc((tSec - tC) / 0.16) * ex.o);
      const sC = SPRITES.H_could, sD = SPRITES.H_dancing, gap = 30;
      const tot = sC.w + gap + sD.w, x0 = 540 - tot / 2;
      if (tSec >= tC) { const m = omBlurRise(tSec - tC); blitOptical(g, sC, x0, 1230, { alpha: m.o * ex.o, dy: m.dy + ex.dy, scale: m.scale, blur: Math.min(10, m.blur + ex.blur) }); }
      if (tSec >= tD) { const m = omWipeR(tSec - tD); blitOptical(g, sD, x0 + sC.w + gap, 1230, { alpha: m.o * ex.o, dx: m.dx, dy: ex.dy, blur: Math.min(10, m.blur + ex.blur), wipe: m.wipe, glow: m.glow }); }
      if (tSec >= tB) blitM(g, SPRITES.H_become, 540, 1336, omBlurRise(tSec - tB), ex);
      if (tSec >= tP) {
        blitM(g, SPRITES.H_plague, 540, 1500, omSlam(tSec - tP, 0.30), ex);
      }
    }
  }

  // ===== s02: "It / did." =====
  if (tSec >= 2.0 && tSec < 2.90) {
    const tI = tw('p02', 0, 2.07), tD = tw('p02', 1, 2.23);
    const ex = omDissolveUp(tSec - 2.73, 0.12);
    if (ex.o > 0.01) {
      K.inkPool(g, 540, 1330, 500, 320, 0.58 * oc((tSec - tI) / 0.14) * ex.o);
      if (tSec >= tI) blitM(g, SPRITES.H_it, 540, 1215, omBlurRise(tSec - tI), ex);
      if (tSec >= tD) {
        blitM(g, SPRITES.H_did, 540, 1445, omSlam(tSec - tD, 0.30), ex);
      }
    }
  }

  // ===== s03: Year card — JULY / 1518 / ◆ / STRASBOURG =====
  if (tSec >= 3.04 && tSec < 6.30) {
    const tJ = tw('p03', 0, 3.07), ySec = tw('p03', 1, 3.83), cSec = tw('p03', 2, 5.40);
    const ex = omDissolveUp(tSec - 6.10, 0.16);
    if (ex.o > 0.01) {
      const mJ = tSec >= tJ ? omBlurRise(tSec - tJ) : { o: 0, dy: 0, scale: 1, blur: 0 };
      K.inkPool(g, 540, 995, 500, 400, 0.36 * Math.max(0.35, mJ.o) * ex.o);
      const jk = oc((tSec - tJ - 0.06) / 0.34);
      if (jk > 0.01) {
        g.save();
        g.globalAlpha = 0.68 * jk * ex.o;
        const jy = 786 + mJ.dy + ex.dy, jh = SPRITES.Y_july.w * 0.5 + 28, jl = 115 * jk;
        const lgL = g.createLinearGradient(540 - jh - jl, jy, 540 - jh, jy);
        lgL.addColorStop(0, 'rgba(221,191,115,0)'); lgL.addColorStop(1, 'rgba(221,191,115,0.92)');
        g.fillStyle = lgL; g.fillRect(540 - jh - jl, jy, jl, 2);
        const lgR = g.createLinearGradient(540 + jh, jy, 540 + jh + jl, jy);
        lgR.addColorStop(0, 'rgba(221,191,115,0.92)'); lgR.addColorStop(1, 'rgba(221,191,115,0)');
        g.fillStyle = lgR; g.fillRect(540 + jh, jy, jl, 2);
        g.restore();
      }
      if (tSec >= tJ) blitM(g, SPRITES.Y_july, 540, 810, mJ, ex);

      const baseY = 1086, xs = [303, 461, 619, 777], offs = [-0.08, -0.03, 0.02, 0.07];
      let maxDesc = 0;
      xs.forEach((x, i) => {
        const spr = SPRITES['Y_d' + i];
        maxDesc = Math.max(maxDesc, spr.desc || 0);
        const at = ySec + offs[i];
        if (tSec < at) return;
        blitM(g, spr, x, baseY - (spr.desc || 0), omSpring(tSec - at, 0.30), ex);
      });
      const ruleY = baseY + Math.max(38, Math.min(48, maxDesc + 36)) + ex.dy;
      if (tSec >= ySec + 0.1) {
        const uk = oc((tSec - ySec - 0.1) / 0.32), halfW = 270 * uk;
        g.save();
        g.globalAlpha = ex.o;
        const rg = g.createLinearGradient(540 - halfW, ruleY, 540 + halfW, ruleY);
        rg.addColorStop(0, 'rgba(158,24,21,0)'); rg.addColorStop(0.18, '#B8211C'); rg.addColorStop(0.5, '#F03D32');
        rg.addColorStop(0.82, '#B8211C'); rg.addColorStop(1, 'rgba(158,24,21,0)');
        g.fillStyle = rg; g.fillRect(540 - halfW, ruleY, halfW * 2, 5.5);
        const g2 = g.createLinearGradient(540 - halfW * 0.85, ruleY, 540 + halfW * 0.85, ruleY);
        g2.addColorStop(0, 'rgba(232,193,100,0)'); g2.addColorStop(0.5, 'rgba(246,216,138,0.88)'); g2.addColorStop(1, 'rgba(232,193,100,0)');
        g.fillStyle = g2; g.fillRect(540 - halfW * 0.85, ruleY + 8, halfW * 1.7, 1.8);
        const dm = 7.5 * uk;
        g.translate(540, ruleY + 3); g.rotate(Math.PI / 4);
        g.fillStyle = '#F6DC92'; g.fillRect(-dm, -dm, dm * 2, dm * 2);
        g.strokeStyle = '#6A1210'; g.lineWidth = 1.6; g.strokeRect(-dm, -dm, dm * 2, dm * 2);
        g.restore();
      }
      if (tSec >= cSec) {
        const mS = omWipeR(tSec - cSec, 0.34);
        blitCentered(g, SPRITES.Y_city, 540, ruleY - ex.dy + 80, { alpha: mS.o * ex.o, dx: mS.dx, dy: ex.dy, blur: Math.min(10, mS.blur + ex.blur), wipe: mS.wipe, glow: mS.glow });
      }
      if (tSec >= cSec + 0.18) {
        const mL = omBlurRise(tSec - cSec - 0.18, 0.32);
        blitCentered(g, SPRITES.Y_loc, 540, ruleY - ex.dy + 138, { alpha: mL.o * ex.o * 0.66, dy: mL.dy * 0.6 + ex.dy, blur: Math.min(10, mL.blur + ex.blur) });
      }
    }
  }

  // ===== s28: CTA — WICKED AGES / Follow / for more. =====
  const ctaSec = S.f('s28_cta') / FPS;
  if (tSec >= ctaSec + 0.02) {
    const tF = (TL.beats.follow || 62.17) - WORD_LEAD;
    const tW = (TL.beats.wicked || 62.53) - WORD_LEAD;
    const tM = (TL.beats.for_more || 63.27) - WORD_LEAD;
    if (tSec >= tF) {
      const m = omBlurRise(tSec - tF, 0.36);
      blitCentered(g, SPRITES.C_fol, 540, 1232, { alpha: m.o, dy: m.dy, scale: m.scale, blur: m.blur, glow: m.o * 0.14 });
    }
    if (tSec >= tW) {
      const m = omWipeR(tSec - tW, 0.34);
      blitCentered(g, SPRITES.C_wa, 540, 932, { alpha: m.o, dx: m.dx, blur: m.blur, wipe: m.wipe, glow: m.glow });
      drawRuleWipe(g, 540, 986, 460, COL.gold, tSec - tW - 0.06, 1.0, true);
    }
    if (tSec >= tM) {
      const m = omBlurRise(tSec - tM, 0.34);
      blitCentered(g, SPRITES.C_mor, 540, 1348, { alpha: m.o, dy: m.dy, scale: m.scale, blur: m.blur });
    }
  }
}

// ---------------------------------------------------------------- Master frame renderer
function drawAll(g, tg, cam, S) {
  init();
  const tSec = tg / FPS;
  drawHeroTitles(g, tg, tSec, S);
  for (let i = 0; i < BEATS.length; i++) drawCaptionBeat(g, BEATS[i], tSec, tg);
}

WA.TYPE = { init, drawAll, SPRITES, BEATS, TAGS };
})();

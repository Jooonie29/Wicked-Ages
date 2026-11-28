#!/usr/bin/env python3
"""Procedural fallback surfaces and FX plates for the rework (REWORK_PLAN C0/C2, B2).
Writes assets/surfaces/surf_*.jpg (2160x3840) and assets/fx/*.jpg|png. A Flow still with the same key, dropped into
assets/surfaces/ (or assets/fx/), replaces the fallback; run with --force to rebuild the fallbacks.
Usage: python3 tools/make_textures.py [--force] [name ...]"""
import os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, map_coordinates

H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SD, FD = H + '/assets/surfaces', H + '/assets/fx'
os.makedirs(SD, exist_ok=True); os.makedirs(FD, exist_ok=True)
SW, SH = 2160, 3840
rng = np.random.default_rng(897)

def vnoise(w, h, cell, seed):
    r = np.random.default_rng(seed); gw, gh = int(w / cell) + 3, int(h / cell) + 3
    g = r.random((gh, gw)).astype(np.float32)
    return np.asarray(Image.fromarray(g).resize((int(gw * cell), int(gh * cell)), Image.BICUBIC))[:h, :w]
def fbm(w, h, cell, seed, oct=5, gain=0.5):
    v = np.zeros((h, w), np.float32); a = 1; tot = 0
    for i in range(oct):
        c = max(1.5, cell / 2 ** i); v += a * vnoise(w, h, c, seed + i * 101); tot += a; a *= gain
    return v / tot
def norm(x): x = x - x.min(); return x / (x.max() + 1e-6)
def warp(img, dx, dy):
    h, w = img.shape; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    return map_coordinates(img, [yy + dy, xx + dx], order=1, mode='reflect')
def save(arr, path, q=88):
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(path, quality=q, subsampling=0) if path.endswith('.jpg') \
        else Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(path, optimize=True)
    print('wrote', os.path.relpath(path, H))
def rgb(base, lum):  # base colour (3,) times luminance map (h,w)
    return np.stack([lum * base[0], lum * base[1], lum * base[2]], -1)
def specks(h, w, n, rmin, rmax, seed):
    im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im); r = np.random.default_rng(seed)
    for _ in range(n):
        x, y, rr = r.random() * w, r.random() * h, rmin + r.random() * (rmax - rmin); a = int(80 + r.random() * 175)
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=a)
    return np.asarray(im, np.float32) / 255
def lines(h, w, n, lmin, lmax, wid, seed, vertical=None, jag=0.0, alpha=(60, 200)):
    im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im); r = np.random.default_rng(seed)
    for _ in range(n):
        x, y = r.random() * w, r.random() * h; L = lmin + r.random() * (lmax - lmin)
        ang = (np.pi / 2 + (r.random() - .5) * 0.15) if vertical else r.random() * np.pi
        pts = [(x, y)]; seg = max(4, int(L / 18))
        for k in range(seg):
            ang += (r.random() - .5) * jag; x += np.cos(ang) * L / seg; y += np.sin(ang) * L / seg; pts.append((x, y))
        d.line(pts, fill=int(alpha[0] + r.random() * (alpha[1] - alpha[0])), width=wid)
    return np.asarray(im, np.float32) / 255
def cracks(h, w, n, seed, length=600):
    im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im); r = np.random.default_rng(seed)
    def walk(x, y, ang, L, depth):
        pts = [(x, y)]
        while L > 0:
            st = 6 + r.random() * 10; ang += (r.random() - .5) * 0.9; x += np.cos(ang) * st; y += np.sin(ang) * st; L -= st; pts.append((x, y))
            if depth < 2 and r.random() < 0.025: walk(x, y, ang + (r.random() - .5) * 2, L * 0.5, depth + 1)
        d.line(pts, fill=int(150 + r.random() * 100), width=1 if depth else 2)
    for _ in range(n): walk(r.random() * w, r.random() * h, r.random() * 6.28, length * (0.4 + r.random()), 0)
    return np.asarray(im, np.float32) / 255

# ---------------------------------------------------------------- surfaces
def charcoal():   # S2: gritty dark charcoal stone board
    w, h = SW, SH
    low = fbm(w, h, 700, 1, 4); mid = fbm(w, h, 90, 2, 4)
    tooth = gaussian_filter(rng.random((h, w)).astype(np.float32), (2.2, 0.6))   # vertical fibre tooth
    fine = rng.random((h, w)).astype(np.float32)
    lum = 40 + (low - .5) * 16 + (mid - .5) * 10 + (tooth - .5) * 26 + (fine - .5) * 8
    scuff = gaussian_filter(lines(h, w, 70, 300, 1400, 5, 3, vertical=True, jag=0.02, alpha=(20, 70)), (6, 2.5))
    scr = lines(h, w, 260, 40, 260, 1, 4, jag=0.15, alpha=(40, 130))
    sp = specks(h, w, 2600, 0.6, 2.2, 5)
    lum = lum + scuff * 30 + scr * 22 + sp * 70
    a = rgb((1.0, 0.97, 0.93), lum)
    save(a, SD + '/surf_charcoal_board.jpg')
def plaster():    # S6: aged lime plaster wall
    w, h = SW, SH
    low = fbm(w, h, 900, 11, 4); mid = fbm(w, h, 160, 12, 5); fine = rng.random((h, w)).astype(np.float32)
    trowel = gaussian_filter(fbm(w, h, 240, 13, 3), 8)
    rib = np.sin(np.arange(h) * 2 * np.pi / 8)[:, None] * 1.6
    lum = 204 + (low - .5) * 26 + (mid - .5) * 14 + (trowel - .5) * 18 + (fine - .5) * 9 + rib
    cr = gaussian_filter(cracks(h, w, 9, 14, 700), 0.7)
    stains = np.clip((fbm(w, h, 420, 15, 4) - .62) * 3, 0, 1)
    lum = lum * (1 - cr * 0.45) * (1 - stains * 0.12)
    a = rgb((1.0, 0.955, 0.875), lum)
    sp = specks(h, w, 900, 0.6, 1.8, 16); a -= sp[..., None] * 40
    save(a, SD + '/surf_plaster_wall.jpg')
def oak():        # S3: worn dark oak planks, vertical, long streaky grain
    w, h = SW, SH
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    edges = np.cumsum(np.r_[0, rng.integers(300, 470, 12)]); plank = np.searchsorted(edges, xx, side='right') - 1
    lx = xx - edges[plank]; pw = (edges[plank + 1] - edges[plank]).astype(np.float32)
    wv = (fbm(w, h, 900, 22, 3) - .5) * 70 + np.sin(yy / 900 + plank * 1.7) * 25
    gx = xx + wv
    streak = gaussian_filter(rng.random((h, w)).astype(np.float32), (90, 0.9))
    streak = warp(streak, wv * 0 + (fbm(w, h, 600, 29, 2) - .5) * 40, wv * 0)
    fine = gaussian_filter(rng.random((h, w)).astype(np.float32), (18, 0.6))
    # cathedral arches: rings around a far-off centre per plank
    cy = (plank * 1531 % 4000).astype(np.float32) - 500; rad = np.sqrt(((gx - edges[plank] - pw / 2) * 3.2) ** 2 + ((yy - cy) * 0.12) ** 2)
    ring = np.sin(rad * 2 * np.pi / 34 + fbm(w, h, 200, 23, 3) * 6)
    tone = np.array([1.0, .84, 1.07, .9, .96, 1.03, .88, 1.05, .93, 1.0, .9, 1.02, .97])[plank % 13]
    lum = (0.60 + (streak - .5) * 1.4 + (fine - .5) * 0.5 + ring * 0.045 + (fbm(w, h, 700, 24, 3) - .5) * 0.3) * tone
    gap = np.exp(-(lx ** 2) / 6) + np.exp(-((lx - pw) ** 2) / 6)
    lum *= 1 - np.clip(gap, 0, 1) * 0.8
    lum += np.exp(-((lx - 3) ** 2) / 4) * 0.08      # worn bevel highlight
    scr = lines(h, w, 700, 30, 320, 1, 24, jag=0.05, alpha=(30, 110)); lum = lum + scr * 0.08
    ink = np.clip((fbm(w, h, 180, 25, 4) - .66) * 4, 0, 1) * (fbm(w, h, 900, 26, 2) > .58)
    lum *= 1 - gaussian_filter(ink, 2) * 0.55
    rings = np.zeros((h, w), np.float32)                  # faint cup rings
    for i in range(4):
        cx_, cy_, r_ = rng.random() * w, rng.random() * h, 90 + rng.random() * 60
        d = np.abs(np.sqrt((xx - cx_) ** 2 + (yy - cy_) ** 2) - r_); rings += np.exp(-d ** 2 / 30) * 0.18
    lum *= 1 - rings
    a = rgb((104, 68, 40), np.clip(lum, 0.05, 1.6))
    save(a, SD + '/surf_oak_desk.jpg')
def crumple_height(w, h, seed, cell=260):
    n = 0
    for i, (c, a) in enumerate([(cell, 1.0), (cell / 2.2, .55), (cell / 5, .25)]):
        r = np.clip(1 - np.abs(fbm(w, h, c, seed + i * 7, 3) * 2 - 1), 0, 1); n = n + a * r ** 2.2
    dx = (fbm(w, h, cell * 1.5, seed + 50, 3) - .5) * 120; dy = (fbm(w, h, cell * 1.5, seed + 60, 3) - .5) * 120
    return warp(n.astype(np.float32), dx, dy)
def shade(hm, k=1.0):
    gy, gx = np.gradient(hm); return (-0.6 * gx - 0.8 * gy) * k
def crumpled():   # S4: crumpled cream paper card, broad creases
    w, h = SW // 2, SH // 2
    hm = crumple_height(w, h, 31, 300); s = shade(hm, 150)
    # a few sharp straight creases
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); cr = np.zeros((h, w), np.float32)
    for i in range(7):
        ang = rng.random() * np.pi; c, sn = np.cos(ang), np.sin(ang); off = rng.random() * (w * c + h * sn)
        d = xx * c + yy * sn - off; cr += np.tanh(d / 3) * np.exp(-d ** 2 / 4000) * 0.5
    s = s + np.gradient(cr)[1] * 6 - np.gradient(cr)[0] * 8
    s = np.asarray(Image.fromarray(s.astype(np.float32)).resize((SW, SH), Image.BICUBIC))
    fib = gaussian_filter(rng.random((SH, SW)).astype(np.float32), 0.8)
    lum = 212 + np.tanh(s * 0.9) * 22 + (fib - .5) * 9 + (fbm(SW, SH, 700, 32, 3) - .5) * 12
    a = rgb((1.0, 0.95, 0.85), lum)
    save(a, SD + '/surf_crumpled_paper.jpg')
def slate_velvet():  # S5: black slate, crimson-black velvet drape across the lower two thirds
    w, h = SW, SH
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    st = 30 + (fbm(w, h, 400, 41, 5) - .5) * 16 + (rng.random((h, w)) - .5) * 6
    st += lines(h, w, 120, 40, 300, 1, 44, jag=0.1, alpha=(30, 90)) * 10
    slate = rgb((1.0, 1.0, 1.06), st)
    ang = np.deg2rad(62); u = xx * np.cos(ang) + yy * np.sin(ang); v = -xx * np.sin(ang) + yy * np.cos(ang)
    hgt = np.zeros((h, w), np.float32); r = np.random.default_rng(45)
    for k in range(7):
        f = 2 * np.pi / (260 + r.random() * 700); ph = r.random() * 6.28
        hgt += (0.6 + r.random()) * np.sin(u * f + ph + (fbm(w, h, 1400, 46 + k, 2) - .5) * 1.2) / (1 + k * 0.4)
    gy, gx = np.gradient(hgt); sl = (-0.6 * gx - 0.8 * gy) * 220
    sheen = np.clip(np.tanh(sl * 0.6), 0, 1) ** 2 * 0.8      # velvet: bright at grazing ridges
    body = 0.42 + np.tanh(sl * 0.45) * 0.22
    pile = gaussian_filter(rng.random((h, w)).astype(np.float32), 0.6)
    vl = np.clip(body + (pile - .5) * 0.1, 0.03, 1)
    vel = rgb((62, 11, 15), vl) + sheen[..., None] * np.array([46, 14, 14])
    edge = 0.34 * h + (fbm(w, 1, 300, 43, 3)[0] - .5) * 50 + np.sin(np.arange(w) / 420) * 70
    m = gaussian_filter((yy > edge[None, :]).astype(np.float32), 3)[..., None]
    sh = gaussian_filter((yy > edge[None, :] - 20).astype(np.float32), 40)[..., None]
    a = slate * (1 - sh * 0.5) * (1 - m) + vel * m
    save(a, SD + '/surf_slate_velvet.jpg')
def parchment():  # S1
    w, h = SW, SH
    lum = 0.86 + (fbm(w, h, 600, 51, 4) - .5) * 0.16 + (fbm(w, h, 80, 52, 4) - .5) * 0.06
    stain = np.clip((fbm(w, h, 380, 53, 4) - .58) * 3.5, 0, 1); lum *= 1 - gaussian_filter(stain, 4) * 0.18
    fox = gaussian_filter(specks(h, w, 400, 2, 9, 54), 3) * 0.25; lum *= 1 - fox
    fib = lines(h, w, 5000, 8, 40, 1, 55, jag=0.3, alpha=(20, 70)); lum += fib * 0.05
    a = rgb((232, 208, 160), lum)
    save(a, SD + '/surf_parchment.jpg')

# ---------------------------------------------------------------- FX plates (screen-blend on black)
def smoke(name, seed, tint, cell, thr, w=1620, h=2880, gain=230):
    dx = (fbm(w, h, cell * 2, seed + 5, 3) - .5) * cell * 1.6; dy = (fbm(w, h, cell * 2, seed + 6, 3) - .5) * cell * 1.6
    v = warp(fbm(w, h, cell, seed, 6), dx, dy)
    a = np.clip((v - thr) / (1 - thr), 0, 1) ** 1.6
    a = a * (0.75 + 0.25 * fbm(w, h, cell / 4, seed + 9, 3))
    save(rgb(tint, a * gain / 255 * 255 / 255) * 1.0, FD + f'/{name}.jpg')
def overlays():
    # Global fibre tooth + fold relief, signed: stored as RGBA (white with alpha = +, black with alpha = -), 1080x1920.
    w, h = 1080, 1920
    fib = (gaussian_filter(rng.random((h, w)).astype(np.float32), 1.2) - .5) * 2.4
    st = lines(h, w, 6000, 8, 30, 1, 61, jag=0.3, alpha=(60, 160)) * (rng.random() > -1)
    folds = shade(crumple_height(w, h, 62, 330), 120)
    s = fib * 0.45 + st * 0.6 * np.sign(rng.random((h, w)) - .5) + np.clip(folds, -1, 1) * 0.55
    s = np.clip(s, -1, 1)
    a = np.zeros((h, w, 4), np.float32); pos = s > 0
    a[..., 0:3] = np.where(pos[..., None], 255, 0); a[..., 3] = np.abs(s) * 255
    save(a, FD + '/tex_fibre_signed.png')
    # Paper boil: three crumple relief frames (signed, A applied in code), 540x960 upscaled at draw time.
    for i in range(3):
        sh = np.clip(shade(crumple_height(540, 960, 70 + i * 3, 130), 140), -1, 1)
        a = np.zeros((960, 540, 4), np.float32); pos = sh > 0
        a[..., 0:3] = np.where(pos[..., None], 255, 0); a[..., 3] = np.abs(sh) * 255
        save(a, FD + f'/tex_boil_{i}.png')

JOBS = {'surf_charcoal_board': charcoal, 'surf_plaster_wall': plaster, 'surf_oak_desk': oak,
        'surf_crumpled_paper': crumpled, 'surf_slate_velvet': slate_velvet, 'surf_parchment': parchment,
        'fx_smoke_black': lambda: smoke('fx_smoke_black', 81, (214, 204, 190), 320, 0.42),
        'fx_smoke_thin': lambda: smoke('fx_smoke_thin', 83, (196, 190, 182), 200, 0.5),
        'fx_clouds_night': lambda: smoke('fx_clouds_night', 82, (176, 186, 200), 520, 0.4),
        'overlays': overlays}
if __name__ == '__main__':
    force = '--force' in sys.argv; names = [a for a in sys.argv[1:] if not a.startswith('--')] or list(JOBS)
    for n in names:
        out = [p for p in (f'{SD}/{n}.jpg', f'{FD}/{n}.jpg', f'{FD}/tex_fibre_signed.png') if os.path.exists(p)]
        if out and not force and n != 'overlays': print('keep', n); continue
        JOBS[n]()

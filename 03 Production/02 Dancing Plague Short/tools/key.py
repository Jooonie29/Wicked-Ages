#!/usr/bin/env python
"""#808080 studio-grey keyer (PRODUCTION_WORKFLOW §4.5 / §7.2).

  key.py <in.jpg> <out.png> [--t0 14] [--t1 34] [--holes 0] [--erode 0] [--pad 12] [--maxw 1400]

1. Background model: median of the border, refined into a smooth local bg image (normalised blur
   of bg-like pixels) so Flow's soft grey vignette keys cleanly.
2. Border-connected flood fill over bg-like pixels -> background (subject greys that do not touch
   the bg through other bg-like pixels survive).
3. --holes N: also punch interior bg-like components of area >= N px that have low variance
   (chains, scrolls, arches, gaps between arms and body).
4. Soft alpha only in a 3 px band at the matte edge, then 2 px colour decontamination
   rgb = (rgb - (1-a)*bg) / a, so no grey halo on dark #120e0b.
5. Crop to the alpha bbox + pad and downscale so the width is <= maxw.
Run with /Users/jhunlytapaya/rea-video/.venv/bin/python
"""
import sys, argparse
import numpy as np, cv2


def key(path, out, t0=14, t1=34, holes=0, erode=0, pad=12, maxw=1400):
    bgr = cv2.imread(path, cv2.IMREAD_COLOR)
    img = bgr.astype(np.float32)
    H, W = img.shape[:2]
    b = 6
    border = np.concatenate([img[:b].reshape(-1, 3), img[-b:].reshape(-1, 3),
                             img[:, :b].reshape(-1, 3), img[:, -b:].reshape(-1, 3)])
    med = np.median(border, axis=0)
    # smooth local background model
    d0 = np.linalg.norm(img - med, axis=2)
    m0 = (d0 < 30).astype(np.float32)
    s = 61
    num = cv2.GaussianBlur(img * m0[..., None], (0, 0), s)
    den = cv2.GaussianBlur(m0, (0, 0), s)[..., None]
    bgimg = np.where(den > 0.05, num / np.maximum(den, 1e-6), med)
    dist = np.linalg.norm(img - bgimg, axis=2)

    cand = (dist < t1 * 0.6).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(cand, connectivity=4)
    edge_labels = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgmask = np.isin(lab, list(edge_labels))
    if holes:
        for i in range(1, n):
            if i in edge_labels or stats[i, cv2.CC_STAT_AREA] < holes:
                continue
            comp = lab == i
            if dist[comp].std() < 6 and dist[comp].mean() < t1 * 0.45:
                bgmask |= comp
    fg = (~bgmask).astype(np.uint8)
    # drop speckles: keep fg components larger than 0.02% of the frame
    n2, lab2, st2, _ = cv2.connectedComponentsWithStats(fg, connectivity=8)
    keep = np.zeros(n2, bool)
    keep[1:] = st2[1:, cv2.CC_STAT_AREA] > H * W * 0.0002
    fg = keep[lab2].astype(np.uint8)
    if erode:
        fg = cv2.erode(fg, np.ones((3, 3), np.uint8), iterations=erode)

    # soft alpha in a band at the matte edge
    hard = fg.astype(np.float32)
    band = cv2.dilate(fg, np.ones((7, 7), np.uint8)) - cv2.erode(fg, np.ones((7, 7), np.uint8))
    soft = np.clip((dist - t0) / float(t1 - t0), 0, 1)
    a = np.where(band > 0, soft * cv2.dilate(fg, np.ones((5, 5), np.uint8)), hard)
    a = cv2.GaussianBlur(a, (3, 3), 0.6)
    a[fg == 0] = np.minimum(a[fg == 0], soft[fg == 0])
    a[(cv2.dilate(fg, np.ones((5, 5), np.uint8)) == 0)] = 0

    # decontaminate within the 2 px edge band (and wherever alpha < 1)
    near = cv2.dilate(band, np.ones((3, 3), np.uint8)) > 0
    aa = np.maximum(a, 1e-3)[..., None]
    dec = (img - (1 - aa) * bgimg) / aa
    rgb = np.where((near | (a < 0.999))[..., None], dec, img)
    rgb = np.clip(rgb, 0, 255)

    ys, xs = np.where(a > 0.02)
    if len(ys) == 0:
        raise SystemExit('empty matte: ' + path)
    y0, y1 = max(0, ys.min() - pad), min(H, ys.max() + pad + 1)
    x0, x1 = max(0, xs.min() - pad), min(W, xs.max() + pad + 1)
    out_rgba = np.dstack([rgb, a[..., None] * 255])[y0:y1, x0:x1]
    out_rgba = np.clip(out_rgba, 0, 255).astype(np.uint8)
    h, w = out_rgba.shape[:2]
    if w > maxw:
        out_rgba = cv2.resize(out_rgba, (maxw, round(h * maxw / w)), interpolation=cv2.INTER_AREA)
    cv2.imwrite(out, out_rgba)  # BGRA order preserved
    touches = [bool(fg[0].any()), bool(fg[-1].any()), bool(fg[:, 0].any()), bool(fg[:, -1].any())]
    print(f'{out}: {out_rgba.shape[1]}x{out_rgba.shape[0]} bg={med.round().astype(int).tolist()} '
          f'cover={fg.mean():.2f} touches(t,b,l,r)={touches}')


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('inp'); p.add_argument('out')
    p.add_argument('--t0', type=float, default=14); p.add_argument('--t1', type=float, default=34)
    p.add_argument('--holes', type=int, default=0); p.add_argument('--erode', type=int, default=0)
    p.add_argument('--pad', type=int, default=12); p.add_argument('--maxw', type=int, default=1400)
    a = p.parse_args()
    key(a.inp, a.out, a.t0, a.t1, a.holes, a.erode, a.pad, a.maxw)

#!/usr/bin/env python
"""Rig slicer for Short #2 (PRODUCTION_WORKFLOW §4.5 rig rules, plan §0.5).

For every rig: each part owns a polygon (or a disk) of the keyed cut-out. Parts are written cropped to their
bbox with the bbox stored in rig_meta.json, so the browser never holds full-canvas part layers.
  - Front parts carry a 48 px joint overlap: pixels within 48 px of the polygon and of the pivot are copied
    into the part too (feathered), and stay in the body, so rotation never opens a seam.
  - Behind parts (feet, legs) are smeared upward `ext` px under the body so a lift never shows a cut top.
  - Body: part pixels removed; the area behind a part that lies inside the torso hull is kept and inpainted
    (TELEA) so a swinging limb reveals plausible cloth, not a hole. Disks (wheels) leave a true hole.
Run with /Users/jhunlytapaya/rea-video/.venv/bin/python tools/slice_rigs.py
"""
import json, os
import numpy as np, cv2

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = ROOT + '/assets/cutouts/'
OUT = ROOT + '/assets/cutouts/rig/'
OVL = 48
NOBACK = True


def mirror(poly):
    return [(100 - x, y) for x, y in poly]


ARM_T = [(31, 18.5), (24, 19), (18, 24), (15, 30), (13, 36), (9, 43), (4, 48), (0, 50), (0, 59), (12, 59), (16, 50),
         (18, 46), (23, 42), (29, 38), (33.5, 34), (34.5, 30), (33.5, 24), (32, 19)]
ARM_B = [(30, 19), (22, 20), (17, 26), (13, 33), (10, 40), (4, 47), (0, 50), (0, 59), (12, 59), (15, 50),
         (17, 46), (21.5, 42), (27, 38), (31, 34), (31.5, 28), (31, 22)]
ARM_A = [(29.5, 17.5), (21, 19), (16, 24), (12, 30), (9, 38), (5, 45), (1, 50), (1, 60), (15, 60), (18, 50),
         (21, 46), (25.6, 42), (30.2, 38), (30.3, 34), (30, 28), (30, 22)]
ARM_C = [(29.5, 17), (22, 19), (16, 25), (14, 32), (12, 38), (7, 45), (0, 50), (0, 60), (15, 60), (18, 50),
         (21, 46), (25.5, 42), (27.6, 38), (29.5, 32), (30, 23)]

RIGS = {
    'troffea': dict(src='cut_troffea', parts=[
        ('head', dict(poly=[(34, 0), (66, 0), (66, 12), (61, 18), (57, 21), (43, 21), (39, 18), (34, 12)], pivot=(50, 18.5))),
        ('arm_l', dict(poly=ARM_T, pivot=(25, 22.5))),
        ('arm_r', dict(poly=mirror(ARM_T), pivot=(75, 22.5))),
        ('skirt', dict(poly=[(27, 35), (73, 35), (85, 45), (95, 60), (100, 75), (100, 88), (80, 89.5), (70, 88.5), (60, 86.5),
                             (50, 85.5), (40, 86.5), (30, 88.5), (20, 89.5), (0, 88), (0, 75), (5, 60), (15, 45)],
                       pivot=(50, 37), over=[(26, 31), (74, 31), (74, 36), (26, 36)])),
        ('foot_l', dict(poly=[(8, 84), (46, 84), (46, 100), (8, 100)], pivot=(27, 89), behind=True, ext=110)),
        ('foot_r', dict(poly=[(54, 84), (92, 84), (92, 100), (54, 100)], pivot=(73, 89), behind=True, ext=110)),
    ]),
    'dancer_b': dict(src='cut_dancer_b', parts=[
        ('head', dict(poly=[(34, 0), (66, 0), (67, 13), (60, 16), (57, 19), (43, 19), (40, 16), (33, 13)], pivot=(50, 17))),
        ('arm_l', dict(poly=ARM_B, pivot=(25, 22.5))),
        ('arm_r', dict(poly=mirror(ARM_B), pivot=(75, 22.5))),
        ('skirt', dict(poly=[(27, 34), (73, 34), (85, 45), (95, 60), (100, 75), (100, 88.5), (70, 89.5), (50, 89), (30, 89.5),
                             (0, 88.5), (0, 75), (5, 60), (15, 45)],
                       pivot=(50, 36), over=[(26, 30), (74, 30), (74, 35), (26, 35)])),
        ('foot_l', dict(poly=[(8, 86), (46, 86), (46, 100), (8, 100)], pivot=(30, 90), behind=True, ext=110)),
        ('foot_r', dict(poly=[(54, 86), (92, 86), (92, 100), (54, 100)], pivot=(70, 90), behind=True, ext=110)),
    ]),
    'dancer_a': dict(src='cut_dancer_a', parts=[
        ('head', dict(poly=[(30, 0), (70, 0), (70, 8), (63, 9), (61, 15), (56, 17.5), (46, 17.5), (41, 14), (39, 9), (30, 9)], pivot=(50, 15.5))),
        ('arm_l', dict(poly=ARM_A, pivot=(25, 21))),
        ('arm_r', dict(poly=mirror(ARM_A), pivot=(75, 21))),
        ('leg_l', dict(poly=[(27, 49), (50.5, 49), (50, 58), (46, 70), (43, 85), (43, 100), (10, 100), (24, 88), (27, 72), (27, 58)],
                       pivot=(40, 51), behind=True, ext=110)),
        ('leg_r', dict(poly=[(50.5, 49), (74, 49), (75, 58), (77, 72), (80, 88), (93, 100), (62, 100), (60, 85), (56, 70), (52, 58)],
                       pivot=(61, 51), behind=True, ext=110)),
    ]),
    'dancer_c': dict(src='cut_dancer_c', parts=[
        ('head', dict(poly=[(34, 0), (62, 0), (63, 8), (60, 14), (56, 16.5), (44, 16.5), (40, 13), (37, 8)], pivot=(49, 15))),
        ('arm_l', dict(poly=ARM_C, pivot=(26, 21))),
        ('arm_r', dict(poly=mirror(ARM_C), pivot=(74, 21))),
        ('leg_l', dict(poly=[(26, 55), (50, 55), (48, 65), (44, 75), (41, 88), (40, 100), (10, 100), (21, 90), (23, 75), (23, 62)],
                       pivot=(37, 57), behind=True, ext=110)),
        ('leg_r', dict(poly=[(50, 55), (74, 55), (77, 62), (78, 75), (81, 90), (92, 100), (63, 100), (61, 88), (57, 75), (53, 65)],
                       pivot=(63, 57), behind=True, ext=110)),
    ]),
    'drummer': dict(src='cut_drummer', parts=[
        ('head', dict(poly=[(38, 0), (64, 0), (64, 8), (59, 13), (56, 16), (47, 16), (43, 13), (38, 8)], pivot=(51, 15))),
        ('arm_l', dict(poly=[(0, 4), (5, 3), (12, 15), (15, 20), (19, 26), (22, 31), (21, 37), (13, 37), (9, 30), (5, 24), (0, 12)],
                       pivot=(17, 32))),
        ('arm_r', dict(poly=[(74, 27), (80, 21), (88, 17), (100, 13), (100, 22), (97, 28), (93, 35), (84, 37), (78, 33)],
                       pivot=(85, 31))),
    ]),
    'piper': dict(src='cut_piper', parts=[
        ('pipe_arms', dict(poly=[(36, 14), (54, 13), (62, 15), (70, 20), (72, 26), (66, 28), (58, 27), (55, 30), (52, 45), (48, 46),
                                 (38, 44), (35, 38), (30, 33), (27, 28), (32, 24)], pivot=(47, 14))),
        ('head', dict(poly=[(30, 0), (58, 0), (58, 8), (56, 14), (52, 16), (42, 16), (38, 13), (32, 8)], pivot=(46, 15))),
    ]),
    'physician': dict(src='cut_physician', parts=[
        ('head', dict(poly=[(28, 0), (56, 0), (58, 10), (54, 17), (48, 19), (38, 19), (32, 14), (28, 8)], pivot=(44, 17))),
        ('arm_flask', dict(poly=[(62, 18), (72, 15), (80, 9), (87, 3), (97, 4), (98, 14), (94, 24), (95, 34), (99, 45), (86, 47),
                                 (76, 41), (70, 36), (64, 28)], pivot=(70, 23))),
    ]),
    'wagon': dict(src='cut_wagon', parts=[
        ('wheel_f', dict(disk=(850, 506, 131), pivot=None)),
        ('wheel_b', dict(disk=(1188, 472, 161), pivot=None)),
        ('horses', dict(poly=[(0, 8), (47, 8), (47, 100), (0, 100)], pivot=(47, 62))),
    ]),
}


def polymask(poly, W, H):
    m = np.zeros((H, W), np.uint8)
    pts = np.array([[x / 100 * (W - 1), y / 100 * (H - 1)] for x, y in poly], np.int32)
    cv2.fillPoly(m, [pts], 1)
    return m


def feather(m, s):
    return cv2.GaussianBlur(m.astype(np.float32), (0, 0), s) if s > 0 else m.astype(np.float32)


def crop_save(rgba, path):
    a = rgba[..., 3]
    ys, xs = np.where(a > 2)
    if len(ys) == 0:
        raise SystemExit('empty part ' + path)
    y0, y1, x0, x1 = max(0, ys.min() - 2), min(a.shape[0], ys.max() + 3), max(0, xs.min() - 2), min(a.shape[1], xs.max() + 3)
    cv2.imwrite(path, rgba[y0:y1, x0:x1])
    return [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]


def slice_rig(name, spec):
    src = cv2.imread(SRC + spec['src'] + '.png', cv2.IMREAD_UNCHANGED)
    H, W = src.shape[:2]
    rgb = src[..., :3].astype(np.float32)
    A = src[..., 3].astype(np.float32) / 255
    owned = np.zeros((H, W), np.uint8)  # union of owned part pixels
    holes = np.zeros((H, W), np.uint8)  # disk parts: real see-through holes
    meta = {'w': W, 'h': H, 'body': f'cutouts/rig/{name}_body.png', 'parts': {}}
    yy, xx = np.mgrid[0:H, 0:W]
    claimed = np.zeros((H, W), np.uint8)
    masks = {}
    for pn, ps in spec['parts']:
        if 'disk' in ps:
            cx, cy, r = ps['disk']
            m = (((xx - cx) ** 2 + (yy - cy) ** 2) <= r * r).astype(np.uint8) & (1 - claimed)
            holes |= (((xx - cx) ** 2 + (yy - cy) ** 2) <= (r - 3) ** 2).astype(np.uint8)
        else:
            m = polymask(ps['poly'], W, H) & (1 - claimed)
        claimed |= m
        masks[pn] = m
    # reassign stray limb slivers: body pixels cut off from the main body mass go to the nearest part
    rem = ((A > 0.05) & (claimed == 0) & (holes == 0)).astype(np.uint8)
    er = cv2.erode(rem, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(er, connectivity=8)
    if n > 1:
        areas = st[1:, cv2.CC_STAT_AREA]
        mainc = np.isin(lab, 1 + np.where(areas >= areas.max() * 0.04)[0]).astype(np.uint8)
        mainc = cv2.dilate(mainc, np.ones((13, 13), np.uint8)) & rem
        stray = rem & (1 - mainc)
        names = [pn for pn, ps in spec['parts'] if 'disk' not in ps]
        if stray.any() and names:
            dists = np.stack([cv2.distanceTransform((1 - masks[pn]).astype(np.uint8), cv2.DIST_L2, 5) for pn in names])
            best = np.argmin(dists, 0); bd = np.min(dists, 0)
            for i, pn in enumerate(names):
                add = stray & (best == i) & (bd < 0.06 * H)
                masks[pn] |= add.astype(np.uint8); claimed |= add.astype(np.uint8)
    claimed = np.zeros((H, W), np.uint8)
    layers = []
    for pn, ps in spec['parts']:
        m = masks[pn]
        if 'disk' in ps:
            cx, cy, r = ps['disk']
            pa = A * feather(m, 1.2)
            piv = (cx / W, cy / H)
            col = rgb
        else:
            piv = (ps['pivot'][0] / 100, ps['pivot'][1] / 100)
            px, py = piv[0] * (W - 1), piv[1] * (H - 1)
            soft = feather(m, 1.5)
            col = rgb.copy()
            if ps.get('behind'):
                ext = ps.get('ext', 100)
                rows = np.where(m.any(1))[0]
                top = rows.min()
                band = min(top + 6, H - 1)
                pa = A * soft
                for y in range(max(0, top - ext), top):
                    col[y] = col[band]
                    k = 1 - (top - y) / ext
                    pa[y] = np.maximum(pa[y], A[band] * m[band] * min(1, k * 1.6))
            else:
                over = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * OVL + 1, 2 * OVL + 1)))
                disk = (((xx - px) ** 2 + (yy - py) ** 2) <= (OVL * 2.2) ** 2)
                ov = over * disk
                if 'over' in ps:
                    ov = np.maximum(ov, polymask(ps['over'], W, H))
                pa = A * np.maximum(soft, feather(ov, 10) * (ov > 0))
        owned |= m
        rgba = np.dstack([np.clip(col, 0, 255), np.clip(pa, 0, 1) * 255]).astype(np.uint8)
        box = crop_save(rgba, f'{OUT}{name}_{pn}.png')
        meta['parts'][pn] = {'file': f'cutouts/rig/{name}_{pn}.png', 'pivot': [round(piv[0], 4), round(piv[1], 4)],
                             'box': [round(box[0] / W, 5), round(box[1] / H, 5), round(box[2] / W, 5), round(box[3] / H, 5)],
                             'behind': bool(ps.get('behind'))}
        layers.append(pn)

    # body: remove owned pixels; backfill inside the torso hull with inpainted colour
    core = ((A > 0.5) & (owned == 0) & (holes == 0)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(core, connectivity=8)
    big = np.zeros_like(core)
    if n > 1:
        big = (lab == (1 + np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    hull = np.zeros_like(core)
    cnts, _ = cv2.findContours(big, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if cnts:
        cv2.fillPoly(hull, [cv2.convexHull(np.vstack(cnts))], 1)
    near = cv2.dilate(big, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(H * 0.022) | 1,) * 2))
    back = hull & near & owned & (A > 0.5).astype(np.uint8)
    back &= (1 - holes)
    back = cv2.erode(back, np.ones((3, 3), np.uint8)) * 0 if NOBACK else back
    small = 0.35
    sw, sh = int(W * small), int(H * small)
    rs = cv2.resize(rgb.astype(np.uint8), (sw, sh), interpolation=cv2.INTER_AREA)
    ms = cv2.resize(owned * 255, (sw, sh), interpolation=cv2.INTER_NEAREST)
    ms = cv2.dilate(ms, np.ones((5, 5), np.uint8))
    inp = cv2.inpaint(rs, ms, 9, cv2.INPAINT_TELEA)
    inp = cv2.resize(inp, (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    inp = cv2.GaussianBlur(inp, (0, 0), 3)
    keep = (1 - feather(cv2.dilate(owned, np.ones((5, 5), np.uint8)), 1.0)) * (1 - holes)
    ba = A * np.maximum(keep, feather(back, 2) * back)
    bmask = feather(owned, 2)[..., None]
    bcol = rgb * (1 - bmask) + inp * bmask
    # darken the backfill a touch (it sits in the limb's shadow)
    bcol = np.where(back[..., None] > 0, bcol * 0.78, bcol)
    body = np.dstack([np.clip(bcol, 0, 255), np.clip(ba, 0, 1) * 255]).astype(np.uint8)
    cv2.imwrite(f'{OUT}{name}_body.png', body)
    meta['order'] = [p for p in layers if RIGS[name]['parts'][[q for q, _ in RIGS[name]['parts']].index(p)][1].get('behind')] + ['body'] + \
                    [p for p in layers if not RIGS[name]['parts'][[q for q, _ in RIGS[name]['parts']].index(p)][1].get('behind')][::-1]
    return meta


def stage():
    src = cv2.imread(ROOT + '/assets/props/prop_wooden_stage.png', cv2.IMREAD_UNCHANGED)
    H, W = src.shape[:2]
    bands = {'posts': (0, 0.535), 'top': (0.50, 0.665), 'legs': (0.645, 1.0)}
    meta = {'w': W, 'h': H, 'parts': {}}
    yy = np.arange(H)[:, None] / H
    for n, (a, b) in bands.items():
        m = ((yy >= a) & (yy < b)).astype(np.float32) * np.ones((1, W), np.float32)
        out = src.copy()
        out[..., 3] = (src[..., 3].astype(np.float32) * m).astype(np.uint8)
        box = crop_save(out, f'{OUT}stage_{n}.png')
        meta['parts'][n] = {'file': f'cutouts/rig/stage_{n}.png',
                            'box': [round(box[0] / W, 5), round(box[1] / H, 5), round(box[2] / W, 5), round(box[3] / H, 5)]}
    return meta


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    META = {}
    for n, s in RIGS.items():
        META[n] = slice_rig(n, s)
        print(n, META[n]['w'], META[n]['h'], 'order', META[n]['order'])
    META['stage'] = stage()
    json.dump(META, open(OUT + 'rig_meta.json', 'w'), indent=1)
    print('ok')

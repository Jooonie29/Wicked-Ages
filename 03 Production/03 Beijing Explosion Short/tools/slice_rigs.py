#!/usr/bin/env python
"""Rig & 7-piece destructible Armory slicer for Short #3 (Beijing Explosion, 1626).
Run with /Users/jhunlytapaya/rea-video/.venv/bin/python tools/slice_rigs.py
"""
import json, os, math
import numpy as np, cv2
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "cutouts")
PROP = os.path.join(ROOT, "assets", "props")
OUT_RIG = os.path.join(SRC, "rig")
OUT_ARM = os.path.join(SRC, "armory")
QA = os.path.join(ROOT, "qa")
os.makedirs(OUT_RIG, exist_ok=True)
os.makedirs(OUT_ARM, exist_ok=True)
OVL = 48


def tiny_final_trims():
    # 1. Trim tiny light grey strip on top-right beam tip of fg_ming_lantern
    p = os.path.join(SRC, "fg_ming_lantern.png")
    im = cv2.imread(p, cv2.IMREAD_UNCHANGED)
    H, W = im.shape[:2]
    hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2HSV)
    # Neutral light grey tip at top-right of beam (x 50..85%, y 0..10%)
    zone = np.zeros((H, W), bool)
    zone[:int(0.11*H), int(0.48*W):int(0.85*W)] = True
    grey_tip = zone & (hsv[..., 1] < 24) & (hsv[..., 2] > 95)
    im[..., 3] = np.where(grey_tip, 0, im[..., 3])
    cv2.imwrite(p, im)

    # 2. Trim tiny grey sliver at top-left of prop_imperial_cradle_cloth
    p = os.path.join(PROP, "prop_imperial_cradle_cloth.png")
    im = cv2.imread(p, cv2.IMREAD_UNCHANGED)
    H, W = im.shape[:2]
    hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2HSV)
    tri = np.zeros((H, W), np.uint8)
    pts = np.array([[0, 0], [int(0.50*W), 0], [int(0.45*W), int(0.12*H)], [int(0.06*W), int(0.42*H)], [0, int(0.42*H)]], np.int32)
    cv2.fillPoly(tri, [pts], 1)
    bad = (tri > 0) & (hsv[..., 1] < 55)
    bad = cv2.dilate(bad.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    im[..., 3] = np.where(bad, 0, im[..., 3])
    cv2.imwrite(p, im)

    # 3. Trim tiny dark horizontal shelf rectangle to the right/left of prop_imperial_jade_seal
    p = os.path.join(PROP, "prop_imperial_jade_seal.png")
    im = cv2.imread(p, cv2.IMREAD_UNCHANGED)
    H, W = im.shape[:2]
    hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2HSV)
    # Dark brown tabletop pixels sticking out at bottom-right (x > 88%, y > 68%) and far left (x < 10%, y > 72%)
    edge_shelf = np.zeros((H, W), bool)
    edge_shelf[int(0.68*H):, int(0.88*W):] = True
    edge_shelf[int(0.75*H):, :int(0.12*W)] = True
    edge_shelf[int(0.88*H):, :] = True
    bad = edge_shelf & (hsv[..., 2] < 48)
    im[..., 3] = np.where(bad, 0, im[..., 3])
    cv2.imwrite(p, im)


RIGS = {
    'scholar': dict(src='cut_scholar_witness', parts=[
        ('head', dict(poly=[(37, 0), (63, 0), (63, 13), (59, 18.5), (52, 21), (45, 20), (40, 15), (37, 11)], pivot=(50, 18.5))),
        ('arm_l', dict(poly=[(31, 18), (22, 21), (15, 30), (9, 41), (0, 48), (0, 62), (16, 61), (22, 48), (29, 39), (33, 33), (33.5, 24)], pivot=(26, 22))),
        ('arm_r', dict(poly=[(69, 18), (78, 21), (85, 30), (91, 41), (100, 48), (100, 62), (84, 61), (78, 48), (71, 39), (67, 33), (66.5, 24)], pivot=(74, 22))),
        ('foot_l', dict(poly=[(10, 86), (44, 86), (44, 100), (10, 100)], pivot=(28, 91), behind=True, ext=95)),
        ('foot_r', dict(poly=[(56, 86), (92, 86), (92, 100), (56, 100)], pivot=(73, 91), behind=True, ext=95)),
    ]),
    'emperor': dict(src='cut_emperor_tianqi', parts=[
        ('head', dict(poly=[(27, 0), (73, 0), (73, 12.5), (61, 13.5), (58, 19), (51, 21), (43, 19), (40, 13.5), (27, 12.5)], pivot=(50, 19))),
        ('arm_l', dict(poly=[(30, 19), (20, 23), (12, 34), (0, 39), (0, 52), (5, 70), (20, 68), (26, 52), (31, 38), (32, 25)], pivot=(26, 23))),
        ('arm_r', dict(poly=[(70, 19), (80, 23), (88, 34), (100, 39), (100, 52), (95, 70), (80, 68), (74, 52), (69, 38), (68, 25)], pivot=(74, 23))),
        ('foot_l', dict(poly=[(26, 90), (50, 90), (50, 100), (26, 100)], pivot=(39, 94), behind=True, ext=90)),
        ('foot_r', dict(poly=[(52, 90), (86, 90), (86, 100), (52, 100)], pivot=(66, 94), behind=True, ext=90)),
    ]),
    'armory_worker': dict(src='cut_armory_worker', parts=[
        ('head', dict(poly=[(37, 0), (65, 0), (65, 13), (59, 18.5), (52, 20.5), (44, 19), (39, 14), (37, 9)], pivot=(51, 18.5))),
        ('arm_l', dict(poly=[(30, 18.5), (20, 22), (14, 32), (8, 42), (0, 48), (0, 62), (13, 61), (19, 50), (24, 42), (29, 34), (31, 24)], pivot=(25, 23))),
        ('arm_r', dict(poly=[(70, 18.5), (80, 22), (86, 32), (92, 42), (100, 48), (100, 62), (87, 61), (81, 50), (76, 42), (71, 34), (69, 24)], pivot=(75, 23))),
        ('leg_l', dict(poly=[(0, 54), (49, 54), (47, 68), (43, 83), (39, 100), (0, 100)], pivot=(36, 56), behind=True, ext=110)),
        ('leg_r', dict(poly=[(51, 54), (100, 54), (100, 100), (62, 100), (58, 83), (54, 68)], pivot=(64, 56), behind=True, ext=110)),
    ]),
    'palace_guard': dict(src='cut_palace_guard', parts=[
        ('head', dict(poly=[(14, 0), (86, 0), (86, 13.5), (65, 14.5), (60, 19.5), (50, 21.5), (40, 19.5), (35, 14.5), (14, 13.5)], pivot=(50, 18.5))),
        ('arm_l', dict(poly=[(27, 20), (16, 23), (10, 34), (4, 45), (0, 50), (0, 65), (14, 64), (19, 52), (24, 42), (27, 32)], pivot=(22, 25))),
        ('arm_r', dict(poly=[(73, 20), (84, 23), (90, 34), (96, 45), (100, 50), (100, 65), (86, 64), (81, 52), (76, 42), (73, 32)], pivot=(78, 25))),
        ('leg_l', dict(poly=[(0, 74), (48, 74), (48, 100), (0, 100)], pivot=(28, 78), behind=True, ext=110)),
        ('leg_r', dict(poly=[(52, 74), (100, 74), (100, 100), (52, 100)], pivot=(72, 78), behind=True, ext=110)),
    ]),
}


def polymask(poly, W, H):
    m = np.zeros((H, W), np.uint8)
    pts = np.array([[x / 100.0 * (W - 1), y / 100.0 * (H - 1)] for x, y in poly], np.int32)
    cv2.fillPoly(m, [pts], 1)
    return m


def feather(m, s):
    return cv2.GaussianBlur(m.astype(np.float32), (0, 0), s) if s > 0 else m.astype(np.float32)


def crop_save(rgba, path):
    a = rgba[..., 3]
    ys, xs = np.where(a > 2)
    if len(ys) == 0:
        raise SystemExit('empty part ' + path)
    y0, y1 = max(0, ys.min() - 2), min(a.shape[0], ys.max() + 3)
    x0, x1 = max(0, xs.min() - 2), min(a.shape[1], xs.max() + 3)
    cv2.imwrite(path, rgba[y0:y1, x0:x1])
    return [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]


def slice_rig(name, spec):
    src = cv2.imread(os.path.join(SRC, spec['src'] + '.png'), cv2.IMREAD_UNCHANGED)
    H, W = src.shape[:2]
    rgb = src[..., :3].astype(np.float32)
    A = src[..., 3].astype(np.float32) / 255.0
    owned = np.zeros((H, W), np.uint8)
    meta = {'w': W, 'h': H, 'body': f'cutouts/rig/{name}_body.png', 'parts': {}}
    yy, xx = np.mgrid[0:H, 0:W]
    claimed = np.zeros((H, W), np.uint8)
    masks = {}
    for pn, ps in spec['parts']:
        m = polymask(ps['poly'], W, H) & (1 - claimed)
        claimed |= m
        masks[pn] = m

    # Reassign stray slivers severed from torso to nearest part
    rem = ((A > 0.05) & (claimed == 0)).astype(np.uint8)
    er = cv2.erode(rem, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(er, connectivity=8)
    if n > 1:
        areas = st[1:, cv2.CC_STAT_AREA]
        mainc = np.isin(lab, 1 + np.where(areas >= areas.max() * 0.04)[0]).astype(np.uint8)
        mainc = cv2.dilate(mainc, np.ones((13, 13), np.uint8)) & rem
        stray = rem & (1 - mainc)
        names = [pn for pn, _ in spec['parts']]
        if stray.any() and names:
            dists = np.stack([cv2.distanceTransform((1 - masks[pn]).astype(np.uint8), cv2.DIST_L2, 5) for pn in names])
            best = np.argmin(dists, 0); bd = np.min(dists, 0)
            for i, pn in enumerate(names):
                add = stray & (best == i) & (bd < 0.06 * H)
                masks[pn] |= add.astype(np.uint8); claimed |= add.astype(np.uint8)

    layers = []
    for pn, ps in spec['parts']:
        m = masks[pn]
        piv = (ps['pivot'][0] / 100.0, ps['pivot'][1] / 100.0)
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
                k = 1.0 - (top - y) / float(ext)
                pa[y] = np.maximum(pa[y], A[band] * m[band] * min(1.0, k * 1.6))
        else:
            over = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * OVL + 1, 2 * OVL + 1)))
            disk = (((xx - px) ** 2 + (yy - py) ** 2) <= (OVL * 2.2) ** 2)
            ov = over * disk
            pa = A * np.maximum(soft, feather(ov, 10) * (ov > 0))
        owned |= m
        rgba = np.dstack([np.clip(col, 0, 255), np.clip(pa, 0, 1) * 255]).astype(np.uint8)
        box = crop_save(rgba, os.path.join(OUT_RIG, f'{name}_{pn}.png'))
        meta['parts'][pn] = {
            'file': f'cutouts/rig/{name}_{pn}.png',
            'pivot': [round(piv[0], 4), round(piv[1], 4)],
            'box': [round(box[0] / W, 5), round(box[1] / H, 5), round(box[2] / W, 5), round(box[3] / H, 5)],
            'behind': bool(ps.get('behind'))
        }
        layers.append(pn)

    # Body: remove owned pixels with clean TELEA inpaint margin
    small = 0.35
    sw, sh = int(W * small), int(H * small)
    rs = cv2.resize(rgb.astype(np.uint8), (sw, sh), interpolation=cv2.INTER_AREA)
    ms = cv2.dilate(cv2.resize(owned * 255, (sw, sh), interpolation=cv2.INTER_NEAREST), np.ones((5, 5), np.uint8))
    inp = cv2.GaussianBlur(cv2.resize(cv2.inpaint(rs, ms, 9, cv2.INPAINT_TELEA), (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32), (0, 0), 3)
    keep = 1.0 - feather(cv2.dilate(owned, np.ones((5, 5), np.uint8)), 1.0)
    ba = A * keep
    bmask = feather(owned, 2)[..., None]
    bcol = rgb * (1 - bmask) + inp * bmask
    body = np.dstack([np.clip(bcol, 0, 255), np.clip(ba, 0, 1) * 255]).astype(np.uint8)
    cv2.imwrite(os.path.join(OUT_RIG, f'{name}_body.png'), body)

    behind_parts = [pn for pn, ps in spec['parts'] if ps.get('behind')]
    front_parts = [pn for pn, ps in spec['parts'] if not ps.get('behind')]
    # Ensure head draws last (on top)
    front_no_head = [p for p in front_parts if p != 'head']
    meta['order'] = behind_parts + ['body'] + front_no_head + (['head'] if 'head' in front_parts else [])
    return meta


def slice_armory():
    """Slice cut_wanggongchang_armory.png into 7 mutually exclusive architectural pieces (strict pixel partition)."""
    src = cv2.imread(os.path.join(SRC, "cut_wanggongchang_armory.png"), cv2.IMREAD_UNCHANGED)
    H, W = src.shape[:2]
    A = src[..., 3]
    # 7 architectural pieces along natural jagged Ming masonry & roof seams (strict pixel partition)
    PIECES = [
        # 1. Watchtower upper battlements & cracked stone crown
        ("tower_top", [(14, 0), (50, 0), (50, 21), (43, 25), (37, 21), (31, 26), (25, 20), (19, 24), (14, 21)], (-0.55, -1.18, -38)),
        # 2. Watchtower lower shaft with jagged fracture
        ("tower_mid", [(14, 19), (42, 19), (38, 30), (33, 35), (30, 44), (24, 49), (14, 52)], (-0.78, -0.68, -24)),
        # 3. Upturned gateway roof left half (jagged tile fracture down center)
        ("roof_l", [(24, 22), (55, 22), (52, 29), (56, 35), (50, 41), (54, 47), (49, 52), (24, 51)], (-0.32, -1.35, -32)),
        # 4. Upturned gateway roof right half
        ("roof_r", [(50, 22), (86, 22), (86, 54), (70, 52), (58, 54), (48, 51)], (0.48, -1.25, 36)),
        # 5. Left courtyard wing & fractured wall
        ("wing_l", [(0, 44), (40, 44), (37, 54), (43, 63), (36, 74), (41, 86), (37, 100), (0, 100)], (-1.15, -0.35, -22)),
        # 6. Right courtyard wing & fractured wall
        ("wing_r", [(74, 52), (100, 52), (100, 100), (71, 100), (76, 86), (72, 74), (77, 63)], (1.15, -0.38, 26)),
        # 7. Central arched gatehouse masonry (gets all remaining central pixels)
        ("gate_arch", [(0, 0), (100, 0), (100, 100), (0, 100)], (0.05, -0.55, 11)),
    ]
    claimed = np.zeros((H, W), np.uint8)
    meta = {'w': W, 'h': H, 'parts': {}, 'order': []}
    for pn, poly, (vx, vy, vr) in PIECES:
        m = polymask(poly, W, H) & (1 - claimed)
        claimed |= m
        part = src.copy()
        part[..., 3] = np.where(m > 0, A, 0)
        box = crop_save(part, os.path.join(OUT_ARM, f"armory_{pn}.png"))
        cx = (box[0] + box[2] * 0.5) / W
        cy = (box[1] + box[3] * 0.5) / H
        meta['parts'][pn] = {
            'file': f'cutouts/armory/armory_{pn}.png',
            'box': [round(box[0]/W, 5), round(box[1]/H, 5), round(box[2]/W, 5), round(box[3]/H, 5)],
            'pivot': [round(cx, 4), round(cy, 4)],
            'vel': [vx, vy, vr],
        }
        meta['order'].append(pn)
    with open(os.path.join(OUT_ARM, "armory_meta.json"), "w") as f:
        json.dump(meta, f, indent=1)
    return meta


def render_qa(rig_meta, arm_meta):
    """Render articulated pose test for all 4 rigs + intact vs exploded 7-piece armory on #120e0b."""
    W_S, H_S = 1480, 1180
    sheet = Image.new("RGBA", (W_S, H_S), (18, 14, 11, 255))
    dr = ImageDraw.Draw(sheet)

    # Top row: 4 rigs posed with rotated arms/head (verify zero joint seams!)
    poses = {
        'scholar': {'head': -5, 'arm_l': 14, 'arm_r': -12, 'foot_l': 4, 'foot_r': -3},
        'emperor': {'head': 6, 'arm_l': 15, 'arm_r': -15, 'foot_l': -3, 'foot_r': 3},
        'armory_worker': {'head': -6, 'arm_l': 16, 'arm_r': -14, 'leg_l': 5, 'leg_r': -5},
        'palace_guard': {'head': 5, 'arm_l': 12, 'arm_r': -12, 'leg_l': -4, 'leg_r': 4},
    }
    for i, name in enumerate(['scholar', 'emperor', 'armory_worker', 'palace_guard']):
        m = rig_meta[name]
        cw, ch = 340, 560
        x0, y0 = 24 + i * 364, 20
        cell = Image.new("RGBA", (cw, ch), (18, 14, 11, 255))
        sc = (ch - 40) / m['h']
        fw, fh = int(m['w'] * sc), int(m['h'] * sc)
        ox, oy = (cw - fw) // 2, (ch - fh) // 2
        for ln in m['order']:
            if ln == 'body':
                im = Image.open(os.path.join(ROOT, "assets", m['body'])).convert("RGBA").resize((fw, fh), Image.Resampling.LANCZOS)
                cell.alpha_composite(im, (ox, oy))
            else:
                pm = m['parts'][ln]
                im = Image.open(os.path.join(ROOT, "assets", pm['file'])).convert("RGBA")
                bx, by, bw, bh = pm['box']
                rw, rh = max(1, int(bw * fw)), max(1, int(bh * fh))
                im = im.resize((rw, rh), Image.Resampling.LANCZOS)
                # Place in full-cell canvas and rotate around pivot
                lay = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
                lay.paste(im, (ox + int(bx * fw), oy + int(by * fh)))
                px, py = ox + pm['pivot'][0] * fw, oy + pm['pivot'][1] * fh
                ang = poses[name].get(ln, 0)
                if ang:
                    lay = lay.rotate(-ang, resample=Image.Resampling.BICUBIC, center=(px, py))
                cell.alpha_composite(lay)
        sheet.alpha_composite(cell, (x0, y0))
        dr.rectangle([x0, y0, x0+cw, y0+ch], outline=(60, 48, 36))
        dr.text((x0+6, y0+ch+6), f"RIG POSED: {name}", fill=(236, 228, 212))

    # Bottom row: Armory intact (t=0) vs Armory exploding (t=0.45)
    for idx, t in enumerate([0.0, 0.45]):
        cw, ch = 700, 520
        x0, y0 = 24 + idx * 728, 620
        cell = Image.new("RGBA", (cw, ch), (18, 14, 11, 255))
        sc = 0.34
        fw, fh = int(arm_meta['w'] * sc), int(arm_meta['h'] * sc)
        ox, oy = (cw - fw) // 2, (ch - fh) // 2 + 40
        for pn in arm_meta['order']:
            pm = arm_meta['parts'][pn]
            im = Image.open(os.path.join(ROOT, "assets", pm['file'])).convert("RGBA")
            bx, by, bw, bh = pm['box']
            rw, rh = max(1, int(bw * fw)), max(1, int(bh * fh))
            im = im.resize((rw, rh), Image.Resampling.LANCZOS)
            vx, vy, vr = pm['vel']
            dx = vx * t * 240
            dy = vy * t * 200 + 0.5 * 280 * t * t
            ang = vr * t
            lay = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
            lay.paste(im, (int(ox + bx * fw + dx), int(oy + by * fh + dy)))
            px, py = ox + pm['pivot'][0] * fw + dx, oy + pm['pivot'][1] * fh + dy
            if abs(ang) > 0.1:
                lay = lay.rotate(-ang, resample=Image.Resampling.BICUBIC, center=(px, py))
            cell.alpha_composite(lay)
        sheet.alpha_composite(cell, (x0, y0))
        dr.rectangle([x0, y0, x0+cw, y0+ch], outline=(60, 48, 36))
        dr.text((x0+6, y0+ch+6), f"ARMORY 7-SLICE: {'INTACT (t=0)' if t==0 else 'BLASTING APART (t=0.45)'}", fill=(236, 228, 212))

    sheet.convert("RGB").save(os.path.join(QA, "rigs_and_armory_qa.jpg"), quality=90)
    print("Saved qa/rigs_and_armory_qa.jpg")


if __name__ == "__main__":
    tiny_final_trims()
    META = {}
    for n, s in RIGS.items():
        META[n] = slice_rig(n, s)
        print(f"Sliced rig {n}: parts={list(META[n]['parts'].keys())}")
    ARM = slice_armory()
    print(f"Sliced armory: parts={ARM['order']}")
    META['armory'] = ARM
    with open(os.path.join(OUT_RIG, "rig_meta.json"), "w") as f:
        json.dump(META, f, indent=1)
    with open(os.path.join(ROOT, "scenes", "lib", "rig_meta.js"), "w") as f:
        f.write("window.RIG_META = " + json.dumps(META, separators=(',', ':')) + ";\n")
    render_qa(META, ARM)

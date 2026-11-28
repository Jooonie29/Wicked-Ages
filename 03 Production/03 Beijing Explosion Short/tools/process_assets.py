#!/usr/bin/env python
"""Clean & key all 26 non-plate Flow 2K stills for Short #3 (Beijing Explosion, 1626).
Run with /Users/jhunlytapaya/rea-video/.venv/bin/python tools/process_assets.py
"""
import os, sys, json
import numpy as np, cv2
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "assets", "flow_raw")
CLEAN = os.path.join(ROOT, "assets", "_cleaned")
CUT = os.path.join(ROOT, "assets", "cutouts")
PROP = os.path.join(ROOT, "assets", "props")
SURF = os.path.join(ROOT, "assets", "surfaces")
QA = os.path.join(ROOT, "qa")
os.makedirs(CLEAN, exist_ok=True)
sys.path.insert(0, os.path.join(ROOT, "tools"))
from key import key as key_grey


def poly_pts(poly, W, H):
    return np.array([[int(x / 100.0 * (W - 1)), int(y / 100.0 * (H - 1))] for x, y in poly], np.int32)


def paint_bg_poly(bgr, poly, bg_col=None):
    H, W = bgr.shape[:2]
    if bg_col is None:
        b = 8
        border = np.concatenate([bgr[:b].reshape(-1, 3), bgr[-b:].reshape(-1, 3),
                                 bgr[:, :b].reshape(-1, 3), bgr[:, -b:].reshape(-1, 3)])
        bg_col = np.median(border, axis=0).astype(np.uint8).tolist()
    cv2.fillPoly(bgr, [poly_pts(poly, W, H)], bg_col)
    return bgr


def grabcut_extract(bgr, fg_polys, bg_polys, out_path, maxw=1400, pad=14, iters=6, feather_s=1.0):
    H, W = bgr.shape[:2]
    # Work at half res for fast accurate GrabCut, then refine edge at full res
    sc = 0.5
    sw, sh = int(W * sc), int(H * sc)
    small = cv2.resize(bgr, (sw, sh), interpolation=cv2.INTER_AREA)
    mask = np.full((sh, sw), cv2.GC_PR_BGD, np.uint8)
    for p in fg_polys:
        cv2.fillPoly(mask, [poly_pts(p, sw, sh)], cv2.GC_PR_FGD)
    # Inner sure-fg seed (eroded)
    fg_seed = (mask == cv2.GC_PR_FGD).astype(np.uint8)
    sure_fg = cv2.erode(fg_seed, np.ones((21, 21), np.uint8))
    mask[sure_fg > 0] = cv2.GC_FGD
    for p in bg_polys:
        cv2.fillPoly(mask, [poly_pts(p, sw, sh)], cv2.GC_BGD)
    # Border 8px always sure bg
    mask[:8, :] = cv2.GC_BGD; mask[-8:, :] = cv2.GC_BGD
    mask[:, :8] = cv2.GC_BGD; mask[:, -8:] = cv2.GC_BGD

    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(small, mask, None, bgd, fgd, iters, cv2.GC_INIT_WITH_MASK)
    fg_small = ((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.float32)
    # Keep large components
    n, lab, st, _ = cv2.connectedComponentsWithStats((fg_small > 0.5).astype(np.uint8), connectivity=8)
    keep = np.zeros(n, bool)
    keep[1:] = st[1:, cv2.CC_STAT_AREA] > sw * sh * 0.002
    fg_small = keep[lab].astype(np.float32)
    a = cv2.resize(fg_small, (W, H), interpolation=cv2.INTER_LINEAR)
    a = cv2.GaussianBlur(a, (0, 0), feather_s)
    a = np.clip((a - 0.15) / 0.7, 0, 1)

    ys, xs = np.where(a > 0.02)
    y0, y1 = max(0, ys.min() - pad), min(H, ys.max() + pad + 1)
    x0, x1 = max(0, xs.min() - pad), min(W, xs.max() + pad + 1)
    out = np.dstack([bgr, (a * 255).astype(np.uint8)])[y0:y1, x0:x1]
    h, w = out.shape[:2]
    if w > maxw:
        out = cv2.resize(out, (maxw, round(h * maxw / w)), interpolation=cv2.INTER_AREA)
    cv2.imwrite(out_path, out)
    print(f"[grabcut] {out_path}: {out.shape[1]}x{out.shape[0]}")


def process_map():
    """Crop aged parchment Beijing map sheet inside ornate frame & cleanly inpaint margin torch/candle."""
    bgr = cv2.imread(os.path.join(RAW, "surf_map_beijing.jpg"), cv2.IMREAD_COLOR)
    H, W = bgr.shape[:2]
    # Parchment sheet bounds from grid_cleanup.jpg: x 17.5..83.8%, y 24.4..75.6%
    x0, x1 = int(0.172 * W), int(0.842 * W)
    y0, y1 = int(0.242 * H), int(0.758 * H)
    crop = bgr[y0:y1, x0:x1].copy()
    ch, cw = crop.shape[:2]

    # Mask left-margin torch flame & stick (x 0..10%, y 24..64%) and bottom-right candle (x 87..97%, y 64..100%)
    inpaint_mask = np.zeros((ch, cw), np.uint8)
    # Left torch flame & stick overlapping parchment edge only
    cv2.fillPoly(inpaint_mask, [poly_pts([(0, 22), (8.5, 22), (10.5, 35), (8.5, 48), (4.5, 58), (0, 62)], cw, ch)], 255)
    # Right bottom candle & flame overlapping lower-right parchment margin
    cv2.fillPoly(inpaint_mask, [poly_pts([(87.5, 62), (96.5, 62), (96.5, 100), (87.5, 100)], cw, ch)], 255)
    cleaned = cv2.inpaint(crop, inpaint_mask, 15, cv2.INPAINT_TELEA)

    # Also build soft rounded-parchment alpha keying away the dark frame border outside the paper edges
    hsv = cv2.cvtColor(cleaned, cv2.COLOR_BGR2HSV)
    # Paper is warm parchment (higher value than dark black frame gap)
    v = hsv[..., 2]
    is_paper = (v > 55).astype(np.uint8)
    # Keep largest connected component (the paper sheet)
    n, lab, st, _ = cv2.connectedComponentsWithStats(is_paper, connectivity=8)
    big = (lab == (1 + np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    # Fill interior holes (dark ink map lines)
    cnts, _ = cv2.findContours(big, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    sheet = np.zeros_like(big)
    cv2.drawContours(sheet, cnts, -1, 1, -1)
    # Trim 2px dark frame fringe
    sheet = cv2.erode(sheet, np.ones((5, 5), np.uint8))
    alpha = cv2.GaussianBlur(sheet.astype(np.float32), (5, 5), 1.0)
    ys, xs = np.where(alpha > 0.05)
    py0, py1 = max(0, ys.min() - 4), min(ch, ys.max() + 5)
    px0, px1 = max(0, xs.min() - 4), min(cw, xs.max() + 5)
    out = np.dstack([cleaned, (alpha * 255).astype(np.uint8)])[py0:py1, px0:px1]
    out_path = os.path.join(SURF, "surf_map_beijing.png")
    cv2.imwrite(out_path, out)
    print(f"[map] {out_path}: {out.shape[1]}x{out.shape[0]}")


def process_lantern():
    """Extract Ming wooden bracket, brass chain, hexagonal lantern & tassel from dark backdrop box."""
    bgr = cv2.imread(os.path.join(RAW, "fg_ming_lantern.jpg"), cv2.IMREAD_COLOR)
    # Exclude the stray right-side candle/torch (x > 74%) and black backdrop voids inside bracket/below lantern
    fg_polys = [
        # Bracket top arm + vertical post + diagonal strut
        [(6, 3), (58, 3), (58, 12), (35, 13), (20, 44), (6, 44)],
        # Chain
        [(44, 4), (53, 4), (53, 33), (44, 33)],
        # Hexagonal lantern body + eaves + finial
        [(20, 30), (74, 30), (76, 43), (68, 66), (26, 66), (20, 43)],
        # Tassel
        [(44, 64), (55, 64), (56, 80), (43, 80)],
    ]
    bg_polys = [
        # Right torch & right dark void
        [(75, 0), (100, 0), (100, 100), (75, 100)],
        # Upper right empty grey
        [(59, 0), (100, 0), (100, 30), (59, 30)],
        # Dark void between bracket diagonal and chain
        [(34, 14), (44, 14), (44, 31), (26, 31)],
        # Dark void right of chain above lantern
        [(54, 13), (75, 13), (75, 29), (54, 29)],
        # Dark void bottom-left below lantern
        [(0, 67), (43, 67), (43, 100), (0, 100)],
        # Dark void bottom-right below lantern
        [(56, 67), (100, 67), (100, 100), (56, 100)],
        # Dark void left of lantern below bracket
        [(0, 44), (21, 44), (21, 100), (0, 100)],
        # Bottom strip
        [(0, 81), (100, 81), (100, 100), (0, 100)],
    ]
    grabcut_extract(bgr, fg_polys, bg_polys, os.path.join(CUT, "fg_ming_lantern.png"), maxw=1000, iters=8)


def process_cradle_cloth():
    """Extract ONLY the folded gold brocade silk swaddling blanket (drop table drape + candle)."""
    bgr = cv2.imread(os.path.join(RAW, "prop_imperial_cradle_cloth.jpg"), cv2.IMREAD_COLOR)
    fg_polys = [[(48, 41), (95, 48), (96, 56), (48, 72.5), (2, 57), (2, 51)]]
    bg_polys = [
        [(0, 0), (100, 0), (100, 40), (0, 40)],
        [(0, 40), (40, 40), (30, 48), (0, 50)],  # covers stray candle at x 23, y 39..48
        [(0, 61), (48, 74), (100, 58), (100, 100), (0, 100)],  # grey table drape below
    ]
    grabcut_extract(bgr, fg_polys, bg_polys, os.path.join(PROP, "prop_imperial_cradle_cloth.png"), maxw=1200, iters=8)


def process_jade_seal():
    """Extract ONLY the green jade dragon seal + porcelain cinnabar paste dish & lid."""
    bgr = cv2.imread(os.path.join(RAW, "prop_imperial_jade_seal.jpg"), cv2.IMREAD_COLOR)
    fg_polys = [
        # Jade dragon seal block & coiled dragon knob
        [(48, 42), (83, 42), (93, 52), (93, 66), (69, 70), (41, 63), (41, 52)],
        # Blue-and-white porcelain cinnabar box & tilted lid
        [(3, 55), (34, 54), (49, 60), (48, 69), (16, 70), (3, 64)],
    ]
    bg_polys = [
        [(0, 0), (100, 0), (100, 41), (0, 41)],  # dark backdrop + torch + candle flame
        [(33, 35), (46, 35), (46, 54), (33, 54)],  # candle stem between dish & seal
        [(0, 40), (34, 40), (34, 54), (0, 54)],  # left dark backdrop
        [(0, 70), (100, 70), (100, 100), (0, 100)],  # tabletop slab below
    ]
    grabcut_extract(bgr, fg_polys, bg_polys, os.path.join(PROP, "prop_imperial_jade_seal.png"), maxw=1200, iters=8)


def preclean_and_key():
    # 1. Cutouts & props that need small stray flame/torch painted to neutral bg before key_grey
    # cut_stone_lion: stray torch top-left
    im = cv2.imread(os.path.join(RAW, "cut_stone_lion.jpg"))
    paint_bg_poly(im, [(0, 0), (22, 0), (22, 46), (0, 46)])
    p = os.path.join(CLEAN, "cut_stone_lion.jpg"); cv2.imwrite(p, im)
    key_grey(p, os.path.join(CUT, "cut_stone_lion.png"), t0=14, t1=32, holes=400, maxw=1200)

    # prop_gunpowder_kegs: stray candle on left keg + torch top-right
    im = cv2.imread(os.path.join(RAW, "prop_gunpowder_kegs.jpg"))
    paint_bg_poly(im, [(18, 30), (28, 30), (28, 41.5), (18, 41.5)])
    paint_bg_poly(im, [(74, 18), (88, 18), (88, 38), (74, 38)])
    p = os.path.join(CLEAN, "prop_gunpowder_kegs.jpg"); cv2.imwrite(p, im)
    key_grey(p, os.path.join(PROP, "prop_gunpowder_kegs.png"), t0=14, t1=32, holes=0, maxw=1200)

    # prop_sulfur_saltpeter: stray torch left + candle top-center
    im = cv2.imread(os.path.join(RAW, "prop_sulfur_saltpeter.jpg"))
    paint_bg_poly(im, [(0, 18), (32, 18), (32, 42), (0, 42)])
    paint_bg_poly(im, [(33, 22), (47, 22), (47, 42.5), (33, 42.5)])
    p = os.path.join(CLEAN, "prop_sulfur_saltpeter.jpg"); cv2.imwrite(p, im)
    key_grey(p, os.path.join(PROP, "prop_sulfur_saltpeter.png"), t0=14, t1=32, holes=0, maxw=1200)

    # cut_wanggongchang_armory: trim tiny flame on far right edge
    im = cv2.imread(os.path.join(RAW, "cut_wanggongchang_armory.jpg"))
    paint_bg_poly(im, [(92, 45), (100, 45), (100, 56), (92, 56)])
    p = os.path.join(CLEAN, "cut_wanggongchang_armory.jpg"); cv2.imwrite(p, im)
    key_grey(p, os.path.join(CUT, "cut_wanggongchang_armory.png"), t0=14, t1=32, holes=300, maxw=1500)

    # prop_floating_robes: gently tone down tiny orange flame-dot on cuff (x 64..70%, y 20..26%) & slice into 3 garments!
    im = cv2.imread(os.path.join(RAW, "prop_floating_robes.jpg"))
    H, W = im.shape[:2]
    # Tone down bright warm flame spot on right sleeve cuff (keep sleeve silhouette intact)
    roi = im[int(0.20*H):int(0.26*H), int(0.64*W):int(0.71*W)]
    hsv_r = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)
    bright_orange = (hsv_r[..., 2] > 165) & (hsv_r[..., 1] > 90)
    if bright_orange.any():
        mask_o = cv2.dilate(bright_orange.astype(np.uint8) * 255, np.ones((7, 7), np.uint8))
        im[int(0.20*H):int(0.26*H), int(0.64*W):int(0.71*W)] = cv2.inpaint(roi, mask_o, 9, cv2.INPAINT_TELEA)
    p = os.path.join(CLEAN, "prop_floating_robes.jpg"); cv2.imwrite(p, im)
    key_grey(p, os.path.join(PROP, "prop_floating_robes.png"), t0=14, t1=34, holes=200, maxw=1400)

    # Slice the 3 garments cleanly from prop_floating_robes.png into individual transparent PNGs
    full_robes = cv2.imread(os.path.join(PROP, "prop_floating_robes.png"), cv2.IMREAD_UNCHANGED)
    a_bin = (full_robes[..., 3] > 20).astype(np.uint8)
    n, lab, st, cent = cv2.connectedComponentsWithStats(a_bin, connectivity=8)
    # Filter substantial components (>1000 px) and sort by centroid Y (top = indigo robe, mid = pale tunic, bottom = cap)
    comps = [(cent[i][1], i, st[i]) for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 2000]
    comps.sort(key=lambda x: x[0])
    garment_names = ["prop_robe_indigo.png", "prop_robe_tunic.png", "prop_robe_cap.png"]
    for idx, (_, cid, box) in enumerate(comps[:3]):
        x, y, w, h, _ = box
        pad = 8
        y0, y1 = max(0, y - pad), min(full_robes.shape[0], y + h + pad)
        x0, x1 = max(0, x - pad), min(full_robes.shape[1], x + w + pad)
        sub = full_robes[y0:y1, x0:x1].copy()
        m = (lab[y0:y1, x0:x1] == cid)
        sub[..., 3] = np.where(m, sub[..., 3], 0)
        cv2.imwrite(os.path.join(PROP, garment_names[idx]), sub)
        print(f"[robe slice] {garment_names[idx]}: {sub.shape[1]}x{sub.shape[0]}")

    # 2. Direct clean #808080 grey keying for the remaining 17 cutouts/props
    DIRECT = [
        # (name, dest_dir, t0, t1, holes, maxw)
        ("cut_scholar_witness", CUT, 14, 34, 400, 1400),
        ("cut_emperor_tianqi", CUT, 14, 34, 400, 1400),
        ("cut_armory_worker", CUT, 14, 34, 400, 1400),
        ("cut_palace_guard", CUT, 14, 34, 400, 1400),
        ("cut_crowd_ming_far", CUT, 14, 32, 200, 1400),
        ("cut_mushroom_cloud", CUT, 12, 36, 0, 1400),
        ("cut_city_gate_wall", CUT, 14, 32, 300, 1500),
        ("prop_charred_crater_earth", PROP, 14, 32, 0, 1300),
        ("prop_ming_shilu_scroll", PROP, 14, 32, 0, 1300),
        ("prop_tianbian_gazette", PROP, 14, 32, 0, 1300),
        ("prop_meteor_stone", PROP, 14, 32, 0, 1100),
        ("fg_ming_roof_eave", CUT, 14, 32, 200, 1300),
        ("fg_ming_pillar", CUT, 14, 32, 0, 1000),
        ("fg_ming_oil_lamp", CUT, 14, 32, 0, 1000),
        ("fg_ming_brush_inkstone", CUT, 14, 32, 0, 1100),
        ("fg_pine_branch", CUT, 14, 34, 80, 1300),
        ("fg_ming_bystanders", CUT, 14, 32, 200, 1400),
    ]
    for name, ddir, t0, t1, holes, maxw in DIRECT:
        key_grey(os.path.join(RAW, f"{name}.jpg"), os.path.join(ddir, f"{name}.png"),
                 t0=t0, t1=t1, holes=holes, maxw=maxw)


def build_qa_sheets():
    items = [
        ("surf_map_beijing", os.path.join(SURF, "surf_map_beijing.png")),
        ("cut_scholar_witness", os.path.join(CUT, "cut_scholar_witness.png")),
        ("cut_emperor_tianqi", os.path.join(CUT, "cut_emperor_tianqi.png")),
        ("cut_armory_worker", os.path.join(CUT, "cut_armory_worker.png")),
        ("cut_palace_guard", os.path.join(CUT, "cut_palace_guard.png")),
        ("cut_crowd_ming_far", os.path.join(CUT, "cut_crowd_ming_far.png")),
        ("cut_wanggongchang_armory", os.path.join(CUT, "cut_wanggongchang_armory.png")),
        ("cut_mushroom_cloud", os.path.join(CUT, "cut_mushroom_cloud.png")),
        ("cut_stone_lion", os.path.join(CUT, "cut_stone_lion.png")),
        ("cut_city_gate_wall", os.path.join(CUT, "cut_city_gate_wall.png")),
        ("fg_ming_lantern", os.path.join(CUT, "fg_ming_lantern.png")),
        ("fg_ming_roof_eave", os.path.join(CUT, "fg_ming_roof_eave.png")),
        ("fg_ming_pillar", os.path.join(CUT, "fg_ming_pillar.png")),
        ("fg_ming_oil_lamp", os.path.join(CUT, "fg_ming_oil_lamp.png")),
        ("fg_ming_brush_inkstone", os.path.join(CUT, "fg_ming_brush_inkstone.png")),
        ("fg_pine_branch", os.path.join(CUT, "fg_pine_branch.png")),
        ("fg_ming_bystanders", os.path.join(CUT, "fg_ming_bystanders.png")),
        ("prop_gunpowder_kegs", os.path.join(PROP, "prop_gunpowder_kegs.png")),
        ("prop_sulfur_saltpeter", os.path.join(PROP, "prop_sulfur_saltpeter.png")),
        ("prop_charred_crater_earth", os.path.join(PROP, "prop_charred_crater_earth.png")),
        ("prop_robe_indigo", os.path.join(PROP, "prop_robe_indigo.png")),
        ("prop_robe_tunic", os.path.join(PROP, "prop_robe_tunic.png")),
        ("prop_robe_cap", os.path.join(PROP, "prop_robe_cap.png")),
        ("prop_imperial_cradle_cloth", os.path.join(PROP, "prop_imperial_cradle_cloth.png")),
        ("prop_ming_shilu_scroll", os.path.join(PROP, "prop_ming_shilu_scroll.png")),
        ("prop_tianbian_gazette", os.path.join(PROP, "prop_tianbian_gazette.png")),
        ("prop_imperial_jade_seal", os.path.join(PROP, "prop_imperial_jade_seal.png")),
        ("prop_meteor_stone", os.path.join(PROP, "prop_meteor_stone.png")),
    ]
    for sidx, chunk in enumerate([items[:16], items[16:]], 1):
        cols, rows = 4, 4
        cw, ch = 360, 420
        pad = 14
        bg_col = (18, 14, 11)  # #120e0b dark QA background
        sheet = Image.new("RGB", (cols*(cw+pad)+pad, rows*(ch+pad+28)+pad), bg_col)
        draw = ImageDraw.Draw(sheet)
        for i, (label, path) in enumerate(chunk):
            r, c = divmod(i, cols)
            x0 = pad + c*(cw+pad)
            y0 = pad + r*(ch+pad+28)
            draw.rectangle([x0, y0, x0+cw, y0+ch], outline=(48, 38, 30), width=1)
            im = Image.open(path).convert("RGBA")
            im.thumbnail((cw - 12, ch - 12), Image.Resampling.LANCZOS)
            ox = x0 + (cw - im.width)//2
            oy = y0 + (ch - im.height)//2
            sheet.paste(im, (ox, oy), im)
            draw.text((x0+4, y0+ch+5), f"{label}", fill=(236, 228, 212))
        out = os.path.join(QA, f"keyed_qa_{sidx}.jpg")
        sheet.save(out, quality=90)
        print("Saved", out)


if __name__ == "__main__":
    process_map()
    process_lantern()
    process_cradle_cloth()
    process_jade_seal()
    preclean_and_key()
    build_qa_sheets()

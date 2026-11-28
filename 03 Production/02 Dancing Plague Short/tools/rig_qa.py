#!/usr/bin/env python
"""Pose every rig at rest and at two extreme poses on a dark umber ground; writes qa/rig_sheet.jpg."""
import json, os, sys, math
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = json.load(open(R + '/assets/cutouts/rig/rig_meta.json'))
A = R + '/assets/'
def pose_img(name, P, H=760):
    m = M[name]; W0, H0 = m['w'], m['h']; s = H / H0
    cw = int(W0 * s * 1.5); ch = int(H * 1.08)
    can = Image.new('RGBA', (cw, ch), (24, 18, 13, 255))
    ox, oy = (cw - W0 * s) / 2, ch - H - 10
    for ln in m['order']:
        if ln == 'body':
            im = Image.open(A + m['body']).convert('RGBA').resize((int(W0 * s), int(H0 * s)))
            can.alpha_composite(im, (int(ox), int(oy))); continue
        pm = m['parts'][ln]; v = P.get(ln, {})
        im = Image.open(A + pm['file']).convert('RGBA')
        bx, by, bw, bh = pm['box']
        im = im.resize((max(1, int(bw * W0 * s)), max(1, int(bh * H0 * s))))
        px, py = (pm['pivot'][0] * W0 * s, pm['pivot'][1] * H0 * s)
        # place onto a full layer, then rotate about pivot
        layer = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))
        layer.alpha_composite(im, (int(ox + bx * W0 * s + v.get('dx', 0) * s), int(oy + by * H0 * s + v.get('dy', 0) * s)))
        if v.get('rot'):
            layer = layer.rotate(-v['rot'], resample=Image.BICUBIC, center=(ox + px, oy + py))
        can.alpha_composite(layer)
    return can
POSES = {
 'troffea': [{}, {'arm_l': {'rot': 28}, 'arm_r': {'rot': -12}, 'head': {'rot': -6}, 'skirt': {'rot': 4}, 'foot_l': {'dy': -60}},
             {'arm_l': {'rot': -14}, 'arm_r': {'rot': -30}, 'head': {'rot': 6}, 'skirt': {'rot': -4}, 'foot_r': {'dy': -60}}],
 'dancer_b': [{}, {'arm_l': {'rot': 30}, 'arm_r': {'rot': -14}, 'skirt': {'rot': 4}, 'foot_l': {'dy': -60}, 'head': {'rot': -6}},
              {'arm_l': {'rot': 14}, 'arm_r': {'rot': -32}, 'skirt': {'rot': -4}, 'foot_r': {'dy': -60}}],
 'dancer_a': [{}, {'arm_l': {'rot': 32}, 'arm_r': {'rot': -12}, 'leg_l': {'rot': 12}, 'leg_r': {'rot': -4}, 'head': {'rot': -6}},
              {'arm_l': {'rot': 10}, 'arm_r': {'rot': -32}, 'leg_l': {'rot': 3}, 'leg_r': {'rot': -12, 'dy': -40}}],
 'dancer_c': [{}, {'arm_l': {'rot': 32}, 'arm_r': {'rot': -12}, 'leg_l': {'rot': 12}, 'leg_r': {'rot': -4}, 'head': {'rot': -6}},
              {'arm_l': {'rot': 10}, 'arm_r': {'rot': -32}, 'leg_l': {'rot': 3}, 'leg_r': {'rot': -12, 'dy': -40}}],
 'drummer': [{}, {'arm_l': {'rot': 22}, 'arm_r': {'rot': -6}, 'head': {'rot': -5}}, {'arm_l': {'rot': -8}, 'arm_r': {'rot': 22}, 'head': {'rot': 5}}],
 'piper': [{}, {'pipe_arms': {'rot': 4}, 'head': {'rot': 4}}, {'pipe_arms': {'rot': -4}, 'head': {'rot': -4}}],
 'physician': [{}, {'arm_flask': {'rot': -8}, 'head': {'rot': 5}}, {'arm_flask': {'rot': 6}, 'head': {'rot': -5}}],
 'wagon': [{}, {'wheel_f': {'rot': 20}, 'wheel_b': {'rot': 15}, 'horses': {'dy': -14, 'rot': 1.5}}, {'wheel_f': {'rot': 40}, 'wheel_b': {'rot': 30}, 'horses': {'dy': 8, 'rot': -1.5}}],
}
names = sys.argv[1:] or list(POSES)
rows = []
for n in names:
    ims = [pose_img(n, p, 360 if n == 'wagon' else 760) for p in POSES[n]]
    w = sum(i.width for i in ims); h = max(i.height for i in ims)
    row = Image.new('RGB', (w, h), (0, 0, 0)); x = 0
    for i in ims: row.paste(i.convert('RGB'), (x, 0)); x += i.width
    rows.append(row)
for i, r in enumerate(rows):
    r.save(f'{R}/qa/rig_{names[i]}.jpg', quality=82)
print('ok')

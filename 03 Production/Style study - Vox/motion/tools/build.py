import json, sys, os, math
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from segments import SEG
D = '/private/tmp/opus-motion/data/'
OUT = '/Volumes/External/Wicked Ages/03 Production/Style study - Vox/motion/'
L = lambda f: json.load(open(D + f + '.json'))
ph, wh, cad, lm, ly, rh = L('phases'), L('whole'), L('cadence'), L('local_motion'), L('layers'), L('rhythm')
FPS = 30
META = {1: dict(file='Vox references/1.mp4', topic='Hedy Lamarr', frames=960, dur_s=32.0, bpm=89.1),
        2: dict(file='Vox references/2.mp4', topic='The Scream', frames=1265, dur_s=42.2, bpm=90.7),
        3: dict(file='Vox references/3.mp4', topic="Nolan's Odyssey", frames=819, dur_s=27.3, bpm=121.6)}

# verified on frames (contact sheets c1-c3, strips) -> (transition, duration_frames)
TR = {
1: {0: ('start: kinetic letters on black', 0), 20: ('hard cut', 0), 32: ('punch-in hard cut + defocus-in (sharp by f35)', 3),
    47: ('hard cut', 0), 92: ('hard cut', 0), 116: ('punch-in hard cut', 0), 138: ('punch-out (2-frame shot)', 0),
    140: ('hard cut to black', 0), 170: ('hard cut + defocus-in', 3), 209: ('hard cut', 0), 248: ('hard cut', 0),
    296: ('graphic swap on held paper bg (bg does not cut)', 0), 359: ('hard cut', 0), 407: ('hard cut', 0),
    449: ('hard cut into crumple (ball lands in bin f464, on 3s)', 0), 503: ('hard cut', 0), 536: ('hard cut', 0),
    566: ('hard cut', 0), 617: ('hard cut', 0), 698: ('hard cut', 0), 728: ('hard cut (defocus-out 755-757 feeds next)', 0),
    758: ('blur match: same Hedy image, blurred, now inside gilt frame, zooms out; sharp ~f761', 3), 824: ('hard cut', 0),
    845: ('hard cut', 0), 905: ('hard cut', 0)},
2: {0: ('start: cloud/smoke wipe reveal, clear ~f20', 20), 76: ('hard cut', 0),
    123: ('slide-in: Munch cut-out from right + cloud plate rising from bottom over hallway', 8),
    176: ('slide-back: Munch exits left, hallway + 1892 return through smoke', 8),
    275: ('portal zoom-through: black square grows in painting, white bloom (luma peak f282-283), fills by f284', 10),
    286: ('(end of portal: new plate)', 0), 367: ('hard cut', 0), 427: ('punch-in hard cut', 0), 550: ('hard cut', 0),
    605: ('hard cut', 0), 678: ('punch-in hard cut', 0),
    768: ('NOT a cut: continuous whip zoom-out on a shared canvas, motion blur f768-772', 5),
    860: ('hard cut (rotation of previous exit carries over)', 0), 954: ('background-swap match cut (green->blue, painting fixed)', 0),
    1016: ('portal collapse: white bars top/bottom, frame scales into glowing box, shrinks to point (f1014-1032)', 18),
    1095: ('hard cut after 2-frame blur (f1093-1094)', 2)},
3: {0: ('start', 0), 90: ('hard cut', 0), 132: ('hard cut (brief dim f130-131)', 0), 134: ('punch-in hard cut', 0),
    199: ('hard cut + defocus-in (f199-203)', 5), 258: ('hard cut', 0), 408: ('hard cut', 0), 541: ('hard cut', 0),
    600: ('reframe wider + defocus-in', 3), 633: ('hard cut', 0), 699: ('punch-in hard cut', 0), 781: ('reframe wider (hard)', 0)},
}
EXTRA3 = [(300, 'same-plate reframe jump cut'), (333, 'same-plate reframe jump cut'), (370, 'same-plate reframe jump cut'),
          (395, "same-plate reframe jump cut + big 'story.' word"), (436, 'same-plate reframe'), (458, 'same-plate reframe with blur'),
          (644, 'NOT a cut: tablet element slides in')]

# local-motion: how to fake it without AI video (judgement); difficulty easy/medium/hard
FAKE = {
(1, 0): ('letters drop below baseline and snap up, stepped on 3s', 'text animator', 'easy'),
(1, 20): ('element (note/cut-out) slides left in lower right', 'layer position tween', 'easy'),
(1, 47): ('cut-out figures drift left relative to plate', 'separate cut-out layers, per-layer tween', 'easy'),
(1, 140): ('router rises from bottom (element), stepped', 'layer y tween, posterize 10 fps', 'easy'),
(1, 170): ('real archival footage: trucks/troops moving (32 px/update)', 'still photo split in 2-3 cut-out layers with parallax + dust/grain + stepped 10 fps camera shake; or a public-domain archival clip (not AI). Real vehicle motion can\'t be faked convincingly', 'hard'),
(1, 209): ('head turn on B&W portrait, 61% of pixels moving', 'two stills (front, 3/4) swapped or 2-step crossfade on 3s (stepping hides it); or a mesh-warp puppet with a small yaw', 'hard'),
(1, 407): ('torpedo rises, sonar rings pulse', 'layer y tween + ring sprites scale 0.6->1.4 with opacity fade', 'easy'),
(1, 449): ('paper crumples into a ball and drops into the bin', '4-6 hand-made still stages (flat, creased, half, ball) swapped on 3s like stop-motion + ball y drop easeIn; the 10 fps stepping makes this read as real', 'medium'),
(1, 617): ('chips slide in, radar rings', 'layer tweens (see chips cheat sheet), ring scale loop', 'easy'),
(1, 698): ('live-action film clip of Hedy (23.5 px/update bottom-right)', 'still + slow push + subtle mesh warp on cloth; or a public-domain film excerpt. True performance motion can\'t be faked', 'hard'),
(1, 824): ('silhouette/headphones element moves', 'cut-out tween', 'easy'),
(1, 845): ('hand cursor + icon', 'cursor sprite path tween', 'easy'),
(1, 905): ('UI typing, cursor', 'typewriter + cursor sprite', 'easy'),
(2, 0): ('clouds/smoke drifting and thinning', '3-4 cloud texture plates at different speeds (1.0x/1.3x/1.7x), each scaling up 5-15% and fading out over 20 f', 'easy'),
(2, 123): ('cloud plate rising, cut-out sliding', 'layer tweens', 'easy'),
(2, 176): ('painting swings in', 'layer rotation about top edge, easeOut, slight overshoot', 'easy'),
(2, 275): ('portal bloom', 'black square mask scale 0->full in 10 f expoIn + white additive glow layer, luma ramp (see portal curve)', 'easy'),
(2, 367): ('light reveals painting', 'animated gradient/vignette mask over plate', 'easy'),
(2, 550): ('spotlight sweeping across orange grid', 'radial-gradient light layer (add/screen) moving on a sine path', 'easy'),
(2, 605): ('glint sweeps across paintings f643-660', 'diagonal white gradient bar, screen blend, masked to each painting, 17 f linear', 'easy'),
(2, 768): ('red scanner bar reveals inscription', 'horizontal bar + track matte wipe', 'easy'),
(2, 860): ('hand with pencil moves', 'hand cut-out puppet: rotate about wrist +/-3-5 deg, small x/y, sine 1-2 s', 'medium'),
(2, 954): ('light cone + flares', 'additive cone gradient + flare sprite, opacity flicker 5-10%', 'easy'),
(2, 1095): ('3D EDITORS text, Ae cards, hands', 'pre-rendered still text + card layers with tweens; hands as cut-outs', 'easy'),
(3, 0): ('blurred passers-by cross the foreground (13 px/f, right)', 'still silhouettes cut out, gaussian blur 25-40 px, translated across FG at 3-5x the plate speed', 'easy'),
(3, 134): ('crowd hands, sparkles', 'hand cut-outs bobbing (sine 4-8 px), sparkle sprites scale/opacity twinkle 6-10 f', 'easy'),
(3, 258): ('people on phones, 43% moving', 'people layer separated from bg with parallax (FG s0.77 vs BG s0.88 over the shot) + tiny per-person sway; phone screen glow flicker; chat bubbles pop', 'medium'),
(3, 408): ('map table FG vs figure BG parallax', '3-layer 2.5D (bg, figure, table) with table moving ~5x bg; scribble circle = stroke trim-path; highlighter = wipe', 'easy'),
(3, 541): ('lamp light / hand with cards (10.7 px top-right)', 'light flicker layer + hand cut-out puppet; uncertain which', 'medium'),
(3, 633): ('tablet slides in at f644', 'layer x tween, expoOut', 'easy'),
}


SRC = {(1,170):'archival film',(1,209):'period film',(1,359):'archival film (colourised)',(1,698):'period film',(1,728):'period film',(1,824):'stock/AI clip?',
       (2,0):'AI image-to-video',(2,123):'AI video keyed as cut-out',(3,0):'AI video (likely)',(3,134):'AI video (likely)',(3,258):'AI video + cut-out plane',(3,408):'AI video (head turn)',(3,541):'still + camera (uncertain)'}
FAKE[(2,0)] = ('clouds drifting + Munch painting (head turn, brush arm)', 'cloud plates as below; Munch as 3-4 layer 2.5D still with puppet-pin brush arm +/-3 deg and a 2-still head swap (profile/three-quarter) under the smoke', 'hard')
FAKE[(2,123)] = ('Munch cut-out gestures (head tilt, hand change)', 'cut-out slide as measured + mesh-warp head tilt 1-2 deg + 2-pose hand swap hidden by a 2-frame blur', 'medium')
FAKE[(3,0)] = ('man rubs head; blurred passers-by cross FG (13 px/f, right)', 'FG silhouettes: still cut-outs, blur 25-40 px, 3-5x plate speed (easy); man: puppet-pin arm +/-4 deg or archival substitute', 'medium')
FAKE[(3,408)] = ('Odysseus head turn + map-table parallax', '3-layer 2.5D (bg, figure, table; table ~5x bg) is easy; head turn = 2-3 stills swapped behind a defocus pulse, or period art that does not need to move', 'medium')
FAKE[(1,359)] = ('colourised soldiers in life vests (real film)', 'public-domain WWII film, or 2.5D still + 10 fps stepping + grain', 'hard')
FAKE[(1,728)] = ('Hedy reclining (period film)', 'still + slow pull, defocus-out exit; or public-domain film', 'medium')

def r(x, n=3):
    return None if x is None else round(float(x), n)

def phase_str(p):
    qs = p.get('phases') if isinstance(p.get('phases'), list) else []
    out = []
    for q in qs:
        if not isinstance(q, dict): continue
        k = q['kind'].split('/')[0]
        txt = '%s %d-%d' % (k, q['f0'], q['f1'])
        if q.get('path_px', 0) >= 40 and q['frames'] >= 6:
            txt += ' ~' + q['preset'].split('(')[0]
        out.append(txt)
    return ' / '.join(out)

def whole_str(w):
    if not isinstance(w, dict): return '-'
    best = None
    for ch, q in w.items():
        if not isinstance(q, dict) or not q.get('t50_f'): continue
        amp = abs(q['end'] - q['start']) * (600 if ch == 's' else (10 if ch == 'rot' else 1))
        if amp < 30: continue
        if best is None or amp > best[0]: best = (amp, ch, q)
    if not best: return '-'
    _, ch, q = best
    return '%s %.0f->%.0f%s t50 %.0f / t90 %.0f' % (ch, q['start'] * (100 if ch == 's' else 1), q['end'] * (100 if ch == 's' else 1), '%' if ch == 's' else '', q['t50_f'], q['t90_f'])

def key_str(p):
    ks = p.get('keys') or []
    if not ks: return 'n/a'
    a, b = ks[0], ks[-1]
    def k(q): return 's%.2f x%+.0f y%+.0f r%+.1f' % (q['scale'], q['x'], q['y'], q['rot'])
    return k(a) + ' -> ' + k(b)

spec = {'generated': '2026-11-25', 'units': {'x_y': 'px in 720x1280 frame, plate translation about frame centre (+x right, +y down)',
        'scale': 'plate scale relative to first frame of shot', 'rot': 'degrees, + = clockwise on screen',
        'bezier': 'CSS/AE-style cubic-bezier(x1,y1,x2,y2) on normalised time/progress',
        'local_motion_px': 'Farneback residual after removing camera similarity, px per update (per 3 frames for v1 stepped shots, per frame otherwise)'},
        'videos': {}}
tables = {}
for v in (1, 2, 3):
    sv = str(v)
    rows, shots = [], []
    lyd = {x['a']: x for x in ly[sv]}
    for i, (a, b, lab, _) in enumerate(SEG[v]):
        p, w, c, l = ph[sv][i], wh[sv][i], cad[sv][i], lm[sv][i]
        tr, td = TR[v].get(a, ('?', 0))
        lay = lyd.get(a, {}).get('layers') or []
        fake = FAKE.get((v, a))
        sh = dict(idx=i + 1, f0=a, f1_excl=b, t0=round(a / FPS, 3), t1=round(b / FPS, 3), frames=b - a, label=lab,
                  transition_in=tr, transition_frames=td, cadence=c.get('cadence'), cadence_phase3=c.get('phase3'),
                  camera_keys=p.get('keys'), camera_type=p.get('type'), camera_phases=p.get('phases'), track_ok_frac=p.get('ok_frac'),
                  whole_move_fit=w,
                  local_motion=dict(max_cell=l.get('max_cell'), max_px=l.get('max_cell_px'), dir=l.get('max_cell_dir'),
                                    frac_moving=l.get('frac_pixels_moving_gt3px'), grid=l.get('resid_grid_px_per_update')),
                  layers=[{k: r(q[k], 3) for k in ('s', 'tx', 'ty', 'rot', 'cy', 'n')} for q in lay] if len(lay) > 1 else None,
                  local_fake=dict(what=fake[0], how=fake[1], difficulty=fake[2], reference_source=SRC.get((v, a), 'AE compositing of stills')) if fake else None)
        shots.append(sh)
        cc = str(c.get('cadence')); cadtxt = '3s' if 'three' in cc else ('2s' if 'two' in cc else '1s')
        lmtxt = '-' if l.get('max_cell_px') is None else '%s %.0fpx %s (%.0f%%)' % (l['max_cell'], l['max_cell_px'], l['max_cell_dir'], 100 * l['frac_pixels_moving_gt3px'])
        rows.append('| %d | %d-%d | %.2f-%.2f | %d | %s | %s | %s | %s | %s | %s |' % (
            i + 1, a, b - 1, a / FPS, b / FPS, b - a, tr, cadtxt, key_str(p), phase_str(p) or '-', whole_str(w), lmtxt))
    hdr = ('| # | frames | sec | len | transition in (verified) | cad | camera start -> end | phases (frames ~ nearest preset) | dominant channel, t50/t90 f | local motion: cell px/update dir (% px moving) |\n'
           '|---|---|---|---|---|---|---|---|---|---|')
    tables[v] = hdr + '\n' + '\n'.join(rows)
    spec['videos'][sv] = dict(meta=META[v], shots=shots, rhythm=rh[sv],
                              extra_cuts=[dict(f=f, t=round(f / FPS, 3), what=t) for f, t in (EXTRA3 if v == 3 else [])])

# element measurements (measured on frames)
spec['elements'] = {
 'v1_everyone_letters': dict(frames=[2, 14], step_f=3, note='letters revealed per 3-frame step (E f2, EVER+Y f5, N f8, E f11, settled f14); newest letter enters ~below baseline and snaps up next step; final width 295 px'),
 'v1_paper_words': dict(onsets={'wasn\'t': 251, 'Just': 260, 'Making': 266, 'Films': 278}, films_width_px=[72, 92, 99, 104, 105, 106], step_f=3,
                        start_scale=0.68, settle_f=[9, 12], overshoot_pct=[0, 0.7], hold_f=[9, 12], entrance='hard-in small, scale-up ease-out on 3s'),
 'v1_chips_slide': dict(onsets={'Wi-Fi': 620, 'Bluetooth': 647, 'GPS': 668}, stagger_f=[21, 27], offset_px_every_3f=[243, 181, 144, 116, 96, 78, 65, 52, 43, 33, 25, 18, 14, 8, 5, 3, 1],
                        model='exponential decay, ~0.8 of remaining per 3 f, tau~13 f, settle ~45 f, no overshoot',
                        group_exit='Wi-Fi x 355->185 over f668-695, ease-in'),
 'v2_title': dict(what_if_in=18, fear_in=22, typewriter=[26, 45], typewriter_chars_per_f=1.1, painting_in=48, note='world-locked to plate (moves with tilt); hard-in words; f75 blurs into cut'),
 'v2_1892_digits': dict(onsets=[81, 85, 88, 90], each_f=[4, 6], stagger_f=3, style='per-digit fade+blur in', underline_wipe=[82, 89], wall_push=dict(s=[1.0, 1.31], f=[76, 95], ease='easeOut')),
 'v2_munch_slide': dict(cx=[596, 400], scale=[1.175, 1.0], f=[131, 150], visible_from=125, ease='easeOut', frames_total=25),
 'v2_name_tag_reveal': dict(f=[138, 149], width_px=[60, 260], direction='grows right-edge -> left', progress=[0, .235, .345, .45, .53, .64, .755, .845, .925, .965, .985, 1.0]),
 'v2_four_versions': dict(appear=616, converge_t50_f=12, settle_f=[648, 650], hold=[650, 664], exit=[664, 677], exit_ease='ease-in, group drifts left (top-left cx 221->166)',
                          zoom_out=dict(s=[1.0, 0.67], t50_f=22, t90_f=42.5), glints=[643, 660],
                          note='copies fly in from the 4 corners while scaling up; convergence and camera zoom-out overlap, so curve separation is approximate'),
 'v2_labels': dict(onsets={'Fear': 473, 'Isolation': 488, 'Anxiety': 522}, exit='rides camera rotate+zoom exit 543-549'),
 'v2_portal_luma': dict(frames=list(range(272, 290)), mean_luma=[73, 77, 81, 91, 100, 111, 122, 139, 153, 168, 175, 171, 152, 138, 126, 118, 108, 100],
                        frac_white=[.010, .012, .017, .022, .033, .048, .076, .087, .117, .156, .249, .268, .175, .103, .042, .019, .001, 0]),
 'v3_captions': dict(phrases={'The film': [134, 143], 'broke records': [144, 171], 'before release': [172, 198]}, hold_f=[27, 30], style='italic serif, hard swap, mid-frame on subject'),
}
spec['house_style'] = {
 'arrival': dict(measured_t50_f=[5, 8], measured_t90_f=[19, 32], model='p(t)=1-exp(-t/8)', bezier=[0.16, 1, 0.3, 1], bezier_over_f=60,
                 alt_bezier_fitted_exp_tau8=[0.17, 1.0, 0.38, 0.99]),
 'drift': dict(model='near-linear residual of the arrival, 1-5% scale or 10-60 px over the hold'),
 'exit': dict(frames=[10, 21], typical_f=12, bezier=[0.42, 0, 1, 1], strong_bezier=[0.7, 0, 0.84, 0],
              typical='zoom out 0.86-0.99x and/or rotate -10..-34 deg, accelerating into a hard cut (cut on motion)'),
 'cadence': {'v1': 'stepped on 3s (10 fps), phase i%3==2', 'v2': 'on 1s', 'v3': 'on 1s; paper shot f90-132 ~on 2s'},
}
spec['uncertainties'] = [
 'Camera tracks are SIFT similarity fits on the dominant texture; in a few shots the tracker follows an element, not the plate (v1 140-170 router, v1 449 crumple s->0, v1 248/566 word scaling, v3 2-3 f "arrivals" that are defocus).',
 'v1 stepping: values sampled every 3 f; sub-step easing is inferred.',
 'packaging/timeline.json OCR is 0.1 s resolution and noisy; element onsets here are frame-measured and supersede it where they differ.',
 'Beat tracking is weak (onset-based); cut-on-beat rates are only modestly above chance.',
 'v2 768 boundary is a continuous whip zoom, not a cut; it is kept as a segment boundary for the tables.',
 'Local-motion px are residuals after a single similarity model; parallax inflates them on layered shots.',
 'Layer splits (RANSAC) use 12-400 matches per layer; small layers (n<20) are indicative only.',
]
json.dump(spec, open(OUT + 'motion_spec.json', 'w'), indent=1)
json.dump({str(k): v for k, v in tables.items()}, open(D + 'tables.json', 'w'))

# ---- element/easing plot
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
def bez(p, n=200):
    x1, y1, x2, y2 = p; t = np.linspace(0, 1, n)
    bx = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t ** 2 * x2 + t ** 3
    by = 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t ** 2 * y2 + t ** 3
    return bx, by
fig, ax = plt.subplots(2, 2, figsize=(12, 9))
a = ax[0, 0]; f = np.arange(61)
bx, by = bez([0.16, 1, 0.3, 1]); a.plot(bx * 60, by, 'k', lw=2.5, label='house arrival expoOut(.16,1,.3,1) over 60f')
a.plot(f, 1 - np.exp(-f / 8), 'r--', label='exp tau=8f')
for v in ('1', '2'):
    for w in wh[v]:
        if not isinstance(w, dict): continue
        for ch in ('s', 'tx', 'ty'):
            q = w.get(ch) or {}
            if q.get('t50_f') and q.get('bezier') and q.get('frames', 0) > 20 and abs(q['end'] - q['start']) > (0.05 if ch == 's' else 40):
                bx, by = bez(q['bezier']); a.plot(bx * q['frames'], by, alpha=.25, lw=1)
a.axhline(.5, c='gray', lw=.5); a.axhline(.9, c='gray', lw=.5); a.set_xlim(0, 60); a.set_title('Camera arrivals: fitted whole-move curves (thin) vs house curve')
a.set_xlabel('frames from cut'); a.set_ylabel('progress'); a.legend(fontsize=8)
a = ax[0, 1]
off = np.array([243, 181, 144, 116, 96, 78, 65, 52, 43, 33, 25, 18, 14, 8, 5, 3, 1]); ff = np.arange(len(off)) * 3
a.step(ff, 1 - off / 243, where='post', label='v1 chip slide (stepped 3s)')
a.plot(ff, 1 - np.exp(-ff / 13) * 1, 'k--', lw=1, label='exp tau=13f')
pr = [0, .235, .345, .45, .53, .64, .755, .845, .925, .965, .985, 1.0]; a.plot(np.arange(12), pr, 'o-', label='v2 name-tag width reveal 11f')
fw = np.array([72, 92, 99, 104, 105, 106]) / 106; a.step(np.arange(6) * 3, fw, where='post', label="v1 'Films' scale (start 0.68)")
a.set_title('Element entrances (measured)'); a.set_xlabel('frames from onset'); a.legend(fontsize=8)
a = ax[1, 0]; fr = np.arange(272, 290)
a.plot(fr, spec['elements']['v2_portal_luma']['mean_luma'], 'k-o', label='mean luma'); a2 = a.twinx()
a2.plot(fr, spec['elements']['v2_portal_luma']['frac_white'], 'r-s', label='frac >235'); a.axvline(275, c='gray', ls=':'); a.axvline(286, c='gray', ls=':')
a.set_title('v2 portal zoom-through f275-286: brightness bloom'); a.set_xlabel('frame')
a = ax[1, 1]
for name, p in [('easeIn .42,0,1,1', [.42, 0, 1, 1]), ('expoIn .7,0,.84,0', [.7, 0, .84, 0])]:
    bx, by = bez(p); a.plot(bx * 12, by, lw=2, label=name)
for v in ('1', '2'):
    for P in ph[v]:
        for q in (P.get('phases') if isinstance(P.get('phases'), list) else []):
            if isinstance(q, dict) and q['kind'] == 'exit':
                bx, by = bez(q['bezier']); a.plot(bx * q['frames'], by, alpha=.35, lw=1)
a.set_title('Exits into cut: fitted (thin) vs presets (12f)'); a.set_xlabel('frames (each fit drawn at its own length)'); a.legend(fontsize=8)
plt.tight_layout(); plt.savefig(OUT + 'plots/house_curves.png', dpi=90)
print('ok', {v: len(spec['videos'][v]['shots']) for v in spec['videos']})

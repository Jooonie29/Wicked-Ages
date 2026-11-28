#!/usr/bin/env python3
# Writes:
#   1. scenes/cadaver_synod.html (single continuous master page -> project.json, ZERO iframe swaps in motlab viewer!)
#   2. scenes/s01..s26.html (26 individual shot stubs for fast `motlab stills` inspection)
import json, os, glob

H = os.path.dirname(os.path.abspath(__file__))
LIBS = ['timeline', 'core', 'params', 'texture', 'camera', 'type', 'compose']
SETS = sorted(os.path.basename(f) for f in glob.glob(H + '/scenes/lib/sets/*.js'))
SETS = ['common.js'] + [f for f in SETS if f != 'common.js']
SCRIPTS = ''.join(f'<script src="lib/{n}.js"></script>' for n in LIBS) + ''.join(f'<script src="lib/sets/{n}"></script>' for n in SETS)
T = json.load(open(H + '/scenes/lib/timeline.json'))

PAGE = '''<!doctype html><html><head><meta charset="utf-8"><title>{title}</title>
<link rel="stylesheet" href="../assets/fonts/cormorant.css"><link rel="stylesheet" href="../assets/fonts/cormorant-sc.css">
<link rel="stylesheet" href="../assets/fonts/cormorant-garamond.css"><link rel="stylesheet" href="../assets/fonts/playfair-display.css">
<style>html,body{{margin:0;height:100%;background:#000;display:flex;align-items:center;justify-content:center}}
#c{{max-width:100vw;max-height:100vh;aspect-ratio:9/16;height:100vh;width:auto}}</style></head>
<body><canvas id="c"></canvas>
{scripts}
<script>{boot}</script></body></html>
'''

# 1. Single continuous master page (ZERO iframe swaps during motlab playback -> butter-smooth transitions!)
open(f"{H}/scenes/cadaver_synod.html", 'w').write(
    PAGE.format(title='Cadaver Synod Short (Continuous Master)', scripts=SCRIPTS, boot='WA.runMaster();')
)

# 2. Individual shot stubs (kept so `motlab stills scenes/sXX.html` works fast per-shot)
for s in T['shots']:
    open(f"{H}/scenes/{s['name']}.html", 'w').write(
        PAGE.format(title=s['name'], scripts=SCRIPTS, boot=f"WA.run('{s['name']}');")
    )

# project.json points to the single continuous master scene (all 26 shot cuts exposed via window.EVENTS!)
P = {
    'fps': T['fps'],
    'scenes': ['scenes/cadaver_synod.html'],
    'audio': [
        {'file': 'audio/vo.wav', 'start': 0, 'volume': 0.8},
        {'file': 'audio/music.wav', 'start': 0, 'volume': 0.8},
        {'file': 'audio/sfx.wav', 'start': 0, 'volume': 0.8},
    ],
}
json.dump(P, open(H + '/project.json', 'w'), indent=1)
print('Wrote master scene +', len(T['shots']), 'shot stubs; total', T['total'], 's')

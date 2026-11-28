#!/usr/bin/env python3
"""Build scenes/lib/timeline.json + timeline.js for Short #3 (The 1626 Explosion That Flattened Beijing).
Source: audio/words.json (SenseVoice forced-aligned on approved vo.wav).
Run: /Users/jhunlytapaya/rea-video/.venv/bin/python tools/build_timeline.py
"""
import json, os, re

H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
V = json.load(open(H + '/audio/words.json'))
P = {p['id']: p for p in V['phrases']}

TOTALF = 2004  # 66.80 s: VO ends f1948, dry CTA held ~1.87 s
SH = [
    ('s01_hook',    0),
    ('s02_did',     114),
    ('s03_year',    138),
    ('s04_calm',    248),
    ('s05_armory',  310),
    ('s06_blast',   411),
    ('s07_black',   479),
    ('s08_cloud',   536),
    ('s09_map',     648),
    ('s10_lion',    711),
    ('s11_nofire',  802),
    ('s12_robes',   911),
    ('s13_xishan',  1003),
    ('s14_palace',  1121),
    ('s15_heir',    1216),
    ('s16_shilu',   1294),
    ('s17_gazette', 1356),
    ('s18_apology', 1421),
    ('s19_powder',  1499),
    ('s20_meteor',  1581),
    ('s21_gas',     1703),
    ('s22_bookend', 1740),
    ('s23_cta',     1880),
]

shots = []
for i, (name, f) in enumerate(SH):
    fb = SH[i + 1][1] if i + 1 < len(SH) else TOTALF
    shots.append({'name': name, 'a': round(f / FPS, 4), 'b': round(fb / FPS, 4)})


def norm(s):
    return re.sub(r"[^a-z0-9]", '', s.lower())


def w_on(pid, word, nth=0):
    hits = [w for w in P[pid]['words'] if norm(w['w']) == norm(word)]
    return hits[nth]['a'] if hits else P[pid]['a']


B = {
    'blast0': w_on('p01', 'blast'), 'capital': w_on('p01', 'capital'),
    'it': w_on('p02', 'It'), 'did': w_on('p02', 'did'),
    'may': w_on('p03', 'May'), 'year': w_on('p03', '1626'), 'beijing': w_on('p03', 'Beijing'),
    'sky': w_on('p04', 'sky'), 'calm': w_on('p04', 'calm'),
    'roar': w_on('p05', 'roar'), 'armory': w_on('p05', 'armory'),
    'flash': w_on('p06', 'flash'), 'split': w_on('p06', 'split'), 'air': w_on('p06', 'air'),
    'daylight': w_on('p07', 'Daylight'), 'pitch_black': w_on('p07', 'pitch'),
    'gazette': w_on('p08', 'gazette'), 'black_cloud': w_on('p08', 'black'), 'ruins': w_on('p08', 'ruins'),
    'two_km': w_on('p09', 'Two'), 'flattened': w_on('p09', 'flattened'),
    'stone_lion': w_on('p10', 'stone'), 'flew': w_on('p10', 'flew'), 'gate': w_on('p10', 'gate'),
    'stranger': w_on('p11', 'Stranger'), 'no_fire': w_on('p11', 'fire'),
    'shockwave': w_on('p12', 'shockwave'), 'stripped': w_on('p12', 'stripped'),
    'miles': w_on('p13', 'Miles'), 'robes': w_on('p13', 'robes'), 'western_hills': w_on('p13', 'Western'),
    'forbidden': w_on('p14', 'Forbidden'), 'emperor': w_on('p14', 'emperor'), 'fled': w_on('p14', 'fled'),
    'heir': w_on('p15', 'heir'), 'survive': w_on('p15', 'survive'),
    'five_hundred': w_on('p16', 'five'), 'twenty_thousand': w_on('p16', 'twenty'),
    'tianqi': w_on('p17', 'Tianqi'), 'apology': w_on('p17', 'public'),
    'gunpowder': w_on('p18', 'gunpowder'),
    'eerie_blast': w_on('p19', 'blast'), 'meteor': w_on('p19', 'meteor'), 'gas': w_on('p19', 'gas'),
    'cleared': w_on('p20', 'cleared'), 'cause': w_on('p20', 'cause'), 'never_did': w_on('p20', 'did'),
    'collapse_box': 1862 / FPS,
    'follow': w_on('p21', 'Follow'), 'wicked': w_on('p21', 'Wicked'), 'for_more': w_on('p21', 'for'),
    'vo_end': P['p21']['b'],
}
B = {k: round(round(v * FPS) / FPS, 4) for k, v in B.items()}

# Emphasis per phrase (gold default, crimson strictly reserved for 4 dramatic anchors)
EMPH = {
    'p04': {'calm': 'gold'},
    'p05': {'roar': 'gold', 'gunpowder': 'gold', 'armory': 'gold'},
    'p06': {'air': 'red'},
    'p07': {'pitch': 'gold', 'black': 'gold'},
    'p08': {'black': 'gold', 'cloud': 'gold', 'ruins': 'gold'},
    'p09': {'flattened': 'gold'},
    'p10': {'stone': 'gold', 'lion': 'gold', 'city': 'gold', 'gate': 'gold'},
    'p11': {'fire': 'gold'},
    'p12': {'shockwave': 'gold', 'stripped': 'gold'},
    'p13': {'western': 'gold', 'hills': 'gold'},
    'p14': {'emperor': 'gold'},
    'p15': {'heir': 'gold', 'survive': 'gold'},
    'p16': {'five': 'gold', 'hundred': 'gold', 'twenty': 'gold', 'thousand': 'gold'},
    'p17': {'tianqi': 'gold', 'public': 'gold', 'apology': 'gold'},
    'p18': {'gunpowder': 'gold'},
    'p19': {'blast': 'gold', 'meteor': 'gold', 'gas': 'gold'},
    'p20': {'did': 'red'},
}
SKIP = {'p01', 'p02', 'p03', 'p21'}

GROUPS = {
    'p04': [[0, 1]],
    'p05': [[0, 1], [2]],
    'p06': [[0], [1]],
    'p07': [[0, 1]],
    'p08': [[0], [1], [2]],
    'p09': [[0, 1]],
    'p10': [[0, 1], [2, 3]],
    'p11': [[0], [1, 2]],
    'p12': [[0], [1, 2]],
    'p13': [[0], [1], [2]],
    'p14': [[0], [1, 2]],
    'p15': [[0], [1]],
    'p16': [[0, 1], [2, 3]],
    'p17': [[0], [1, 2]],
    'p18': [[0], [1, 2]],
    'p19': [[0], [1], [2], [3]],
    'p20': [[0], [1], [2, 3]],
}


def chunk_words(p):
    out, k = [], 0
    for ch in p['chunks']:
        n = len(ch['text'].split())
        out.append(p['words'][k:k + n])
        k += n
    return out


caps, n = [], 0
for p in V['phrases']:
    pid = p['id']
    if pid in SKIP:
        continue
    cw = chunk_words(p)
    for grp in GROUPS[pid]:
        ws = [w for ci in grp for w in cw[ci]]
        em = EMPH.get(pid, {})
        words = [{'w': w['w'], 'a': round(w['a'], 4), 'b': round(w['b'], 4), 'emph': em.get(norm(w['w']))} for w in ws]
        caps.append({
            'text': ' '.join(p['chunks'][ci]['text'] for ci in grp),
            'a': words[0]['a'], 'b': words[-1]['b'], 'n': n,
            'id': f"{pid}.{'+'.join(map(str, grp))}", 'words': words,
        })
        n += 1

T = {
    'fps': FPS, 'W': 1080, 'H': 1920, 'total': round(TOTALF / FPS, 4),
    'shots': shots, 'beats': B, 'captions': caps,
    'vo': {'file': 'audio/vo.wav', 'dur': V['dur']},
    'titleWords': {pid: [{'w': w['w'], 'a': w['a'], 'b': w['b']} for w in P[pid]['words']] for pid in sorted(SKIP)},
}
os.makedirs(H + '/scenes/lib', exist_ok=True)
json.dump(T, open(H + '/scenes/lib/timeline.json', 'w'), indent=1)
open(H + '/scenes/lib/timeline.js', 'w').write('window.TL=' + json.dumps(T) + ';\n')
print(f'TOTAL {T["total"]}s ({TOTALF}f) | shots {len(shots)} | captions {len(caps)}')
for c in caps:
    em = [w['w'] + ':' + w['emph'] for w in c['words'] if w['emph']]
    print(f"  #{c['n']:2d} {c['id']:10s} f{round(c['a']*FPS):4d}-{round(c['b']*FPS):4d} {c['text']:48s} {' '.join(em)}")

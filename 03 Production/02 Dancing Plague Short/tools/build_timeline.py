#!/usr/bin/env python3
"""Build scenes/lib/timeline.json + timeline.js for Short #2 (The Town That Couldn't Stop Dancing).

Source: audio/words.json (already aligned per word on the approved vo.wav; frame = round(a*30)).
Shots follow PLAN.md §2, re-snapped to the real VO. Captions follow the PLAN §1 chunk markup,
with short fragments merged into readable beats. Hero-title phrases (p01 hook, p02, p03 year card,
p24 CTA) are kept out of the caption stream and exposed as titleWords.
Run: /Users/jhunlytapaya/rea-video/.venv/bin/python tools/build_timeline.py
"""
import json, os, re

H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
V = json.load(open(H + '/audio/words.json'))
P = {p['id']: p for p in V['phrases']}

TOTALF = 1992  # 66.4 s: VO ends f1926, CTA held ~2.2 s
SH = [
    ('s01_lane', 0), ('s02_did', 61), ('s03_year', 91), ('s04_street', 194), ('s05_dance', 247),
    ('s06_bust', 294), ('s07_dozens', 423), ('s08_crowd', 477), ('s09_doctor', 547), ('s10_guildhall', 600),
    ('s11_stage', 666), ('s12_musicians', 714), ('s13_spread', 788), ('s14_reverse', 893), ('s15_decree', 949),
    ('s16_wagon', 1025), ('s17_map', 1077), ('s18_shrine', 1148), ('s19_shoes', 1209), ('s20_faded', 1250),
    ('s21_death', 1309), ('s22_record', 1385), ('s23_waller', 1457), ('s24_famine', 1555), ('s25_curse', 1600),
    ('s26_ergot', 1667), ('s27_fear', 1737), ('s28_cta', 1864),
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
    'dancing0': w_on('p01', 'dancing'), 'plague': w_on('p01', 'plague'),
    'it': w_on('p02', 'It'), 'did': w_on('p02', 'did'),
    'july': w_on('p03', 'July'), 'year': w_on('p03', '1518'), 'strasbourg': w_on('p03', 'Strasbourg'),
    'woman': w_on('p04', 'woman'), 'stepped': w_on('p04', 'stepped'), 'dance': w_on('p04', 'dance'),
    'later': w_on('p05', 'Later'), 'troffea': w_on('p05', 'Troffea'),
    'she_danced': w_on('p06', 'danced'), 'days': w_on('p06', 'days'),
    'soon': w_on('p07', 'Soon'), 'dozens': w_on('p07', 'dozens'), 'joined': w_on('p07', 'joined'),
    'four_hundred': w_on('p08', 'four'),
    'doctors': w_on('p09', 'Doctors'), 'hot_blood': w_on('p09', 'hot'),
    'council': w_on('p10', 'council'), 'guildhalls': w_on('p10', 'guildhalls'),
    'built': w_on('p11', 'built'), 'stage': w_on('p11', 'stage'), 'hired': w_on('p11', 'hired'),
    'musicians': w_on('p11', 'musicians'), 'keep': w_on('p11', 'keep'),
    'backfired': w_on('p12', 'backfired'), 'spread': w_on('p13', 'spread'),
    'reversed': w_on('p14', 'reversed'), 'course': w_on('p14', 'course'),
    'public': w_on('p15', 'Public'), 'banned': w_on('p15', 'banned'),
    'worst': w_on('p16', 'worst'), 'wagon': w_on('p16', 'wagon'), 'saint1': w_on('p16', 'Saint'),
    'shrine': w_on('p16', 'shrine'), 'saverne': w_on('p16', 'Saverne'),
    'given': w_on('p17', 'given'), 'red_shoes': w_on('p17', 'red'), 'crosses': w_on('p17', 'crosses'),
    'september': w_on('p18', 'September'), 'faded': w_on('p18', 'faded'),
    'some_danced': w_on('p19', 'some'), 'death': w_on('p19', 'death'),
    'no_record': w_on('p20', 'No'), 'confirms': w_on('p20', 'confirms'),
    'waller': w_on('p21', 'John'), 'mass_stress': w_on('p21', 'mass'), 'famine': w_on('p21', 'famine'),
    'disease': w_on('p21', 'disease'), 'fear_of': w_on('p21', 'fear'), 'curse': w_on('p21', 'curse'),
    'ergot': w_on('p22', 'Ergot'), 'doubted': w_on('p22', 'doubted'),
    'perhaps': w_on('p23', 'Perhaps'), 'never': w_on('p23', 'never'), 'the_disease': w_on('p23', 'disease'),
    'fear': w_on('p23', 'Fear'),
    'collapse_box': 1846 / FPS,
    'follow': w_on('p24', 'Follow'), 'wicked': w_on('p24', 'Wicked'), 'for_more': w_on('p24', 'for'),
    'vo_end': P['p24']['b'],
}
B = {k: round(round(v * FPS) / FPS, 4) for k, v in B.items()}

# Emphasis per phrase (PLAN §1 markup): gold heroes and crimson-only words.
EMPH = {
    'p04': {'dance': 'gold'}, 'p05': {'troffea': 'gold'}, 'p06': {'days': 'gold'}, 'p07': {'dozens': 'gold'},
    'p08': {'four': 'gold', 'hundred': 'gold'}, 'p09': {'hot': 'gold', 'blood': 'gold'},
    'p10': {'guildhalls': 'gold'}, 'p11': {'stage': 'gold', 'musicians': 'gold'}, 'p12': {'backfired': 'gold'},
    'p13': {'spread': 'gold'}, 'p14': {'reversed': 'gold'}, 'p15': {'banned': 'red'},
    'p16': {'wagon': 'gold', 'saverne': 'gold'}, 'p17': {'red': 'red', 'shoes': 'red', 'crosses': 'gold'},
    'p18': {'faded': 'gold'}, 'p19': {'death': 'gold'}, 'p20': {'no': 'gold', 'record': 'gold'},
    'p21': {'mass': 'gold', 'stress': 'gold', 'famine': 'gold', 'disease': 'gold', 'curse': 'gold'},
    'p22': {'doubted': 'gold'}, 'p23': {'dancing': 'gold', 'fear': 'red'},
}
SKIP = {'p01', 'p02', 'p03', 'p24'}
# Caption beats: lists of chunk indexes merged into one beat (short fragments never flash alone).
GROUPS = {
    'p04': [[0], [1], [2, 3]], 'p05': [[0], [1, 2]], 'p06': [[0, 1]], 'p07': [[0, 1, 2]], 'p08': [[0], [1]],
    'p09': [[0, 1]], 'p10': [[0], [1, 2]], 'p11': [[0], [1], [2, 3], [4, 5]], 'p12': [[0, 1]], 'p13': [[0, 1]],
    'p14': [[0, 1, 2]], 'p15': [[0], [1, 2]], 'p16': [[0, 1], [2, 3]], 'p17': [[0], [1, 2], [3, 4]],
    'p18': [[0, 1]], 'p19': [[0], [1, 2]], 'p20': [[0], [1, 2]], 'p21': [[0, 1], [2, 3], [4], [5], [6, 7]],
    'p22': [[0, 1]], 'p23': [[0], [1, 2], [3]],
}


def chunk_words(p):
    """Split the phrase's words into its chunks by word count."""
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
    print(f"  #{c['n']:2d} {c['id']:10s} f{round(c['a']*FPS):4d}-{round(c['b']*FPS):4d} {c['text']:42s} {' '.join(em)}")

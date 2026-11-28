#!/usr/bin/env python3
# Builds scenes/lib/timeline.json + scenes/lib/timeline.js using TRUE SenseVoice acoustic word alignment
# on every isolated studio phrase clip (audio/vo/pNN.wav), eliminating character-count timestamp drift!
# Preserves exact s01..s25 shot boundaries so existing set tracks stay locked, adds s25b_legacy (bookend
# closing shot for p20b), and aligns all 58 caption chunks + every named SFX/visual beat to real audio!
import json, os, re, subprocess, difflib
import numpy as np

H = os.path.dirname(os.path.abspath(__file__))
FPS = 30
V = json.load(open(H + '/audio/vo_timing.json'))
P = {p['id']: p for p in V['phrases']}
def fr(t): return round(t * FPS) / FPS

# ---------------- 1. True SenseVoice acoustic word alignment on every audio/vo/pNN.wav ----------------
import sherpa_onnx
from rea_video.stems import models_dir
from rea_video.speech import MODEL_DIR

_m_dir = models_dir() / MODEL_DIR
_rec = sherpa_onnx.OfflineRecognizer.from_sense_voice(
    model=str(_m_dir / 'model.int8.onnx'),
    tokens=str(_m_dir / 'tokens.txt'),
    language='en',
    use_itn=True,
    num_threads=4,
)

def norm_tok(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())

def expand_num_token(tok):
    # Split combined SenseVoice tokens like "the9" -> ["the", "9"] or "897" -> ["897"]
    m = re.match(r"^([a-z]+)(\d+)$", tok)
    if m:
        return [m.group(1), m.group(2)]
    return [tok]

def decode_phrase_words(pid, p_start, script_words):
    wav_p = os.path.join(H, 'audio', 'vo', f'{pid}.wav')
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', wav_p, '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'])
    x = np.frombuffer(raw, dtype=np.float32)
    dur = len(x) / 16000.0
    stream = _rec.create_stream()
    stream.accept_waveform(16000, x)
    _rec.decode_stream(stream)
    res = stream.result

    # Group SenseVoice subword pieces into spoken words [(norm, start_s, end_s)]
    asr_words = []
    cur_txt = ''
    cur_t0 = None
    cur_t1 = None
    for tok, ts in zip(res.tokens, res.timestamps):
        if not tok:
            continue
        is_punct = all(c in ".,:;!?—-\"' " for c in tok)
        if is_punct:
            if cur_txt:
                asr_words.append([norm_tok(cur_txt), cur_t0, ts])
                cur_txt = ''
            continue
        if tok.startswith(' ') or not cur_txt:
            if cur_txt:
                asr_words.append([norm_tok(cur_txt), cur_t0, ts])
            cur_txt = tok.strip()
            cur_t0 = ts
            cur_t1 = ts
        else:
            cur_txt += tok
            cur_t1 = ts
    if cur_txt:
        asr_words.append([norm_tok(cur_txt), cur_t0, min(dur, max(cur_t1 + 0.12, dur - 0.04))])

    # Expand merged alpha+digit tokens like "the9" -> ("the", t0), ("ninth", mid)
    expanded = []
    for w, a, b in asr_words:
        parts = expand_num_token(w)
        if len(parts) == 1:
            expanded.append((w, a, b))
        else:
            mid = a + (b - a) * 0.45
            expanded.append((parts[0], a, mid))
            expanded.append((parts[1], mid, b))
    asr_words = expanded

    # Handle spoken numbers in alignment mapping ("ninth" <-> "9", "sixth" <-> "6", "second" <-> "2", "897" <-> "897")
    SYN = {'ninth': '9', 'sixth': '6', 'second': '2', 'first': '1', 'third': '3', '897': '897'}
    s_norm = [SYN.get(norm_tok(w), norm_tok(w)) for w in script_words]
    a_norm = [SYN.get(w, w) for w, _, _ in asr_words]

    # Dynamic programming fuzzy alignment (Needleman-Wunsch with SequenceMatcher similarity)
    n, m = len(s_norm), len(a_norm)
    dp = [[-1e9] * (m + 1) for _ in range(n + 1)]
    bt = [[None] * (m + 1) for _ in range(n + 1)]
    dp[0][0] = 0.0
    for i in range(1, n + 1):
        dp[i][0] = -0.35 * i; bt[i][0] = 'U'
    for j in range(1, m + 1):
        dp[0][j] = -0.35 * j; bt[0][j] = 'L'
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            sim = difflib.SequenceMatcher(None, s_norm[i - 1], a_norm[j - 1]).ratio()
            sc = 2.0 * sim - 0.4
            cands = [
                (dp[i - 1][j - 1] + sc, 'D'),
                (dp[i - 1][j] - 0.35, 'U'),
                (dp[i][j - 1] - 0.35, 'L'),
            ]
            dp[i][j], bt[i][j] = max(cands)

    matched = [None] * n
    i, j = n, m
    while i > 0 or j > 0:
        step = bt[i][j]
        if step == 'D':
            matched[i - 1] = (asr_words[j - 1][1], asr_words[j - 1][2])
            i -= 1; j -= 1
        elif step == 'U':
            i -= 1
        else:
            j -= 1

    # Fill any unmatched script words cleanly by interpolating between anchored neighbors
    out = []
    for idx in range(n):
        if matched[idx] is not None:
            a, b = matched[idx]
        else:
            # Find prev and next matched anchors
            prev_i = next((k for k in range(idx - 1, -1, -1) if matched[k] is not None), None)
            next_i = next((k for k in range(idx + 1, n) if matched[k] is not None), None)
            t_lo = matched[prev_i][1] if prev_i is not None else 0.02
            t_hi = matched[next_i][0] if next_i is not None else max(t_lo + 0.15, dur - 0.04)
            span_n = (next_i if next_i is not None else n) - (prev_i if prev_i is not None else -1)
            pos = idx - (prev_i if prev_i is not None else -1)
            a = t_lo + (t_hi - t_lo) * (pos - 1) / max(1, span_n - 1)
            b = t_lo + (t_hi - t_lo) * pos / max(1, span_n - 1)
        # SenseVoice CTC timestamps sit ~30ms after acoustic burst onset; nudge -0.02s for tight visual sync
        a_abs = max(p_start, p_start + a - 0.02)
        b_abs = max(a_abs + 0.08, p_start + b)
        out.append({'w': script_words[idx], 'a': round(a_abs, 3), 'b': round(min(p_start + dur, b_abs), 3)})

    # Enforce strict monotonic non-overlapping order
    for k in range(1, len(out)):
        if out[k]['a'] < out[k - 1]['a'] + 0.06:
            out[k]['a'] = round(out[k - 1]['a'] + 0.06, 3)
        out[k - 1]['b'] = round(max(out[k - 1]['a'] + 0.06, min(out[k - 1]['b'], out[k]['a'])), 3)
    out[-1]['b'] = round(p_start + dur, 3)
    return out

ALIGNED = {}
for p in V['phrases']:
    pid = p['id']
    all_ws = [w for ch in p['chunks'] for w in ch['text'].split()]
    ALIGNED[pid] = decode_phrase_words(pid, p['a'], all_ws)
    # Also attach true aligned chunk boundaries back onto P[pid]['chunks']
    k = 0
    for ch in p['chunks']:
        wc = len(ch['text'].split())
        ch['words'] = ALIGNED[pid][k:k + wc]
        ch['a'] = ch['words'][0]['a']
        ch['b'] = ch['words'][-1]['b']
        k += wc

def on(pid, ci=0): return P[pid]['chunks'][ci]['a']
def w_on(pid, word_sub):
    t = norm_tok(word_sub)
    for w in ALIGNED[pid]:
        if norm_tok(w['w']) == t:
            return w['a']
    return P[pid]['a']

# ---------------- 2. Shots table (preserves exact s01..s25 cuts for rock-solid set tracks, adds s25b_legacy!) ----------------
# Existing s01..s25 shot start times (kept exact so w1..w6 tracks & fog keys remain 100% locked!)
s25b_cut = fr(P['p20b']['a'] - 1 / FPS)    # right as "The verdict was erased..." begins (~55.63s = f1669)
# Place s26_end boxcollapse cut right in the dramatic silence pause after "Cadaver Synod." (p20b.b + 0.43s)
s26_cut  = fr(P['p20b']['b'] + 0.43)       # ~60.40s = f1812 (0.32s before "Follow" at 60.72s!)
TOTAL    = fr(P['p21']['b'] + 1.50)        # ~64.47s = f1934 (clean breathing tail after "for more.")

SH = [
 ('s01_hall',       0.0),
 ('s02_corpse',     0.8667),
 ('s03_judges',     2.1333),
 ('s04_year',       3.3),
 ('s05_portrait',   5.9333),
 ('s06_odometer',   7.4),
 ('s07_stephen',    8.3333),
 ('s08_exhume',     9.5333),
 ('s09_enthroned',  10.8667),
 ('s10_trial',      14.7667),
 ('s11_deacon',     16.5333),
 ('s12_charges',    18.4667),
 ('s13_porto',      20.7),
 ('s14_law',        23.7),
 ('s15_guilty',     26.2),
 ('s16_hand',       29.9333),
 ('s17_cut',        32.3667),
 ('s18_grave',      33.5),
 ('s19_tiber',      35.0333),
 ('s20_monk',       36.9),
 ('s21_collapse',   39.7333),
 ('s22_outrage',    43.5),
 ('s23_prison',     45.2),
 ('s24_reburial',   48.9333),
 ('s25_banned',     52.7333),
 ('s25b_legacy',    s25b_cut),
 ('s26_end',        s26_cut),
]
shots = []
for i, (name, at) in enumerate(SH):
    b_t = SH[i + 1][1] if i + 1 < len(SH) else TOTAL
    shots.append({'name': name, 'a': round(at, 4), 'b': round(b_t, 4)})

# ---------------- 3. Named beats (ALL snapped to TRUE SenseVoice acoustic timestamps!) ----------------
B = {
 'they_did': w_on('p02', 'did'), 'year_897': w_on('p03', '897'),
 'formosus': w_on('p04', 'Formosus'), 'nine_months': w_on('p04', 'nine'),
 'stephen': w_on('p05', 'Stephen'), 'dug_up': w_on('p05', 'dug'),
 'chroniclers': w_on('p06', 'Chroniclers'), 'lateran': w_on('p06', 'Lateran'),
 'portal': shots[9]['a'] - 10 / FPS,
 'trial': w_on('p07', 'trial'), 'began': w_on('p07', 'began'),
 'deacon': w_on('p08', 'deacon'),
 'perjury': w_on('p09', 'perjury'), 'rome': w_on('p09', 'Rome'), 'porto': w_on('p09', 'Porto'),
 'forbade': w_on('p10', 'forbade'),
 'guilty': w_on('p11', 'Guilty'), 'annulled': w_on('p12', 'annulled'),
 'fingers': w_on('p13', 'fingers'), 'cut_off': w_on('p13', 'cut'),
 'grave': w_on('p14', 'grave'), 'thrown': w_on('p14', 'thrown'), 'tiber': w_on('p14', 'Tiber'),
 'legend': w_on('p15', 'Legend'), 'monk': w_on('p15', 'monk'),
 'disputed': w_on('p16', 'Some'), 'collapsed': w_on('p16', 'collapsed'),
 'rome_out': w_on('p17', 'Rome'), 'outraged': w_on('p17', 'outraged'),
 'deposed': w_on('p18', 'deposed'), 'jailed': w_on('p18', 'jailed'),
 'strangled': w_on('p18', 'strangled'), 'summer': w_on('p18', 'summer'),
 'theodore': w_on('p19', 'Theodore'), 'reburied': w_on('p19', 'reburied'), 'peters': w_on('p19', "Peter's"),
 'john': w_on('p20', 'John'), 'banned': w_on('p20', 'banned'), 'dead': w_on('p20', 'dead'),
 'erased': w_on('p20b', 'erased'), 'cadaver_synod': w_on('p20b', 'Cadaver'),
 'collapse_box': s26_cut,
 'follow': w_on('p21', 'Follow'), 'wicked': w_on('p21', 'Wicked'), 'for_more': w_on('p21', 'for'),
 'vo_end': P['p21']['b'],
}
B = {k: round(fr(v), 4) for k, v in B.items()}

# ---------------- 4. Captions with TRUE SenseVoice acoustic word timings ----------------
SKIP = {('p01', 0), ('p01', 1), ('p01', 2), ('p02', 0), ('p03', 0), ('p03', 1), ('p11', 0), ('p21', 0), ('p21', 1), ('p21', 2)}
EMPH_GOLD = {'Formosus', 'Stephen', 'Lateran', 'deacon', 'Rome', 'Porto', 'Tiber', 'monk', 'Theodore', "Peter's", 'John', 'months', 'corpse', 'Cadaver', 'Synod'}
EMPH_RED  = {'dug', 'perjury', 'forbade', 'annulled', 'fingers', 'cut', 'grave', 'collapsed', 'outraged', 'strangled', 'banned', 'dead', 'erased'}

caps = []
n = 0
for p in V['phrases']:
    for ci, ch in enumerate(p['chunks']):
        if (p['id'], ci) in SKIP:
            continue
        ws_out = []
        for w in ch['words']:
            core = re.sub(r"[^A-Za-z0-9']", '', w['w'])
            em = 'gold' if core in EMPH_GOLD else 'red' if core in EMPH_RED else None
            ws_out.append({'w': w['w'], 'a': round(w['a'], 4), 'b': round(w['b'], 4), 'emph': em})
        caps.append({
            'text': ch['text'],
            'a': round(ch['a'], 4),
            'b': round(ch['b'], 4),
            'n': n,
            'id': f"{p['id']}.{ci}",
            'words': ws_out,
        })
        n += 1

T = {
    'fps': FPS, 'W': 1080, 'H': 1920, 'total': TOTAL,
    'shots': shots, 'beats': B, 'captions': caps,
    'vo': {'file': 'audio/vo.wav', 'dur': V['dur']},
    'titleWords': {
        'p01': ALIGNED['p01'],
        'p02': ALIGNED['p02'],
        'p03': ALIGNED['p03'],
        'p11': ALIGNED['p11'],
        'p21': ALIGNED['p21'],
    },
}
os.makedirs(H + '/scenes/lib', exist_ok=True)
json.dump(T, open(H + '/scenes/lib/timeline.json', 'w'), indent=1)
open(H + '/scenes/lib/timeline.js', 'w').write('window.TL=' + json.dumps(T) + ';\n')
print(f'SenseVoice aligned! TOTAL={TOTAL:.2f}s ({round(TOTAL*FPS)}f) | shots={len(shots)} | captions={len(caps)}')
for s in shots[-4:]:
    print(f"  {s['name']:15s} {s['a']:6.2f}-{s['b']:6.2f} (f{round(s['a']*FPS)}..f{round(s['b']*FPS)})")
print('Sample aligned word beats:')
for pid in ['p01', 'p04', 'p06', 'p09', 'p13', 'p20', 'p20b', 'p21']:
    ws = ' '.join(f"{w['w']}@{w['a']:.2f}" for w in ALIGNED[pid])
    print(f"  {pid}: {ws}")

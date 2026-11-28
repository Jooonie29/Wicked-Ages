#!/usr/bin/env python3
# Dancing Plague Short (#2): true SenseVoice word alignment of every audio/vo/pNN.wav.
# Alignment code copied verbatim from V1 build_timeline.py (section 1). Writes audio/words.json and scenes/lib/words.js.
# Run with /Users/jhunlytapaya/rea-video/.venv/bin/python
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

# ---------------- 2. Output: per-phrase chunks and words, in seconds and 30-fps frames ----------------
F = lambda t: int(round(t * FPS))
Wout = {'fps': FPS, 'dur': V['dur'], 'frames': F(V['dur']), 'phrases': []}
for p in V['phrases']:
    ws = ALIGNED[p['id']]
    Wout['phrases'].append({'id': p['id'], 'text': p['text'], 'a': p['a'], 'b': p['b'], 'fa': F(ws[0]['a']), 'fb': F(p['b']),
        'chunks': [{'text': c['text'], 'a': c['a'], 'b': c['b'], 'fa': F(c['a'])} for c in p['chunks']], 'words': ws})
json.dump(Wout, open(H + '/audio/words.json', 'w'), indent=1)
os.makedirs(H + '/scenes/lib', exist_ok=True)
open(H + '/scenes/lib/words.js', 'w').write('window.WORDS=' + json.dumps(Wout) + ';\n')
for p in Wout['phrases']:
    print(f"{p['id']} f{p['fa']:4d}-{p['fb']:4d}  " + ' | '.join(f"{c['fa']}:{c['text']}" for c in p['chunks']))
print('VO frames', Wout['frames'])

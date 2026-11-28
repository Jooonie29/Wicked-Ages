#!/usr/bin/env python3
# Beijing Explosion Short (#3, Wanggongchang 1626) — voiceover build.
# usage: AUDITION=p03,p17 python3 vo_build.py -> audition only those lines (no full mix)
#        python3 vo_build.py                   -> audio/vo/pNN.wav, audio/vo.wav (-15 LUFS),
#                                                 audio/vo_timing.json + scenes/lib/vo_timing.js
# Every FameSpeak take is cached by sha1(voice|say|retake) in audio/vo/cache/, so rebuilds pay 0 for unchanged lines.
# API key is read at runtime from ~/.config/famespeak/key and never printed or written.
import json, os, re, subprocess, hashlib, time, shutil, uuid, urllib.request, urllib.error

H = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(H)
VOICE = 'tZssYepgGaQmegsMEXjK'      # Wicked Ages channel voice
LEAD = 0.25                         # silence before the first word
GAPK = float(os.environ.get('GAPK', '0.36'))
GAP_FIXED = {'p20': 0.70}           # caption exit + 18 f boxcollapse clearance before dry CTA
INNER = {'p20': 0.34}               # keep bookend beat crisp
INNER_DEFAULT = 0.24

# (id, text_shown, caption_chunks, gap_after_s, optional_spoken_form)
S = [
 ('p01', 'Could one unknown blast shatter an imperial capital?', ['Could one unknown blast', 'shatter an imperial', 'capital?'], 0.16),
 ('p02', 'It did.', ['It', 'did.'], 0.34),
 ('p03', 'May 30, 1626. Beijing.', ['May 30,', '1626.', 'Beijing.'], 0.32, 'May thirtieth, sixteen twenty-six. Beijing.'),
 ('p04', 'The sky was bright and calm.', ['The sky was', 'bright and calm.'], 0.16),
 ('p05', 'Then a roar rolled toward the imperial gunpowder armory.', ['Then a roar', 'rolled toward', 'the imperial gunpowder armory.'], 0.14),
 ('p06', 'A blinding flash split the air.', ['A blinding flash', 'split the air.'], 0.22),
 ('p07', 'Daylight turned pitch black.', ['Daylight', 'turned pitch black.'], 0.18),
 ('p08', 'A court gazette described a towering black cloud above the ruins.', ['A court gazette', 'described a towering black cloud', 'above the ruins.'], 0.22),
 ('p09', 'Two square kilometers were flattened.', ['Two square kilometers', 'were flattened.'], 0.20),
 ('p10', 'Accounts say a stone lion flew past the city gate.', ['Accounts say', 'a stone lion', 'flew past', 'the city gate.'], 0.24),
 ('p11', 'Stranger still, accounts note almost no fire.', ['Stranger still,', 'accounts note', 'almost no fire.'], 0.18),
 ('p12', 'The shockwave left victims stripped of clothes.', ['The shockwave', 'left victims', 'stripped of clothes.'], 0.18),
 ('p13', 'Miles away, robes hung from trees in the Western Hills.', ['Miles away,', 'robes hung from trees', 'in the Western Hills.'], 0.32),
 ('p14', 'Inside the Forbidden City, the emperor fled his hall.', ['Inside the Forbidden City,', 'the emperor', 'fled his hall.'], 0.20),
 ('p15', 'His infant heir did not survive.', ['His infant heir', 'did not survive.'], 0.34),
 ('p16', 'Court records listed five hundred. Later accounts said twenty thousand.', ['Court records', 'listed five hundred.', 'Later accounts', 'said twenty thousand.'], 0.22),
 ('p17', 'Emperor Tianqi issued a public apology.', ['Emperor Tianqi', 'issued a', 'public apology.'], 0.34),
 ('p18', 'Most historians blame a gunpowder accident.', ['Most historians', 'blame a', 'gunpowder accident.'], 0.18),
 ('p19', 'Yet the eerie blast still fuels theories: a meteor, or gas.', ['Yet the eerie blast', 'still fuels theories:', 'a meteor,', 'or gas.'], 0.42),
 ('p20', 'Four centuries later, the smoke has cleared. The cause never did.', ['Four centuries later,', 'the smoke has cleared.', 'The cause', 'never did.'], 0.72),
 ('p21', 'Follow Wicked Ages for more.', ['Follow', 'Wicked Ages', 'for more.'], 0.0),
]

CHAIN = ("aresample=48000,"
         "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,"
         "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,afade=t=in:d=0.03,areverse,afade=t=in:d=0.01,"
         "highpass=f=125,equalizer=f=220:t=q:w=1:g=1.5,highshelf=f=6000:g=-2,"
         "deesser=i=0.4:m=0.5:f=0.5,"
         "acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=2")

dur = lambda f: float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode())
LINE_LUFS = -18.0


def lufs(f):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[0-9.]+) LUFS', e)[-1])


def squeeze(wav, cap, thr_db=-40.0):
    import numpy as np, wave
    with wave.open(wav) as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    hop = int(sr * 0.01)
    n = len(x) // hop
    rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    quiet = 20 * np.log10(rms) < thr_db
    runs = []
    i = 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            if i > 0 and j < n and (j - i) * hop > cap * sr:
                runs.append((i * hop, j * hop))
            i = j
        else:
            i += 1
    if not runs:
        return 0.0
    f = int(sr * 0.015)
    out = []
    last = 0
    cut = 0
    for a, b in runs:
        keep = int(cap * sr)
        m0 = a + keep // 2
        m1 = b - (keep - keep // 2)
        seg = x[last:m0].copy()
        seg[-f:] *= np.linspace(1, 0, f)
        out.append(seg)
        last = m1
        cut += (m1 - m0) / sr
    seg = x[last:].copy()
    seg[:f] *= np.linspace(0, 1, f)
    out.append(seg)
    y = (np.clip(np.concatenate(out), -1, 1) * 32767).astype(np.int16)
    with wave.open(wav, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(y.tobytes())
    return cut


def run(*a):
    subprocess.run(a, check=True)


def weight(w):
    return len(re.sub(r'[^A-Za-z0-9]', '', w)) + 2 + (3 if re.search(r'[.,:;!?]$', w) else 0)


def _key():
    return open(os.path.expanduser('~/.config/famespeak/key'), encoding='utf-8').read().strip()


BASE = 'https://famespeak.online/api/v1'


def _req(m, path, body=None, raw=False):
    h = {'Authorization': 'Bearer ' + _key(), 'Content-Type': 'application/json', 'User-Agent': 'reel-builder/1.0'}
    if m == 'POST':
        h['Idempotency-Key'] = str(uuid.uuid4())
    for i in range(40):
        r = urllib.request.Request(BASE + path, data=json.dumps(body).encode() if body is not None else None, headers=h, method=m)
        try:
            with urllib.request.urlopen(r, timeout=60) as f:
                d = f.read()
                return (d, f.headers.get('Content-Type')) if raw else json.loads(d)
        except urllib.error.HTTPError as e:
            b = e.read().decode(errors='replace')[:300]
            if e.code in (403, 429) and ('oncurren' in b or 'rate' in b.lower()):
                time.sleep(float(e.headers.get('Retry-After') or 5))
                continue
            if e.code >= 500 and i < 5:
                time.sleep(3)
                continue
            raise SystemExit(f'FameSpeak {m} {path.split("/")[1]} -> HTTP {e.code} {b[:160]}')
        except urllib.error.URLError:
            if i < 5:
                time.sleep(3)
                continue
            raise
    raise SystemExit('FameSpeak: gave up')


def synth(pid, say, rt=0):
    os.makedirs(H + '/vo/cache', exist_ok=True)
    h = hashlib.sha1(f'{VOICE}|{say}'.encode() + (f'|{rt}'.encode() if rt else b'')).hexdigest()
    mp3 = f'{H}/vo/cache/{h}.mp3'
    if os.path.exists(mp3) and os.path.getsize(mp3) > 1000:
        return mp3, 0
    print(f'  synth {pid}: {say!r}', flush=True)
    g = _req('POST', '/eleven-labs/generations', {'voiceId': VOICE, 'language': 'en', 'text': say})
    gid = g.get('id') or g.get('generationId')
    t0 = time.time()
    while True:
        s = _req('GET', '/voice-clone/generations/' + gid)
        st = str(s.get('status', '')).upper()
        if st in ('COMPLETED', 'FAILED'):
            break
        if time.time() - t0 > 180:
            raise SystemExit(f'{pid}: timed out')
        time.sleep(1.5)
    if st != 'COMPLETED':
        raise SystemExit(f'{pid}: generation failed: {s.get("error") or s.get("code")}')
    d, ct = _req('GET', '/voice-clone/generations/' + gid + '/audio', raw=True)
    if not d or len(d) < 1000:
        raise SystemExit(f'{pid}: empty audio')
    open(mp3 + '.tmp', 'wb').write(d)
    os.replace(mp3 + '.tmp', mp3)
    json.dump({'id': gid, 'cost': g.get('cost'), 'say': say}, open(mp3[:-4] + '.json', 'w'))
    return mp3, g.get('cost') or 0


def main():
    retakes = json.load(open(H + '/vo/retakes.json')) if os.path.exists(H + '/vo/retakes.json') else {}
    t = LEAD
    out = []
    spent = 0
    ins = []
    fc = ''
    for n, row in enumerate(S):
        pid, text, chunks, gap = row[:4]
        say = row[4] if len(row) > 4 else text
        mp3, c = synth(pid, say, retakes.get(pid, 0))
        spent += c
        wav = f'{H}/vo/{pid}.wav'
        run('ffmpeg', '-v', 'error', '-y', '-i', mp3, '-af', CHAIN, '-ar', '48000', '-ac', '1', wav)
        g = LINE_LUFS - lufs(wav)
        if abs(g) > 0.3:
            run('ffmpeg', '-v', 'error', '-y', '-i', mp3, '-af', CHAIN + f',volume={g:.2f}dB', '-ar', '48000', '-ac', '1', wav)
        squeeze(wav, INNER.get(pid, INNER_DEFAULT))
        d = dur(wav)
        words = [w for ch in chunks for w in ch.split()]
        W = [weight(w) for w in words]
        tot = sum(W)
        est = []
        acc = 0
        for x in W:
            est.append(acc / tot * d)
            acc += x
        log = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'silencedetect=n=-38dB:d=0.05', '-f', 'null', '-'], capture_output=True, text=True).stderr
        gs = [(float(a), float(b)) for a, b in zip(re.findall(r'silence_start: ([0-9.]+)', log), re.findall(r'silence_end: ([0-9.]+)', log))]
        cs = []
        k = 0
        for ch in chunks:
            a = est[k]
            if k > 0 and re.search(r'[.,:;!?]$', words[k - 1]):
                cand = [(abs(a - (x + y) / 2), y) for x, y in gs if x > 0.05 and y < d - 0.05 and abs(a - (x + y) / 2) < 0.4]
                if cand:
                    a = min(cand)[1]
            cs.append({'text': ch, 'a': round(t + a, 3)})
            k += len(ch.split())
        for j, ch in enumerate(cs):
            ch['b'] = cs[j + 1]['a'] if j + 1 < len(cs) else round(t + d, 3)
        out.append({'id': pid, 'text': text, 'a': round(t, 3), 'b': round(t + d, 3), 'chunks': cs})
        ins += ['-i', wav]
        fc += f'[{n}]adelay={int(round(t * 1000))}:all=1[v{n}];'
        t += d + GAP_FIXED.get(pid, gap * GAPK)
    D = round(t + 0.3, 3)
    fc += ''.join(f'[v{n}]' for n in range(len(S))) + f'amix=inputs={len(S)}:normalize=0,apad=whole_dur={D}[m];[m]loudnorm=I=-15:TP=-1.5:LRA=7[o]'
    run('ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', fc, '-map', '[o]', '-t', str(D), '-ar', '48000', '-ac', '1', H + '/vo.wav')
    V = {'voice': 'elevenlabs:' + VOICE, 'dur': D, 'phrases': out}
    json.dump(V, open(H + '/vo_timing.json', 'w'), indent=1)
    os.makedirs(ROOT + '/scenes/lib', exist_ok=True)
    open(ROOT + '/scenes/lib/vo_timing.js', 'w').write('window.VO=' + json.dumps(V) + ';\n')
    print('credits spent this build:', spent, '| total', D, 's')
    for p in out:
        print(f"{p['id']} {p['a']:6.2f}-{p['b']:6.2f}  {p['text']}")


def audition(ids):
    rows = {r[0]: r for r in S}
    spent = 0
    os.makedirs(H + '/vo/audition', exist_ok=True)
    for pid in ids:
        row = rows[pid]
        say = row[4] if len(row) > 4 else row[1]
        mp3, c = synth(pid, say)
        spent += c
        wav = f'{H}/vo/audition/{pid}.wav'
        run('ffmpeg', '-v', 'error', '-y', '-i', mp3, '-af', CHAIN + ',loudnorm=I=-15:TP=-1.5:LRA=7', '-ar', '48000', '-ac', '1', wav)
        print(f'{pid} {dur(wav):5.2f}s  credits {c}  {say!r}')
    print('credits spent this audition:', spent)


if __name__ == '__main__':
    if os.environ.get('AUDITION'):
        audition(os.environ['AUDITION'].split(','))
    else:
        main()

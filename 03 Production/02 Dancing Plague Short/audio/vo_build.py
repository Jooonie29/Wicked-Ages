#!/usr/bin/env python3
# Dancing Plague Short (#2) — voiceover build (copied from Video 1, script swapped).
# usage: AUDITION=p03,p05 python3 vo_build.py -> only those lines, processed to audio/vo/audition/pNN.wav (no mix)
#        python3 vo_build.py          -> audio/vo/pNN.wav, audio/vo.wav (-15 LUFS, chain per STYLE_PLAYBOOK §6.1),
#                                        audio/vo_timing.json + scenes/lib/vo_timing.js (phrase and caption-chunk times)
# Every FameSpeak take is cached by sha1(voice|say|retake) in audio/vo/cache/, so a rebuild only pays for changed lines.
# The API key is read at runtime from ~/.config/famespeak/key and never printed or written.
import json, os, re, subprocess, hashlib, time, shutil, uuid, urllib.request, urllib.error
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(H)
VOICE = 'tZssYepgGaQmegsMEXjK'      # chosen by the user 2026-11-25
LEAD = 0.25                          # silence before the first word
GAPK = float(os.environ.get('GAPK', '0.6'))   # 2026-11-27 user: "tighten the pauses" (was 1.0, 67.5 s)
GAP_FIXED = {'p23': 0.70}             # gap kept as-is (seconds): caption exit + 18 f boxcollapse before the CTA
INNER = {'p23': 0.50}                 # max pause inside a line (s); default below keeps the bookend beat a little longer
INNER_DEFAULT = 0.38


# id, text (shown), caption chunks, gap after (s), optional say (spoken form)
S = [
 ('p01', 'Could dancing become a plague?', ['Could dancing', 'become a', 'plague?'], 0.15),
 ('p02', 'It did.', ['It', 'did.'], 0.30),
 ('p03', 'July, 1518. Strasbourg.', ['July,', '1518.', 'Strasbourg.'], 0.30, 'July, fifteen eighteen. Strasbourg.'),
 ('p04', 'A woman stepped into the street and began to dance.', ['A woman', 'stepped into the street', 'and began', 'to dance.'], 0.15),
 ('p05', 'Later accounts call her Frau Troffea.', ['Later accounts', 'call her', 'Frau Troffea.'], 0.15),
 ('p06', 'She danced for days.', ['She danced', 'for days.'], 0.20),
 ('p07', 'Soon, dozens joined her.', ['Soon,', 'dozens', 'joined her.'], 0.12),
 ('p08', 'Some accounts say four hundred.', ['Some accounts say', 'four hundred.'], 0.40),
 ('p09', 'Doctors blamed hot blood.', ['Doctors blamed', 'hot blood.'], 0.12),
 ('p10', 'So the council gave them guildhalls.', ['So the council', 'gave them', 'guildhalls.'], 0.12),
 ('p11', 'Chroniclers say it built a stage and hired musicians to keep them dancing.', ['Chroniclers say', 'it built a stage', 'and hired', 'musicians', 'to keep them', 'dancing.'], 0.35),
 ('p12', 'Historians say it backfired.', ['Historians say', 'it backfired.'], 0.12),
 ('p13', 'The dancing spread.', ['The dancing', 'spread.'], 0.45),
 ('p14', 'So the council reversed course.', ['So the council', 'reversed', 'course.'], 0.12),
 ('p15', 'Public dancing and music were banned.', ['Public dancing', 'and music', 'were banned.'], 0.40),
 ('p16', "The worst cases went by wagon to Saint Vitus's shrine at Saverne.", ['The worst cases', 'went by wagon', "to Saint Vitus's shrine", 'at Saverne.'], 0.18),
 ('p17', 'Chroniclers say they were given red shoes and little crosses.', ['Chroniclers say', 'they were given', 'red shoes', 'and little', 'crosses.'], 0.30),
 ('p18', 'By September, it faded.', ['By September,', 'it faded.'], 0.50),
 ('p19', 'Later accounts say some danced to death.', ['Later accounts say', 'some danced', 'to death.'], 0.12),
 ('p20', 'No record from that year confirms it.', ['No record', 'from that year', 'confirms it.'], 0.40),
 ('p21', "Historian John Waller points to mass stress: famine, disease, and fear of Saint Vitus's curse.", ['Historian', 'John Waller', 'points to', 'mass stress:', 'famine,', 'disease,', 'and fear of', "Saint Vitus's curse."], 0.12),
 ('p22', 'Ergot poisoning is doubted.', ['Ergot poisoning', 'is doubted.'], 0.55),
 ('p23', 'Perhaps dancing was never the disease. Fear was.', ['Perhaps dancing', 'was never', 'the disease.', 'Fear was.'], 0.80),
 ('p24', 'Follow Wicked Ages for more.', ['Follow', 'Wicked Ages', 'for more.'], 0.0),
]

# §6.1 chain: trim, HP 125, gentle -3 dB/oct-ish tilt (low shelf up / high shelf down), de-ess, 3:1 comp
CHAIN = ("aresample=48000,"
         "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,"
         "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,afade=t=in:d=0.03,areverse,afade=t=in:d=0.01,"
         "highpass=f=125,equalizer=f=220:t=q:w=1:g=1.5,highshelf=f=6000:g=-2,"
         "deesser=i=0.4:m=0.5:f=0.5,"
         "acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=2")
dur = lambda f: float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode())
LINE_LUFS = -18.0                    # every processed line is matched to this before the mix
def lufs(f):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[0-9.]+) LUFS', e)[-1])
def squeeze(wav, cap, thr_db=-40.0):
    """Shorten every pause inside a line that is longer than `cap` s down to `cap` (cut from its middle, 15 ms fades)."""
    import numpy as np, wave
    with wave.open(wav) as w: sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    hop = int(sr * 0.01); n = len(x) // hop
    rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12); quiet = 20 * np.log10(rms) < thr_db
    runs = []; i = 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]: j += 1
            if i > 0 and j < n and (j - i) * hop > cap * sr: runs.append((i * hop, j * hop))
            i = j
        else: i += 1
    if not runs: return 0.0
    f = int(sr * 0.015); out = []; last = 0; cut = 0
    for a, b in runs:
        keep = int(cap * sr); m0 = a + keep // 2; m1 = b - (keep - keep // 2)
        seg = x[last:m0].copy(); seg[-f:] *= np.linspace(1, 0, f); out.append(seg)
        last = m1; cut += (m1 - m0) / sr
    seg = x[last:].copy(); seg[:f] *= np.linspace(0, 1, f); out.append(seg)
    y = (np.clip(np.concatenate(out), -1, 1) * 32767).astype(np.int16)
    with wave.open(wav, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(y.tobytes())
    return cut
def run(*a): subprocess.run(a, check=True)
def weight(w): return len(re.sub(r'[^A-Za-z0-9]', '', w)) + 2 + (3 if re.search(r'[.,:;!?]$', w) else 0)

def _key(): return open(os.path.expanduser('~/.config/famespeak/key'), encoding='utf-8').read().strip()
BASE = 'https://famespeak.online/api/v1'
def _req(m, path, body=None, raw=False):
    h = {'Authorization': 'Bearer ' + _key(), 'Content-Type': 'application/json', 'User-Agent': 'reel-builder/1.0'}
    if m == 'POST': h['Idempotency-Key'] = str(uuid.uuid4())
    for i in range(40):
        r = urllib.request.Request(BASE + path, data=json.dumps(body).encode() if body is not None else None, headers=h, method=m)
        try:
            with urllib.request.urlopen(r, timeout=60) as f:
                d = f.read(); return (d, f.headers.get('Content-Type')) if raw else json.loads(d)
        except urllib.error.HTTPError as e:
            b = e.read().decode(errors='replace')[:300]
            if e.code in (403, 429) and ('oncurren' in b or 'rate' in b.lower()):
                time.sleep(float(e.headers.get('Retry-After') or 5)); continue
            if e.code >= 500 and i < 5: time.sleep(3); continue
            raise SystemExit(f'FameSpeak {m} {path.split("/")[1]} -> HTTP {e.code} {b[:160]}')
        except urllib.error.URLError:
            if i < 5: time.sleep(3); continue
            raise
    raise SystemExit('FameSpeak: gave up')

def synth(pid, say, rt=0):
    os.makedirs(H + '/vo/cache', exist_ok=True)
    h = hashlib.sha1(f'{VOICE}|{say}'.encode() + (f'|{rt}'.encode() if rt else b'')).hexdigest()
    mp3 = f'{H}/vo/cache/{h}.mp3'
    if os.path.exists(mp3) and os.path.getsize(mp3) > 1000: return mp3, 0
    print(f'  synth {pid}: {say!r}', flush=True)
    g = _req('POST', '/eleven-labs/generations', {'voiceId': VOICE, 'language': 'en', 'text': say})
    gid = g.get('id') or g.get('generationId'); t0 = time.time()
    while True:
        s = _req('GET', '/voice-clone/generations/' + gid); st = str(s.get('status', '')).upper()
        if st in ('COMPLETED', 'FAILED'): break
        if time.time() - t0 > 180: raise SystemExit(f'{pid}: timed out')
        time.sleep(1.5)
    if st != 'COMPLETED': raise SystemExit(f'{pid}: generation failed: {s.get("error") or s.get("code")}')
    d, ct = _req('GET', '/voice-clone/generations/' + gid + '/audio', raw=True)
    if not d or len(d) < 1000: raise SystemExit(f'{pid}: empty audio')
    open(mp3 + '.tmp', 'wb').write(d); os.replace(mp3 + '.tmp', mp3)
    json.dump({'id': gid, 'cost': g.get('cost'), 'say': say}, open(mp3[:-4] + '.json', 'w'))
    return mp3, g.get('cost') or 0

def main():
    retakes = json.load(open(H + '/vo/retakes.json')) if os.path.exists(H + '/vo/retakes.json') else {}
    t = LEAD; out = []; spent = 0; ins = []; fc = ''
    for n, row in enumerate(S):
        pid, text, chunks, gap = row[:4]; say = row[4] if len(row) > 4 else text
        mp3, c = synth(pid, say, retakes.get(pid, 0)); spent += c
        wav = f'{H}/vo/{pid}.wav'
        run('ffmpeg', '-v', 'error', '-y', '-i', mp3, '-af', CHAIN, '-ar', '48000', '-ac', '1', wav)
        g = LINE_LUFS - lufs(wav)          # per-line level match so no take sits quieter than the rest
        if abs(g) > 0.3:
            run('ffmpeg', '-v', 'error', '-y', '-i', mp3, '-af', CHAIN + f',volume={g:.2f}dB', '-ar', '48000', '-ac', '1', wav)
        squeeze(wav, INNER.get(pid, INNER_DEFAULT))
        d = dur(wav)
        # chunk onsets: spread by word weight, then snap chunk starts that follow punctuation to measured pauses
        words = [w for ch in chunks for w in ch.split()]; W = [weight(w) for w in words]; tot = sum(W)
        est = []; acc = 0
        for x in W: est.append(acc / tot * d); acc += x
        log = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'silencedetect=n=-38dB:d=0.05', '-f', 'null', '-'], capture_output=True, text=True).stderr
        gs = [(float(a), float(b)) for a, b in zip(re.findall(r'silence_start: ([0-9.]+)', log), re.findall(r'silence_end: ([0-9.]+)', log))]
        cs = []; k = 0
        for ch in chunks:
            a = est[k]
            if k > 0 and re.search(r'[.,:;!?]$', words[k - 1]):
                cand = [(abs(a - (x + y) / 2), y) for x, y in gs if x > 0.05 and y < d - 0.05 and abs(a - (x + y) / 2) < 0.4]
                if cand: a = min(cand)[1]
            cs.append({'text': ch, 'a': round(t + a, 3)}); k += len(ch.split())
        for j, ch in enumerate(cs): ch['b'] = cs[j + 1]['a'] if j + 1 < len(cs) else round(t + d, 3)
        out.append({'id': pid, 'text': text, 'a': round(t, 3), 'b': round(t + d, 3), 'chunks': cs})
        ins += ['-i', wav]; fc += f'[{n}]adelay={int(round(t * 1000))}:all=1[v{n}];'
        t += d + GAP_FIXED.get(pid, gap * GAPK)
    D = round(t + 0.3, 3)
    fc += ''.join(f'[v{n}]' for n in range(len(S))) + f'amix=inputs={len(S)}:normalize=0,apad=whole_dur={D}[m];[m]loudnorm=I=-15:TP=-1.5:LRA=7[o]'
    run('ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', fc, '-map', '[o]', '-t', str(D), '-ar', '48000', '-ac', '1', H + '/vo.wav')
    V = {'voice': 'elevenlabs:' + VOICE, 'dur': D, 'phrases': out}
    json.dump(V, open(H + '/vo_timing.json', 'w'), indent=1)
    os.makedirs(ROOT + '/scenes/lib', exist_ok=True)
    open(ROOT + '/scenes/lib/vo_timing.js', 'w').write('window.VO=' + json.dumps(V) + ';\n')
    print('credits spent this build:', spent, '| total', D, 's')
    for p in out: print(f"{p['id']} {p['a']:6.2f}-{p['b']:6.2f}  {p['text']}")

def audition(ids):
    rows = {r[0]: r for r in S}; spent = 0
    os.makedirs(H + '/vo/audition', exist_ok=True)
    for pid in ids:
        row = rows[pid]; say = row[4] if len(row) > 4 else row[1]
        mp3, c = synth(pid, say); spent += c
        wav = f'{H}/vo/audition/{pid}.wav'
        run('ffmpeg', '-v', 'error', '-y', '-i', mp3, '-af', CHAIN + ',loudnorm=I=-15:TP=-1.5:LRA=7', '-ar', '48000', '-ac', '1', wav)
        print(f'{pid} {dur(wav):5.2f}s  credits {c}  {say!r}')
    print('credits spent this audition:', spent)

if __name__ == '__main__':
    if os.environ.get('AUDITION'): audition(os.environ['AUDITION'].split(','))
    else: main()


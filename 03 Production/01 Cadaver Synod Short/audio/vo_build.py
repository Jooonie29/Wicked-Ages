#!/usr/bin/env python3
# Cadaver Synod Short — voiceover build.
# usage: python3 vo_build.py          -> audio/vo/pNN.wav, audio/vo.wav (-15 LUFS, chain per STYLE_PLAYBOOK §6.1),
#                                        audio/vo_timing.json + scenes/lib/vo_timing.js (phrase and caption-chunk times)
# Every FameSpeak take is cached by sha1(voice|say|retake) in audio/vo/cache/, so a rebuild only pays for changed lines.
# The API key is read at runtime from ~/.config/famespeak/key and never printed or written.
import json, os, re, subprocess, hashlib, time, shutil, uuid, urllib.request, urllib.error
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(H)
VOICE = 'tZssYepgGaQmegsMEXjK'      # chosen by the user 2026-11-25
LEAD = 0.25                          # silence before the first word
GAPK = float(os.environ.get('GAPK', '1'))

# id, text (shown), caption chunks, gap after (s), optional say (spoken form)
S = [
 ('p01', 'Could you put a dead pope on trial?', ['Could you put', 'a dead pope', 'on trial?'], 0.12),
 ('p02', 'They did.', ['They did.'], 0.30),
 ('p03', 'January, 897.', ['January,', '897.'], 0.30, 'January, eight ninety-seven.'),
 ('p04', 'Pope Formosus had been dead nine months.', ['Pope Formosus', 'had been dead', 'nine months.'], 0.18),
 ('p05', 'Pope Stephen the Sixth ordered him dug up.', ['Pope Stephen', 'the Sixth', 'ordered him', 'dug up.'], 0.20),
 ('p06', 'Chroniclers say the corpse was robed and enthroned in the Lateran.', ['Chroniclers say', 'the corpse was robed', 'and enthroned', 'in the Lateran.'], 0.30),
 ('p07', 'Then the trial began.', ['Then the trial', 'began.'], 0.35),
 ('p08', 'A deacon spoke for the corpse.', ['A deacon', 'spoke for', 'the corpse.'], 0.20),
 ('p09', 'The charges: perjury, and ruling Rome while still bishop of Porto.', ['The charges:', 'perjury,', 'and ruling Rome', 'while still', 'bishop of Porto.'], 0.18),
 ('p10', 'Church law forbade switching sees.', ['Church law', 'forbade', 'switching sees.'], 0.25),
 ('p11', 'Guilty.', ['Guilty.'], 0.30),
 ('p12', 'His acts and ordinations were annulled.', ['His acts', 'and ordinations', 'were annulled.'], 0.22),
 ('p13', 'The three blessing fingers of his right hand were cut off.', ['The three blessing', 'fingers', 'of his right hand', 'were cut off.'], 0.25),
 ('p14', 'Buried in a common grave, then thrown into the Tiber.', ['Buried in', 'a common grave,', 'then thrown', 'into the Tiber.'], 0.22),
 ('p15', 'Legend says a monk pulled him from the river.', ['Legend says', 'a monk', 'pulled him', 'from the river.'], 0.22),
 ('p16', 'Some accounts say the Lateran itself then collapsed.', ['Some accounts say', 'the Lateran', 'itself', 'then collapsed.'], 0.80),
 ('p17', 'But Rome was outraged.', ['But Rome', 'was outraged.'], 0.20),
 ('p18', 'Stephen was deposed, jailed, and strangled that summer.', ['Stephen was', 'deposed, jailed,', 'and strangled', 'that summer.'], 0.22),
 ('p19', "Theodore the Second reburied Formosus in Saint Peter's.", ['Theodore the Second', 'reburied Formosus', "in Saint Peter's."], 0.20),
 ('p20', 'John the Ninth banned trials of the dead.', ['John the Ninth', 'banned trials', 'of the dead.'], 0.45),
 ('p20b', 'The verdict was erased, yet history never forgot the Cadaver Synod.', ['The verdict was erased,', 'yet history never forgot', 'the Cadaver Synod.'], 0.75),
 ('p21', 'Follow Wicked Ages for more.', ['Follow', 'Wicked Ages', 'for more.'], 0.0),
]

# §6.1 chain: trim, HP 125, gentle -3 dB/oct-ish tilt (low shelf up / high shelf down), de-ess, 3:1 comp
CHAIN = ("aresample=48000,"
         "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,"
         "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,afade=t=in:d=0.03,areverse,afade=t=in:d=0.01,"
         "highpass=f=125,equalizer=f=220:t=q:w=1:g=1.5,highshelf=f=6000:g=-2,"
         "deesser=i=0.4:m=0.5:f=0.5,"
         "acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=2")
dur = lambda f: float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode())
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
        t += d + gap * GAPK
    D = round(t + 0.3, 3)
    fc += ''.join(f'[v{n}]' for n in range(len(S))) + f'amix=inputs={len(S)}:normalize=0,apad=whole_dur={D}[m];[m]loudnorm=I=-15:TP=-1.5:LRA=7[o]'
    run('ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', fc, '-map', '[o]', '-t', str(D), '-ar', '48000', '-ac', '1', H + '/vo.wav')
    V = {'voice': 'elevenlabs:' + VOICE, 'dur': D, 'phrases': out}
    json.dump(V, open(H + '/vo_timing.json', 'w'), indent=1)
    os.makedirs(ROOT + '/scenes/lib', exist_ok=True)
    open(ROOT + '/scenes/lib/vo_timing.js', 'w').write('window.VO=' + json.dumps(V) + ';\n')
    print('credits spent this build:', spent, '| total', D, 's')
    for p in out: print(f"{p['id']} {p['a']:6.2f}-{p['b']:6.2f}  {p['text']}")

if __name__ == '__main__': main()

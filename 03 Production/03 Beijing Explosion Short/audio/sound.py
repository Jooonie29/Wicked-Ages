#!/usr/bin/env python3
# Short #3 "The 1626 Explosion That Flattened Beijing" (Wanggongchang, 1626) — Stereo BGM & CC0 Foley Mix.
#   - Main BGM: Oak Hill by LVKEHOUSE (48 kHz stereo: audio/bgm/yt_hEJNlA2J1SI.wav),
#     with smooth musical contour, dramatic breath pocket before S6 detonation & on S15 infant heir,
#     -3.2 dB VO sidechain ducking, and smooth 0.80 s release inside Oak Hill's 61.0-61.95 s hushed piano breath
#     right into b23 boxcollapse (f1862..1880) -> 100% DRY CTA!
#   - 100% recorded CC0 Openverse + earshot Foley SFX synced to SenseVoice beats & all inter-set transitions.
#   - Targets: VO -15.3 LUFS, BGM -22.6 LUFS (post-duck), SFX -24.5 LUFS, Full 0.8-sum mix ~ -13.8 LUFS, peak <= -1.00 dBFS.
import json, os, re, subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d, uniform_filter1d

H = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(H)
T = json.load(open(ROOT + '/scenes/lib/timeline.json'))
SR = 48000
FPS = T['fps']
F = 1.0 / FPS
LEN = T['total']
N = int(round(LEN * SR))
B = T['beats']
SH = {s['name']: s['a'] for s in T['shots']}
SD = {s['name']: s['b'] - s['a'] for s in T['shots']}
rng = np.random.default_rng(1626)


# ---------------- DSP helpers ----------------
def ns(d): return max(1, int(round(d * SR)))
def tt(d): return np.arange(ns(d)) / SR
def db(v): return 10.0 ** (v / 20.0)
def norm(x, peak=1.0): m = np.max(np.abs(x)) + 1e-12; return x / m * peak


def filt(x, kind, f, order=2):
    f = np.atleast_1d(f) / (SR / 2.0)
    f = np.clip(f, 1e-4, 0.999)
    return sosfilt(butter(order, f if len(f) > 1 else float(f[0]), btype=kind, output='sos'), x)


lp = lambda x, f, o=2: filt(x, 'lowpass', f, o)
hp = lambda x, f, o=2: filt(x, 'highpass', f, o)
bp = lambda x, a, b, o=2: filt(x, 'bandpass', [a, b], o)


def notch_voice(x, depth_db=-4.5):
    band = bp(x, 1400, 3600, 2)
    return x + band * (db(depth_db) - 1.0)


def fade(x, fi=0.004, fo=0.025):
    x = x.copy()
    a = min(len(x) // 2, int(round(fi * SR)))
    b = min(len(x) // 2, int(round(fo * SR)))
    if a > 1: x[:a] *= np.linspace(0, 1, a)
    if b > 1: x[-b:] *= np.linspace(1, 0, b)
    return x


# ---------------- Universal CC0 sample loader ----------------
_CACHE = {}


def load_raw(name):
    if name in _CACHE:
        return _CACHE[name]
    for ext in ('.wav', '.mp3', ''):
        p = os.path.join(H, 'sfx', name + ext)
        if os.path.isfile(p):
            if p.endswith('.wav'):
                r, x = wavfile.read(p)
                x = x.astype(np.float64)
                if x.ndim > 1: x = x.mean(1)
                if np.max(np.abs(x)) > 1.5: x /= 32768.0
                if r != SR: x = resample_poly(x, SR, r)
            else:
                cmd = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
                raw = subprocess.run(cmd, capture_output=True, check=True).stdout
                x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
            _CACHE[name] = x
            return x
    raise FileNotFoundError(f'Missing CC0 sound: {name}')


def lib(name, trim=0.0, dur=None, lp_hz=None, hp_hz=None, pitch=1.0, fi=0.004, fo=0.03, rev=False, auto_trim=False):
    x = load_raw(name).copy()
    if auto_trim:
        idx = np.where(np.abs(x) > np.max(np.abs(x)) * 0.04)[0]
        if len(idx): x = x[max(0, idx[0] - int(0.004 * SR)):]
    if trim > 0:
        x = x[min(len(x) - 1, int(round(trim * SR))):]
    if pitch != 1.0:
        up = int(round(100 / pitch)); down = 100
        x = resample_poly(x, max(10, up), down)
    if dur is not None:
        L = ns(dur)
        x = x[:L] if len(x) >= L else np.pad(x, (0, L - len(x)))
    if rev: x = x[::-1].copy()
    if hp_hz: x = hp(x, hp_hz, 2)
    if lp_hz: x = lp(x, lp_hz, 2)
    return fade(norm(x), fi, fo)


def loop_bed(name, dur, lp_hz=None, hp_hz=None, carve=False, fi=0.15, fo=0.25):
    x = load_raw(name).copy()
    L = ns(dur)
    if len(x) < L:
        xf = min(int(0.45 * SR), len(x) // 4)
        out = x.copy()
        while len(out) < L:
            a, b = out[-xf:], x[:xf]
            w = np.linspace(0, 1, xf)
            out = np.concatenate([out[:-xf], a * (1 - w) + b * w, x[xf:]])
        x = out[:L]
    else:
        x = x[:L]
    if hp_hz: x = hp(x, hp_hz, 2)
    if lp_hz: x = lp(x, lp_hz, 2)
    if carve: x = notch_voice(x, -5.0)
    return fade(norm(x), fi, fo)


# ---------------- House SFX palette ----------------
def W_LOW(d=0.40):
    a = lib('ov_whoosh_low', dur=d, lp_hz=440, hp_hz=45, fi=0.02, fo=0.05, auto_trim=True)
    b = lib('ov_whoosh_low_strong', dur=d, lp_hz=680, hp_hz=55, fi=0.02, fo=0.05, auto_trim=True)
    return norm(a * 0.65 + b * 0.45)


def W_CARD(d=0.46):
    return lib('ov_card_slide', dur=d, hp_hz=180, lp_hz=6200, fi=0.005, fo=0.04, auto_trim=True)


def W_WHIP(d=0.42):
    a = lib('ov_whoosh_whip', dur=d, hp_hz=90, lp_hz=5400, fi=0.004, fo=0.03, auto_trim=True)
    sub = lib('es_kick_deep', dur=d, lp_hz=140, fi=0.003, fo=0.08, auto_trim=True)
    return norm(a * 0.85 + sub * 0.45)


LABEL_TICK = norm(
    lib('ov_tick_click', dur=0.065, hp_hz=450, lp_hz=4600, fi=0.001, fo=0.015, auto_trim=True) * 0.72 +
    lib('ov_tick_hollow', dur=0.065, hp_hz=280, lp_hz=3000, fi=0.001, fo=0.015, auto_trim=True) * 0.48
)
SUB_THUMP = lib('ov_whump', dur=0.26, lp_hz=180, hp_hz=30, fi=0.002, fo=0.04, auto_trim=True)


def SUB_IMPACT(d=1.6):
    a = lib('es_boom_wide', dur=d, lp_hz=300, fi=0.004, fo=0.22, auto_trim=True)
    b = lib('ov_big_impact', dur=min(d, 1.35), lp_hz=240, fi=0.003, fo=0.16, auto_trim=True)
    y = a.copy(); y[:len(b)] += b * 0.68
    return norm(y)


def MASSIVE_BLAST(d=2.8):
    """Layered recorded CC0 detonation: sub boom + explosive fire-air shock + masonry shatter + deep quake."""
    a = lib('es_boom_wide', dur=d, lp_hz=260, fi=0.002, fo=0.55, auto_trim=True)
    b = lib('ov_big_impact', dur=min(d, 1.8), lp_hz=420, fi=0.002, fo=0.35, auto_trim=True)
    c = lib('es_fire_whoosh', dur=min(d, 1.4), hp_hz=120, lp_hz=2800, fi=0.003, fo=0.30, auto_trim=True)
    r = lib('ov_rock_crash', dur=min(d, 2.2), hp_hz=140, lp_hz=3600, fi=0.012, fo=0.40, auto_trim=True)
    y = a * 0.90
    y[:len(b)] += b * 0.78
    y[:len(c)] += c * 0.56
    i_r = int(0.055 * SR)
    y[i_r:min(len(y), i_r + len(r))] += r[:max(0, min(len(y) - i_r, len(r)))] * 0.65
    return norm(y)


def STAMP_HIT(d=0.48):
    a = lib('es_stamp', dur=d, lp_hz=3800, fi=0.002, fo=0.04, auto_trim=True)
    b = lib('ov_thud_short', dur=min(d, 0.28), lp_hz=260, fi=0.002, fo=0.04, auto_trim=True)
    y = a.copy(); y[:len(b)] += b * 0.80
    return norm(y)


def BELL_TOLL(d=3.8):
    a = lib('ov_church_bell', dur=d, lp_hz=1180, hp_hz=60, pitch=0.82, fi=0.008, fo=0.65, auto_trim=True)
    b = lib('es_church_bell', dur=d, lp_hz=980, hp_hz=50, pitch=0.68, fi=0.010, fo=0.65, auto_trim=True)
    return norm(a * 0.65 + b * 0.55)


def DARK_CHIME(d=2.2, pitch=0.76):
    return lib('es_tubular_bell', dur=d, lp_hz=1280, hp_hz=100, pitch=pitch, fi=0.006, fo=0.55, auto_trim=True)


def IMPLOSION(d=0.44):
    a = lib('es_boom_wide', dur=d, lp_hz=580, rev=True, fi=0.04, fo=0.003, auto_trim=True)
    b = lib('ov_whoosh_air', dur=d, lp_hz=2400, rev=True, fi=0.03, fo=0.003, auto_trim=True)
    return norm(a * 0.75 + b * 0.55)


CLK = lib('es_clock_tick', dur=0.07, hp_hz=500, lp_hz=6200, fi=0.001, fo=0.015, auto_trim=True)
PEN1 = lib('ov_pen_stroke', dur=0.14, hp_hz=800, lp_hz=6200, fi=0.002, fo=0.02, auto_trim=True)

# ---------------- SFX bus ----------------
sfx = np.zeros(N, dtype=np.float64)
send = np.zeros(N, dtype=np.float64)
CUES = []


def put(buf, x, t, gain_db, align='start'):
    x = x * db(gain_db)
    if align == 'end':
        i0 = int(round(t * SR)) - len(x)
    elif align == 'peak':
        i0 = int(round(t * SR)) - int(np.argmax(np.abs(x)))
    else:
        i0 = int(round(t * SR))
    a, b = max(0, i0), min(N, i0 + len(x))
    if b > a:
        buf[a:b] += x[a - i0:b - i0]


def S(name, x, t, gain_db, align='start', verb=0.0):
    put(sfx, x, t, gain_db, align)
    if verb > 0:
        put(send, x, t, gain_db + 20.0 * np.log10(verb), align)
    CUES.append((round(t, 3), name))


sh = lambda n: SH[n]
bt = lambda n: B[n]

# ---- ACT I: Hook, Year Card, Calm Morning, Armory Rumble, Detonation & Black Cloud (0..21.60 s) ----
S('b00 fogreveal swell', W_LOW(0.45), 0.10, -14)
S('cold-open sub', SUB_IMPACT(1.5), 0.05, -12, verb=0.22)
S('hook street air', loop_bed('ov_night_wind', 4.5, lp_hz=1500, hp_hz=85, carve=True, fi=0.05, fo=0.25), 0.0, -25)
S('hook capital slam', SUB_THUMP, bt('capital') - F, -11, 'peak')
S('hook It did impact', SUB_IMPACT(1.2), bt('did') - F, -9.5, 'peak', verb=0.22)

# b03 darkzoom -> s03_year (1626 BEIJING)
S('b03 darkzoom whump', SUB_THUMP, sh('s03_year') - 2 * F, -11, 'peak')
S('1626 temple bronze bell', BELL_TOLL(3.8), bt('year') - 2 * F, -11, 'start', verb=0.38)
S('1626 sub boom', SUB_IMPACT(1.6), bt('year') - F, -10.5, 'peak', verb=0.20)
S('Beijing wipe air', W_CARD(0.36), bt('beijing') - 2 * F, -16)

# b04 smoke -> s04_calm (bright clear morning)
S('b04 smoke whoosh', W_LOW(0.46), sh('s04_calm') - 6 * F, -12)
S('calm morning breeze', loop_bed('ov_night_wind', SD['s04_calm'], lp_hz=1900, hp_hz=220, carve=True, fi=0.12, fo=0.18), sh('s04_calm'), -26)
S('scholar soft steps', lib('ov_mud_step', dur=0.18, hp_hz=200, lp_hz=1800, auto_trim=True), sh('s04_calm') + 0.40, -18)
S('scholar soft steps 2', lib('ov_mud_step', dur=0.18, hp_hz=200, lp_hz=1800, auto_trim=True), sh('s04_calm') + 1.05, -19)

# b05 pushblur -> s05_armory (subterranean seismic roar!)
S('b05 push swell', W_LOW(0.42), sh('s05_armory') - 6 * F, -13)
S('armory underground roar', loop_bed('ov_deep_rumble', SD['s05_armory'] + 0.3, lp_hz=240, hp_hz=32, fi=0.20, fo=0.18), sh('s05_armory'), -13, verb=0.20)
S('armory seismic quake', lib('es_rumble_quake', dur=2.6, lp_hz=220, hp_hz=30, fi=0.12, fo=0.25, auto_trim=True), bt('roar') - 2 * F, -10.5, verb=0.24)
S('armory timber creak', lib('es_wood_creak', dur=0.75, hp_hz=260, lp_hz=3400, auto_trim=True), bt('armory') - 0.35, -15, verb=0.20)

# b06 rotwhip -> s06_blast (THE WANGGONGCHANG DETONATION!), s07_black, s08_cloud
S('b06 rotwhip', W_WHIP(0.44), sh('s06_blast') - 6 * F, -11)
S('pre-blast inhale', lib('es_rev_cymbal', dur=0.55, hp_hz=280, lp_hz=2600, fi=0.18, fo=0.01, auto_trim=True), bt('split') - 0.50, -12.5)
S('WANGGONGCHANG DETONATION', MASSIVE_BLAST(2.9), bt('split') - F, -4.3, 'start', verb=0.35)
S('armory shatter debris', lib('ov_rock_crash', dur=1.8, hp_hz=180, lp_hz=4200, auto_trim=True), bt('split') + 0.22, -9.5, verb=0.30)
S('pitch black howling wind', loop_bed('ov_night_wind', SD['s07_black'] + SD['s08_cloud'], lp_hz=1750, hp_hz=75, carve=True, fi=0.10, fo=0.30), sh('s07_black'), -18)
S('pitch black sub drop', SUB_IMPACT(1.6), bt('pitch_black') - F, -9.5, 'peak', verb=0.26)
S('black cloud distant crowd', loop_bed('ov_court_murmur', SD['s08_cloud'], lp_hz=2100, hp_hz=160, carve=True, fi=0.20, fo=0.25), sh('s08_cloud'), -23)
S('black cloud temple bell', BELL_TOLL(3.6), bt('black_cloud') - F, -13, 'start', verb=0.40)

# ---- ACT II: Beijing Map, Flying Stone Lion, Unburned Crater, Shockwave Robes & Western Hills (21.60..37.37 s) ----
# b09 blurpull -> s09_map
S('b09 pull swell', W_LOW(0.44), sh('s09_map') - 7 * F, -13)
S('Beijing map unfold', lib('ov_map_unfold', dur=0.65, hp_hz=240, lp_hz=4800, auto_trim=True), sh('s09_map') - F, -13)
for i in range(4):
    S('map compass tick', LABEL_TICK, sh('s09_map') + 0.35 + i * 0.34, -17, 'peak')
S('flattened impact', SUB_THUMP, bt('flattened') - F, -11, 'peak')

# b10 vwhip -> s10_lion (Flying Stone Lion past Xuanwumen!)
S('b10 vwhip', W_WHIP(0.42), sh('s10_lion') - 5 * F, -11.5)
S('stone lion scrape launch', lib('ov_stone_scrape', dur=0.85, hp_hz=180, lp_hz=2800, auto_trim=True), sh('s10_lion') + 0.12, -13, verb=0.24)
S('stone lion fly whoosh', W_WHIP(0.55), bt('flew') - 2 * F, -9.5, verb=0.22)
S('stone lion heavy air', W_LOW(0.58), bt('gate') - 3 * F, -11)
S('stone lion debris fall', lib('ov_rock_crash', dur=0.75, hp_hz=220, lp_hz=3200, auto_trim=True), bt('gate') + 0.12, -15, verb=0.22)

# b11 darkzoom -> s11_nofire (Almost no fire — cold eerie silence!)
S('b11 darkzoom whump', SUB_THUMP, sh('s11_nofire') - 2 * F, -11, 'peak')
S('cold ash room air', loop_bed('ov_cathedral_room', SD['s11_nofire'], lp_hz=1200, hp_hz=90, carve=True), sh('s11_nofire'), -25)
S('no fire cold chime', DARK_CHIME(2.0, pitch=0.88), bt('no_fire') - F, -17, verb=0.34)

# b12 vwhip -> s12_robes (Shockwave stripped clothes into the sky!)
S('b12 upward whip', W_WHIP(0.42), sh('s12_robes') - 5 * F, -11)
S('shockwave gust', lib('ov_whoosh_air', dur=0.95, hp_hz=160, lp_hz=3800, auto_trim=True), bt('shockwave') - 2 * F, -11.5)
S('robes flutter 1', lib('ov_cloth_rustle', dur=0.65, hp_hz=300, lp_hz=4800, auto_trim=True), sh('s12_robes') + 0.55, -13)
S('robes flutter 2', lib('ov_cloth_rustle', dur=0.60, hp_hz=340, lp_hz=5000, pitch=1.12, auto_trim=True), bt('stripped') - 2 * F, -12.5)
S('sky gale bed', loop_bed('ov_night_wind', SD['s12_robes'], lp_hz=2200, hp_hz=140, carve=True), sh('s12_robes'), -20)

# b13 smoke -> s13_xishan (Western Hills mountain pines!)
S('b13 smoke sweep', W_LOW(0.46), sh('s13_xishan') - 6 * F, -12.5)
S('xishan mountain wind', loop_bed('ov_night_wind', SD['s13_xishan'], lp_hz=1850, hp_hz=160, carve=True), sh('s13_xishan'), -21)
S('hanging robe rustle', lib('ov_cloth_rustle', dur=0.68, hp_hz=280, lp_hz=4200, auto_trim=True), bt('robes') - 2 * F, -15)
S('xishan haunted chime', DARK_CHIME(2.4, pitch=0.72), bt('western_hills') - F, -18, verb=0.38)

# ---- ACT III: Forbidden City, Infant Heir, Archival Records & Imperial Apology (37.37..49.97 s) ----
# b14 rotwhip -> s14_palace (Emperor Tianqi flees shaking hall!)
S('b14 rotwhip', W_WHIP(0.44), sh('s14_palace') - 7 * F, -10.5)
S('palace seismic tremor', lib('es_rumble_quake', dur=2.2, lp_hz=200, hp_hz=32, fi=0.05, fo=0.45, auto_trim=True), sh('s14_palace') + 0.08, -11.5, verb=0.28)
S('palace ceiling creak', lib('es_wood_creak', dur=0.80, hp_hz=280, lp_hz=3200, auto_trim=True), sh('s14_palace') + 0.65, -14.5, verb=0.25)
S('palace hurried steps', lib('ov_thud_short', dur=0.14, lp_hz=520, auto_trim=True), bt('fled') - 0.25, -14, 'peak', verb=0.20)
S('palace hurried steps 2', lib('ov_thud_short', dur=0.14, lp_hz=520, auto_trim=True), bt('fled') + 0.08, -13.5, 'peak', verb=0.20)
S('palace hurried steps 3', lib('ov_thud_short', dur=0.14, lp_hz=520, auto_trim=True), bt('fled') + 0.42, -14.5, 'peak', verb=0.20)

# b15 darkzoom -> s15_heir (Solemn quiet beat — empty yellow silk blanket)
S('b15 darkzoom whump', SUB_THUMP, sh('s15_heir') - 2 * F, -13, 'peak')
S('heir solemn bell', BELL_TOLL(3.4), sh('s15_heir') + 0.15, -16, 'start', verb=0.44)
S('heir candle hush', lib('es_candle_puff', trim=0.10, dur=0.45, hp_hz=220, lp_hz=2000), bt('survive') - 2 * F, -20)

# b16 blurpull -> s16_shilu (537) -> s17_gazette (20,000) -> s18_apology (Jade Seal Slam!)
S('b16 pull swell', W_LOW(0.42), sh('s16_shilu') - 7 * F, -13.5)
S('shilu page slide', W_CARD(0.44), sh('s16_shilu') - F, -14.5)
S('shilu pen scan', lib('ov_pen_write', dur=0.75, hp_hz=620, lp_hz=5600, auto_trim=True), sh('s16_shilu') + 0.22, -16.5)
# 5 brass odometer clicks locking onto 537
for i in range(5):
    S('odo 537 tick', CLK, sh('s16_shilu') + (12 + i * 7.5) * F, -15, 'peak')
# Shared-rail slide to Tianbian Dichao + escalating clicks to 20,000!
S('gazette rail slide', W_CARD(0.48), sh('s17_gazette') - 4 * F, -13)
for i in range(5):
    S('odo 20000 tick', CLK, sh('s17_gazette') + (8 + i * 8.5) * F, -13.5, 'peak')
S('20000 impact', SUB_IMPACT(1.2), bt('twenty_thousand') - F, -11, 'peak', verb=0.20)
# Shared-rail slide to Imperial Edict + Jade Seal Cinnabar Slam!
S('edict rail slide', W_CARD(0.44), sh('s18_apology') - 4 * F, -14)
S('jade seal slam', STAMP_HIT(0.50), bt('apology') - 2 * F, -7.5, 'peak', verb=0.22)
S('jade seal sub', SUB_IMPACT(1.1), bt('apology') - F, -10.5, 'peak', verb=0.18)

# ---- ACT IV: Gunpowder, Meteor, Subterranean Gas, Bookend & Dry CTA (49.97..66.80 s) ----
# b19 smoke -> s19_powder
S('b19 smoke whoosh', W_LOW(0.44), sh('s19_powder') - 6 * F, -13)
S('powder grain shift', lib('ov_cloth_rustle', dur=0.50, hp_hz=420, lp_hz=4600, auto_trim=True), sh('s19_powder') + 0.35, -16)
S('spark glint flicker', lib('es_fire_whoosh', dur=0.45, hp_hz=500, lp_hz=3600, auto_trim=True), bt('gunpowder') - 2 * F, -14.5)

# b20 vwhip -> s20_meteor
S('b20 vwhip', W_WHIP(0.42), sh('s20_meteor') - 5 * F, -11.5)
S('meteor sky bed', loop_bed('ov_night_wind', SD['s20_meteor'], lp_hz=2000, hp_hz=120, carve=True), sh('s20_meteor'), -22)
S('meteor streak whoosh', lib('ov_whoosh_whip2', dur=0.75, hp_hz=160, lp_hz=4400, auto_trim=True), bt('meteor') - 4 * F, -10, verb=0.24)
S('meteor deep pass', SUB_THUMP, bt('meteor'), -11, 'peak')

# b21 pushblur -> s21_gas
S('b21 push swell', W_LOW(0.38), sh('s21_gas') - 5 * F, -13)
S('subterranean gas hiss', lib('ov_whoosh_air', dur=1.1, hp_hz=360, lp_hz=3200, fi=0.08, fo=0.25, auto_trim=True), sh('s21_gas') + 0.05, -14.5)
S('gas deep earth rumble', lib('ov_deep_rumble', dur=1.2, lp_hz=190, hp_hz=30, fi=0.06, fo=0.30, auto_trim=True), bt('gas') - 3 * F, -12.5)

# b22 darkzoom -> s22_bookend (Four centuries later, the smoke has cleared. The cause never did.)
S('b22 darkzoom whump', SUB_THUMP, sh('s22_bookend') - 2 * F, -11.5, 'peak')
S('bookend distant bell', BELL_TOLL(4.2), sh('s22_bookend') + 0.25, -17.5, verb=0.44)
S('bookend dread swell', lib('es_rev_cymbal', dur=1.65, hp_hz=300, lp_hz=2100, fi=0.50, fo=0.16, auto_trim=True), bt('never_did') - 1.45, -20.5, 'start', verb=0.30)
S('NEVER DID rumble', lib('es_rumble_quake', dur=1.50, lp_hz=175, hp_hz=30, fi=0.06, fo=0.50, auto_trim=True), bt('never_did') - 3 * F, -12.5, 'start', verb=0.32)
S('NEVER DID deep boom', SUB_IMPACT(1.7), bt('never_did') - F, -7.0, 'peak', verb=0.28)

# b23 boxcollapse (f1862..1880) -> 100% DRY s23_cta (f1880..2004)!
S('b23 implosion', IMPLOSION(0.44), sh('s23_cta') + F, -8.5, 'end')
S('b23 sub drop', SUB_IMPACT(1.3), sh('s23_cta') + F, -10, 'start', verb=0.18)
S('Follow paper slide', W_CARD(0.36), bt('follow') - 2 * F, -15)
for i in range(5):
    S('WICKED letter tick', LABEL_TICK, bt('wicked') - 2 * F + i * 3 * F, -13.5, 'peak')
S('WICKED AGES bronze', DARK_CHIME(2.4, pitch=0.70), bt('wicked') - F, -22, verb=0.30)

# Subtle hall IR reverb ONLY on cues that opted into verb > 0
ir_t = tt(1.8)
ir = lp(rng.standard_normal(len(ir_t)), 2500) * np.exp(-ir_t / 0.42)
ir[:int(0.015 * SR)] = 0
sfx += fftconvolve(send, ir)[:N] * 0.055

# ---------------- Main BGM: Oak Hill by LVKEHOUSE (48 kHz STEREO) ----------------
# Releases cleanly inside Oak Hill's natural 61.0-61.95 s hushed piano breath right before b23 boxcollapse (62.07..62.67 s)!
t_box = sh('s23_cta')               # 62.6667 s (f1880)
t_bgm_end = min(t_box - 0.12, 61.95)  # finishes inside Oak Hill's 61.0-61.95 s -35.1 dB breath!

sr_bgm, bgm_raw = wavfile.read(os.path.join(H, 'bgm', 'yt_hEJNlA2J1SI.wav'))
bgm_f = bgm_raw.astype(np.float64) / (32768.0 if bgm_raw.dtype == np.int16 else 1.0)
if bgm_f.ndim == 1:
    bgm_f = np.stack([bgm_f, bgm_f], axis=1)
if sr_bgm != SR:
    bgm_f = np.stack([resample_poly(bgm_f[:, 0], SR, sr_bgm), resample_poly(bgm_f[:, 1], SR, sr_bgm)], axis=1)

mus_st = np.zeros((N, 2), dtype=np.float64)
take_n = min(N, len(bgm_f), int(round(t_bgm_end * SR)))
t_ax = np.arange(take_n) / SR
# Smooth musical contour:
#   - lifts quiet piano intro, dips gently -3 dB right before S6 blast (14.2..15.1 s) for explosion punch,
#   - pulls back gently on S15 infant heir (40.5..43.0 s), lifts hushed closing piano (51..61.9 s) cleanly!
contour_db = np.interp(
    t_ax,
    [0.0, 11.5, 13.8, 14.3, 15.1, 16.0, 26.5, 39.8, 40.6, 42.9, 43.8, 49.5, 53.0, 60.5, 62.0],
    [2.5,  2.5,  0.5, -3.5, -3.5,  0.0, -1.5, -1.5, -4.2, -4.2, -1.5,  1.2,  3.8,  3.8,  2.8],
)
contour_gain = db(contour_db)
for ch in range(2):
    seg = bgm_f[:take_n, ch].copy()
    seg = hp(seg, 35, 2)
    seg = notch_voice(seg, -2.5)
    mus_st[:take_n, ch] = seg * contour_gain

# Smooth 0.80 s release into dry CTA
cut_i = take_n
fade_i = max(0, cut_i - int(round(0.80 * SR)))
env_out = np.linspace(1.0, 0.0, cut_i - fade_i) ** 1.5
mus_st[fade_i:cut_i, 0] *= env_out
mus_st[fade_i:cut_i, 1] *= env_out
mus_st[cut_i:, :] = 0.0

# ---------------- Load VO, sidechain duck, calibrate LUFS targets & peak limit ----------------
sr_v, vo = wavfile.read(H + '/vo.wav')
vo = vo.astype(np.float64) / (32768.0 if vo.dtype == np.int16 else 1.0)
if vo.ndim > 1: vo = vo.mean(1)
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]

envv = np.sqrt(np.maximum(lp(vo ** 2, 5), 0))
envv = np.clip(envv / (np.percentile(envv, 95) + 1e-9), 0, 1)
duck = db(-3.2 * envv)


def lufs(x):
    tmp = H + '/.lufs_tmp.wav'
    wavfile.write(tmp, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    os.remove(tmp)
    m = re.findall(r'I:\s+(-?[0-9.]+) LUFS', out)
    return float(m[-1]) if m else -99.0


def write_wav(path, x):
    wavfile.write(path, SR, (np.clip(x, -1, 1) * 32767 * 0.999).astype(np.int16))


mus_st = mus_st / (np.max(np.abs(mus_st)) + 1e-9) * 0.4
mus_st[:, 0] *= duck
mus_st[:, 1] *= duck
mus_st *= db(-22.6 - lufs(mus_st))

sfx = sfx / (np.max(np.abs(sfx)) + 1e-9) * 0.4
sfx *= db(-24.5 - lufs(sfx))

# Smooth lookahead limiter guarding motlab's 0.8 * (vo + mus_st + sfx) sum <= -1.00 dBFS
CEIL = db(-1.08) / 0.8
rest_peak = np.maximum(np.abs(vo + mus_st[:, 0]), np.abs(vo + mus_st[:, 1]))
need = np.where(np.abs(sfx) > 1e-6, np.clip((CEIL - rest_peak) / (np.abs(sfx) + 1e-9), 0.15, 1.0), 1.0)
gr = minimum_filter1d(need, int(0.010 * SR))
gr = uniform_filter1d(gr, int(0.008 * SR))
gr = np.minimum(gr, minimum_filter1d(need, 3))
sfx *= gr

comb_l = mus_st[:, 0] + sfx
comb_r = mus_st[:, 1] + sfx
comb_mag = np.maximum(np.abs(comb_l), np.abs(comb_r))
tot_mag = np.maximum(np.abs(vo + comb_l), np.abs(vo + comb_r))
need2 = np.where((tot_mag > CEIL) & (comb_mag > 1e-6), np.clip((CEIL - np.abs(vo)) / (comb_mag + 1e-9), 0.0, 1.0), 1.0)
gr2 = minimum_filter1d(need2, int(0.008 * SR))
gr2 = uniform_filter1d(gr2, int(0.006 * SR))
gr2 = np.minimum(gr2, minimum_filter1d(need2, 3))
mus_st[:, 0] *= gr2
mus_st[:, 1] *= gr2
sfx *= gr2

mixd = np.stack([(vo + mus_st[:, 0] + sfx) * 0.8, (vo + mus_st[:, 1] + sfx) * 0.8], axis=1)

write_wav(H + '/music.wav', mus_st)
write_wav(H + '/sfx.wav', sfx)
os.makedirs(ROOT + '/qa', exist_ok=True)
write_wav(ROOT + '/qa/fullmix_preview.wav', mixd)
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', ROOT + '/qa/fullmix_preview.wav',
                '-b:a', '192k', ROOT + '/qa/fullmix_preview.mp3'], check=True)

print(f'BGM (stereo) {lufs(mus_st):.1f} LUFS | SFX {lufs(sfx):.1f} LUFS | VO {lufs(vo):.1f} LUFS | Full mix (0.8 sum) {lufs(mixd):.1f} LUFS, peak {20*np.log10(np.max(np.abs(mixd))+1e-9):.2f} dBFS')
print(f'{len(CUES)} SFX cues ({len(CUES)/LEN*60:.1f} cues/min) | Oak Hill releases by {t_bgm_end:.2f}s into dry CTA at {t_box:.3f}s (f{round(t_box*FPS)})')
print('sfx limiter:', f'{np.mean(gr < 0.99)*100:.2f}% reduced, deepest {20*np.log10(gr.min()+1e-9):.1f} dB')

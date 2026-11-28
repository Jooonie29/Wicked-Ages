#!/usr/bin/env python3
# Short #2 "The Town That Couldn't Stop Dancing" (1518) — Audio Score & CC0 Foley Mix.
#   - Main BGM: Oak Hill by LVKEHOUSE (same user-selected 48 kHz stereo track as Video 1: audio/bgm/yt_hEJNlA2J1SI.wav),
#     with gentle musical contour, -3 dB VO sidechain ducking, subtle breath pocket on S14 freeze, and smooth 0.80 s
#     release inside its own 61.0-61.9 s hushed piano breath right into b28 boxcollapse -> 100% DRY CTA!
#   - 100% recorded CC0 Openverse + earshot Foley SFX placed on SenseVoice word beats & transitions.
#   - Calibrated to workflow targets: VO -15.4 LUFS, BGM -22.6 LUFS (post-duck), SFX -24.5 LUFS,
#     full 0.8-sum mix ~ -13.8 LUFS, peak <= -1.00 dBFS.
# usage: python3 audio/sound.py  -> audio/music.wav, audio/sfx.wav, qa/fullmix_preview.wav (48 kHz)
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
rng = np.random.default_rng(1518)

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
    """Carve 1.4-3.6 kHz presence pocket so baritone narration slices cleanly over crowds/music."""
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

# Identical dry hollow wood/UI tick for context tags & CTA
LABEL_TICK = norm(
    lib('ov_tick_click', dur=0.065, hp_hz=450, lp_hz=4600, fi=0.001, fo=0.015, auto_trim=True) * 0.72 +
    lib('ov_tick_hollow', dur=0.065, hp_hz=280, lp_hz=3000, fi=0.001, fo=0.015, auto_trim=True) * 0.48
)

SUB_THUMP = lib('ov_whump', dur=0.26, lp_hz=180, hp_hz=30, fi=0.002, fo=0.04, auto_trim=True)

def SUB_IMPACT(d=1.5):
    a = lib('es_boom_wide', dur=d, lp_hz=310, fi=0.004, fo=0.2, auto_trim=True)
    b = lib('ov_big_impact', dur=min(d, 1.3), lp_hz=250, fi=0.003, fo=0.15, auto_trim=True)
    y = a.copy(); y[:len(b)] += b * 0.65
    return norm(y)

def STAMP_HIT(d=0.45):
    a = lib('es_stamp', dur=d, lp_hz=3800, fi=0.002, fo=0.04, auto_trim=True)
    b = lib('ov_thud_short', dur=min(d, 0.28), lp_hz=280, fi=0.002, fo=0.04, auto_trim=True)
    y = a.copy(); y[:len(b)] += b * 0.75
    return norm(y)

def BELL_TOLL(d=3.8):
    a = lib('ov_church_bell', dur=d, lp_hz=1220, hp_hz=65, fi=0.008, fo=0.65, auto_trim=True)
    b = lib('es_church_bell', dur=d, lp_hz=1040, hp_hz=55, pitch=0.72, fi=0.010, fo=0.65, auto_trim=True)
    return norm(a * 0.65 + b * 0.50)

def DARK_CHIME(d=2.0, pitch=0.82):
    return lib('es_tubular_bell', dur=d, lp_hz=1350, hp_hz=110, pitch=pitch, fi=0.006, fo=0.50, auto_trim=True)

def HANDBELL_TOLL(d=1.35):
    # Tarnished bronze plague handbell: warm tubular resonance pitched higher + gentle metal clunk attack
    a = lib('es_tubular_bell', dur=d, lp_hz=2400, hp_hz=280, pitch=1.42, fi=0.003, fo=0.35, auto_trim=True)
    b = lib('ov_metal_clunk', dur=min(d, 0.25), hp_hz=500, lp_hz=3200, pitch=1.25, fi=0.002, fo=0.04, auto_trim=True)
    y = a.copy(); y[:len(b)] += b * 0.35
    return norm(y)

def IMPLOSION(d=0.42):
    a = lib('es_boom_wide', dur=d, lp_hz=580, rev=True, fi=0.04, fo=0.003, auto_trim=True)
    b = lib('ov_whoosh_air', dur=d, lp_hz=2400, rev=True, fi=0.03, fo=0.003, auto_trim=True)
    return norm(a * 0.75 + b * 0.55)

# Cobblestone & wooden-stage dance stomps (layered CC0 Foley)
STOMP_COBBLE = norm(
    lib('ov_thud_short', dur=0.14, lp_hz=520, hp_hz=55, fi=0.002, fo=0.025, auto_trim=True) * 0.68 +
    lib('ov_mud_step', dur=0.14, hp_hz=240, lp_hz=2400, fi=0.002, fo=0.025, auto_trim=True) * 0.45
)
STOMP_STAGE = norm(
    lib('es_frame_drum', dur=0.18, lp_hz=680, hp_hz=60, pitch=0.88, fi=0.002, fo=0.03, auto_trim=True) * 0.62 +
    lib('ov_thud_dull', dur=0.18, lp_hz=900, hp_hz=90, fi=0.002, fo=0.03, auto_trim=True) * 0.55
)
STAGE_HAMMER = norm(
    lib('es_gavel', dur=0.22, lp_hz=2600, hp_hz=120, pitch=1.12, fi=0.002, fo=0.03, auto_trim=True) * 0.72 +
    lib('ov_thud_dull', dur=0.22, lp_hz=620, hp_hz=60, fi=0.002, fo=0.04, auto_trim=True) * 0.50
)
WATER_DROP = lib('ov_water_splash1', dur=0.16, hp_hz=720, lp_hz=4400, pitch=1.35, fi=0.002, fo=0.04, auto_trim=True)
ORGAN_DARK = lib('ov_organ_hit', dur=2.6, lp_hz=1100, hp_hz=55, fi=0.030, fo=0.70, auto_trim=True)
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

# ---- ACT I: Opening, Year Card, Street, Bust, Crowd (0..18.23 s) ----
# b00 Opening fogreveal (f0..61) + s02_did (f61..91)
S('b00 air swell', W_LOW(0.42), 0.10, -14)
S('cold-open sub', SUB_IMPACT(1.5), 0.04, -12, verb=0.20)
S('lane night air', loop_bed('ov_night_wind', 3.0, lp_hz=1600, hp_hz=90, carve=True, fi=0.05, fo=0.25), 0.0, -25)
# Subtle hypnotic cobble stomps matching Troffea's 0.5 s dance cycle in the hook
for t_st in np.arange(0.45, 2.75, 0.50):
    S('hook cobble stomp', STOMP_COBBLE, float(t_st), -17, 'peak', verb=0.14)
S('PLAGUE hit', SUB_THUMP, bt('plague') - F, -11, 'peak', verb=0.18)
S('IT DID sub', SUB_IMPACT(1.2), bt('did') - F, -7, 'peak', verb=0.22)

# b03 darkzoom -> s03_year (f91..194 = 3.03..6.47 s)
S('b03 darkzoom whump', SUB_THUMP, sh('s03_year') - 2 * F, -11, 'peak')
S('b03 air swell', W_LOW(0.38), sh('s03_year') - 5 * F, -15)
S('1518 sub boom', SUB_IMPACT(1.6), bt('year') - F, -8, 'peak', verb=0.28)
S('1518 bronze bell', BELL_TOLL(3.8), bt('year') - F, -16, verb=0.38)
S('STRASBOURG tick', LABEL_TICK, bt('strasbourg') - F, -14, 'peak')

# b04 smoke -> s04_street (f194..247) + s05_dance (f247..294)
S('b04 smoke swell', W_LOW(0.42), sh('s04_street') - 6 * F, -13)
S('street night wind', loop_bed('ov_night_wind', SD['s04_street'] + SD['s05_dance'], lp_hz=1750, hp_hz=95, carve=True), sh('s04_street'), -25)
# Soft deliberate trance footsteps in s04
for t_step in [6.85, 7.35, 7.85, 8.35]:
    S('soft cobble step', STOMP_COBBLE, t_step, -18, 'peak', verb=0.12)
# Rhythmic stomps begin decisively on "dance." (f272 = 9.07 s)
S('first dance stomp', STOMP_COBBLE, bt('dance') - F, -11, 'peak', verb=0.18)
S('dance stomp 2', STOMP_COBBLE, bt('dance') + 0.25, -14, 'peak', verb=0.15)
S('dance stomp 3', STOMP_COBBLE, bt('dance') + 0.50, -12, 'peak', verb=0.18)

# b06 pushblur -> s06_bust (f294..423 = 9.80..14.10 s)
S('b06 push swell', W_LOW(0.38), sh('s06_bust') - 6 * F, -14)
S('Troffea cloth rustle', lib('ov_cloth_rustle', dur=0.85, hp_hz=220, lp_hz=4800, auto_trim=True), sh('s06_bust') + 0.25, -18)
S('TAG named', LABEL_TICK, 298 * F, -16, 'peak')
# Brass odometer DAY 1->6 ticks right across f381..417 (6 crisp mechanical clockwork clicks!)
for i in range(6):
    S('odometer tick', CLK, (381 + i * 6.5) * F, -12, 'peak')
S('DAY 6 lock clunk', lib('ov_metal_clunk', dur=0.32, lp_hz=2600, auto_trim=True), 416 * F, -13, 'peak')

# b07 blurpull -> s07_dozens (f423..477) + s08_crowd (f477..547)
S('b07 pull swell', W_LOW(0.42), sh('s07_dozens') - 6 * F, -13)
S('crowd murmur bed', loop_bed('ov_court_murmur', SD['s07_dozens'] + SD['s08_crowd'], lp_hz=2500, hp_hz=150, carve=True), sh('s07_dozens'), -22, verb=0.18)
S('crowd swell 400', loop_bed('ov_angry_crowd', SD['s08_crowd'] + 0.1, lp_hz=2400, hp_hz=180, carve=True, fi=0.35, fo=0.20), sh('s08_crowd'), -19, verb=0.18)
# Layered crowd stomps synced to 120 BPM (0.5 s)
for t_st in np.arange(sh('s07_dozens') + 0.15, sh('s09_doctor') - 0.25, 0.50):
    gain = -14 if t_st < sh('s08_crowd') else -11.5
    S('crowd stomp', STOMP_COBBLE, float(t_st), gain, 'peak', verb=0.18)
S('FOUR HUNDRED sub', SUB_THUMP, bt('four_hundred') - F, -10, 'peak', verb=0.20)

# ---- ACT II: Doctor, Guildhall, Stage, Freeze, Decree (18.23..34.17 s) ----
# b09 rotwhip -> s09_doctor (f547..600)
S('b09 rotwhip', W_WHIP(0.42), sh('s09_doctor') - 6 * F, -10)
S('doctor whump', SUB_THUMP, sh('s09_doctor') + F, -14, 'peak')
S('robe rustle', lib('ov_cloth_rustle', dur=0.75, hp_hz=220, lp_hz=4800, auto_trim=True), sh('s09_doctor') + 0.18, -17)
S('flask glint chime', DARK_CHIME(1.2, pitch=1.35), bt('hot_blood') - F, -22, verb=0.22)

# b10 vwhip -> s10_guildhall (f600..666)
S('b10 vwhip', W_WHIP(0.40), sh('s10_guildhall') - 5 * F, -12)
S('guildhall air', loop_bed('ov_cathedral_room', SD['s10_guildhall'], lp_hz=2100, hp_hz=90, carve=True), sh('s10_guildhall'), -23)
S('TAG halls', LABEL_TICK, 604 * F, -16, 'peak')
for t_st in np.arange(sh('s10_guildhall') + 0.25, sh('s11_stage') - 0.20, 0.50):
    S('hall stomp', STOMP_COBBLE, float(t_st), -16, 'peak', verb=0.35)

# b11 blurpull -> s11_stage (f666..714), s12_musicians (f714..788), s13_spread (f788..893), s14_reverse (f893..949)
S('b11 pull swell', W_LOW(0.40), sh('s11_stage') - 8 * F, -13)
S('stage wood creak', lib('es_wood_creak', dur=0.75, lp_hz=2800, hp_hz=120, auto_trim=True), 674 * F, -14)
S('hammer 1', STAGE_HAMMER, 680 * F, -11, 'peak', verb=0.16)
S('hammer 2 (built)', STAGE_HAMMER, bt('built') - F, -9, 'peak', verb=0.18)
S('hammer 3 (stage)', STAGE_HAMMER, bt('stage') - F, -9.5, 'peak', verb=0.18)

# s12 + s13: hollow wooden stage stomps + surging crowd bed up to f893 freeze!
S('s12-13 crowd surge', loop_bed('ov_angry_crowd', SD['s12_musicians'] + SD['s13_spread'] - 0.05, lp_hz=2450, hp_hz=180, carve=True, fi=0.35, fo=0.06), sh('s12_musicians'), -18, verb=0.18)
for t_st in np.arange(sh('s12_musicians') + 0.15, sh('s14_reverse') - 0.08, 0.50):
    gain = -12 if t_st < sh('s13_spread') else -10.5
    S('stage stomp', STOMP_STAGE, float(t_st), gain, 'peak', verb=0.16)
S('BACKFIRED sub', SUB_THUMP, bt('backfired') - F, -10, 'peak', verb=0.22)

# s14_reverse (f893..949) — HARD MUSIC STOP AT f893!
S('s14 freeze shock', SUB_THUMP, sh('s14_reverse') - F, -9, 'peak', verb=0.16)
S('s14 cold room air', loop_bed('ov_cathedral_room', SD['s14_reverse'], lp_hz=1800, hp_hz=90, carve=True, fi=0.04, fo=0.15), sh('s14_reverse'), -24)
# Stage planks fly apart at "reversed" (f919 = 30.63 s)!
S('stage dismantle crash', lib('ov_rock_crash', dur=1.1, lp_hz=3400, auto_trim=True), bt('reversed') - F, -7, 'start', verb=0.28)
S('stage wood crack', lib('es_wood_creak', dur=0.65, lp_hz=3200, hp_hz=150, auto_trim=True), bt('reversed') - 2 * F, -11)
S('stage dismantle boom', SUB_IMPACT(1.4), bt('reversed') - F, -7, 'start', verb=0.22)

# b15 blurpull -> s15_decree (f949..1025)
S('b15 pull swell', W_LOW(0.40), sh('s15_decree') - 8 * F, -14)
S('decree paper slide', W_CARD(0.44), sh('s15_decree') - F, -15)
S('TAG fine', LABEL_TICK, 992 * F, -15, 'peak')
# Wax seal slam right on "banned." (f1001 = 33.37 s)!
S('BANNED wax stamp', STAMP_HIT(0.46), bt('banned') - 2 * F, -7.5, 'peak')
S('BANNED sub hit', SUB_IMPACT(1.5), bt('banned') - F, -6, 'peak', verb=0.25)

# ---- ACT III: Wagon, Map, Shrine, Shoes, Faded, Death, Record (34.17..48.57 s) ----
# b16 smoke -> s16_wagon (f1025..1077)
S('b16 smoke sweep', W_LOW(0.42), sh('s16_wagon') - 7 * F, -13)
S('wagon night wind', loop_bed('ov_night_wind', SD['s16_wagon'], lp_hz=1650, hp_hz=90, carve=True), sh('s16_wagon'), -24)
S('wagon wood creak 1', lib('es_wood_creak', dur=0.95, lp_hz=2600, hp_hz=110, auto_trim=True), sh('s16_wagon') + 0.12, -13)
S('wagon wood creak 2', lib('es_wood_creak', dur=0.80, lp_hz=2400, hp_hz=110, pitch=0.92, auto_trim=True), sh('s16_wagon') + 0.98, -14)
S('wagon wheel scrape', lib('ov_stone_scrape', dur=1.2, lp_hz=1600, hp_hz=110, auto_trim=True), sh('s16_wagon') + 0.18, -18)
for t_h in np.arange(sh('s16_wagon') + 0.12, sh('s17_map') - 0.15, 0.28):
    S('hoof cobble', STOMP_COBBLE, float(t_h), -16.5, 'peak')

# b17 vwhip -> s17_map (f1077..1148)
S('b17 vwhip', W_WHIP(0.40), sh('s17_map') - 4 * F, -11)
S('map unfold', lib('ov_map_unfold', dur=0.85, hp_hz=220, lp_hz=6200, auto_trim=True), sh('s17_map') - F, -11)
for i in range(6):
    S('route pen tick', PEN1, sh('s17_map') + 0.28 + i * 0.28, -17)
S('SAVERNE chime', DARK_CHIME(1.8, pitch=0.92), bt('saverne') - F, -19, verb=0.30)

# b18 pushblur -> s18_shrine (f1148..1209)
S('b18 push swell', W_LOW(0.38), sh('s18_shrine') - 6 * F, -14)
S('shrine vault rumble', lib('es_rumble_quake', dur=1.6, lp_hz=175, hp_hz=32, fi=0.10, fo=0.55, auto_trim=True), sh('s18_shrine') + 2 * F, -16, 'start', verb=0.35)
S('censer chain', lib('es_chain_rattle', dur=0.95, lp_hz=3600, hp_hz=260, auto_trim=True), sh('s18_shrine') + 0.35, -20)
S('shrine bronze bell', BELL_TOLL(3.4), sh('s18_shrine') + 0.25, -18.5, verb=0.40)
# 3 subtle shoe pop ticks on "red shoes" (f1192)
for off in (-7, -1, 5):
    S('red shoe pop', LABEL_TICK, bt('red_shoes') + off * F, -14, 'peak')

# b19 pushblur -> s19_shoes (f1209..1250)
S('b19 push swell', W_LOW(0.36), sh('s19_shoes') - 5 * F, -15)
S('shoes card slide', W_CARD(0.36), sh('s19_shoes') - F, -16)
for t_w in [sh('s19_shoes') + 0.20, sh('s19_shoes') + 0.52, sh('s19_shoes') + 0.88]:
    S('holy water drip', WATER_DROP, t_w, -16, 'peak', verb=0.22)
S('crosses tick', LABEL_TICK, bt('crosses') - F, -13, 'peak')
S('crosses chime', DARK_CHIME(1.4, pitch=1.18), bt('crosses'), -22, verb=0.25)

# b20 smoke -> s20_faded (f1250..1309)
S('b20 smoke sweep', W_LOW(0.42), sh('s20_faded') - 6 * F, -14)
S('dawn wind bed', loop_bed('ov_night_wind', SD['s20_faded'], lp_hz=1500, hp_hz=90, carve=True), sh('s20_faded'), -23)
S('slow stomp 1', STOMP_COBBLE, sh('s20_faded') + 0.25, -17, 'peak', verb=0.20)
S('slow stomp 2', STOMP_COBBLE, sh('s20_faded') + 0.82, -20, 'peak', verb=0.22)
S('faded bell', BELL_TOLL(3.2), bt('faded') - F, -19, verb=0.40)

# b21 darkzoom -> s21_death (f1309..1385)
S('b21 darkzoom whump', SUB_THUMP, sh('s21_death') - 2 * F, -12, 'peak')
S('tired breath', lib('es_candle_puff', trim=0.14, dur=0.58, hp_hz=180, lp_hz=2600), sh('s21_death') + 0.55, -17)
S('DEATH sub', SUB_THUMP, bt('death') - F, -11, 'peak', verb=0.24)
S('TAG disputed', LABEL_TICK, 1311 * F, -15, 'peak')

# b22 vwhip -> s22_record (f1385..1457)
S('b22 vwhip', W_WHIP(0.40), sh('s22_record') - 5 * F, -12)
S('ledger open', W_CARD(0.45), sh('s22_record') - F, -15)
S('quill record 1', lib('ov_pen_write', dur=0.80, hp_hz=600, lp_hz=5800, auto_trim=True), sh('s22_record') + 0.25, -17)
S('quill record 2', PEN1, bt('confirms') - 2 * F, -16)
S('TAG nocount', LABEL_TICK, 1422 * F, -15, 'peak')

# ---- ACT IV: Waller Unison, Famine/Disease, Curse, Ergot, Fear Bookend, Dry CTA (48.57..66.40 s) ----
# b23 rotwhip -> s23_waller (f1457..1555)
S('b23 rotwhip', W_WHIP(0.44), sh('s23_waller') - 8 * F, -10)
S('waller crowd bed', loop_bed('ov_court_murmur', SD['s23_waller'], lp_hz=2300, hp_hz=150, carve=True), sh('s23_waller'), -23)
# Unison stomps locking heavier across mass_stress@1516!
for t_st in np.arange(sh('s23_waller') + 0.25, sh('s24_famine') - 0.15, 0.50):
    locked = t_st >= bt('mass_stress') - 0.25
    S('unison stomp', STOMP_COBBLE, float(t_st), -11.5 if locked else -15.5, 'peak', verb=0.20)
    if locked:
        S('unison heartbeat', lib('es_kick_deep', dur=0.28, lp_hz=130, auto_trim=True), float(t_st), -13, 'peak')

# b24 blurpull -> s24_famine (f1555..1600)
S('b24 pull swell', W_LOW(0.40), sh('s24_famine') - 6 * F, -14)
S('wheat dry rustle', lib('ov_cloth_rustle', dur=0.55, hp_hz=350, lp_hz=5200, auto_trim=True), bt('famine') - F, -15)
S('plague handbell', HANDBELL_TOLL(1.35), bt('disease') - F, -14, 'start', verb=0.28)
S('TAG epidemics', LABEL_TICK, 1576 * F, -16, 'peak')

# b25 pushblur -> s25_curse (f1600..1667): silky gold-outline trace swell + deep brooding low-end dread (no clangy organ!)
S('b25 push swell', W_LOW(0.40), sh('s25_curse') - 5 * F, -14)
S('curse outline air swell', lib('es_rev_cymbal', dur=1.55, hp_hz=320, lp_hz=2300, fi=0.45, fo=0.16, auto_trim=True), sh('s25_curse') + 4 * F, -20, 'start', verb=0.28)
S('curse deep rumble', lib('es_rumble_quake', dur=1.45, lp_hz=185, hp_hz=32, fi=0.06, fo=0.45, auto_trim=True), bt('curse') - 4 * F, -12, 'start', verb=0.24)
S('curse boom', SUB_IMPACT(1.3), bt('curse') - F, -10.5, 'peak', verb=0.26)
S('curse hush breath', lib('es_candle_puff', trim=0.12, dur=0.52, hp_hz=200, lp_hz=2000), bt('curse') - 2 * F, -19)

# b26 vwhip -> s26_ergot (f1667..1737)
S('b26 vwhip', W_WHIP(0.40), sh('s26_ergot') - 5 * F, -12)
S('ergot paper slide', W_CARD(0.40), sh('s26_ergot') - F, -16)
S('TAG ergot', LABEL_TICK, 1672 * F, -15, 'peak')
S('DOUBTED tick', LABEL_TICK, bt('doubted') - F, -13, 'peak')

# b27 darkzoom -> s27_fear BOOKEND (f1737..1864)
S('b27 darkzoom whump', SUB_THUMP, sh('s27_fear') - 2 * F, -11, 'peak')
S('bookend distant bell', BELL_TOLL(4.0), sh('s27_fear') + 0.25, -19, verb=0.42)
# Silky outline trace swell + deep brooding "Fear was." dread boom (zero clangy organ!)
S('fear outline swell', lib('es_rev_cymbal', dur=1.80, hp_hz=300, lp_hz=2100, fi=0.55, fo=0.18, auto_trim=True), bt('fear') - 1.55, -21, 'start', verb=0.30)
S('FEAR WAS dread rumble', lib('es_rumble_quake', dur=1.70, lp_hz=175, hp_hz=30, fi=0.06, fo=0.55, auto_trim=True), bt('fear') - 3 * F, -12.5, 'start', verb=0.32)
S('FEAR WAS deep boom', SUB_IMPACT(1.8), bt('fear') - F, -6.5, 'peak', verb=0.28)

# b28 boxcollapse (f1846..1864) -> DRY s28_cta (f1864..1992)!
S('b28 implosion', IMPLOSION(0.42), sh('s28_cta') + F, -8.5, 'end')
S('b28 sub drop', SUB_IMPACT(1.3), sh('s28_cta') + F, -10, 'start', verb=0.18)
# Dry tactile CTA Foley only (zero music!)
S('Follow paper slide', W_CARD(0.36), bt('follow') - 2 * F, -15)
for i in range(5):
    S('WICKED letter tick', LABEL_TICK, bt('wicked') - 2 * F + i * 3 * F, -13.5, 'peak')
S('WICKED AGES bronze', DARK_CHIME(2.4, pitch=0.70), bt('wicked') - F, -22, verb=0.30)

# Subtle stone-hall IR reverb ONLY on cues that opted into verb > 0
ir_t = tt(1.8)
ir = lp(rng.standard_normal(len(ir_t)), 2500) * np.exp(-ir_t / 0.42)
ir[:int(0.015 * SR)] = 0
sfx += fftconvolve(send, ir)[:N] * 0.055

# ---------------- Main BGM: Oak Hill by LVKEHOUSE (same 48 kHz STEREO track as Video 1!) ----------------
# Starts cleanly at t_src = 0.0 s — its built-in dramatic arc mirrors Short #2 beat-for-beat:
#   - 0..12 s: eerie solo F-minor piano arpeggio underscores hook -> July 1518 -> Troffea dancing alone
#   - 12..15 s: ominous bass & dark cello enter right on "She danced for days. Soon, dozens joined her."
#   - 24..25 s: natural -34.4 dB hushed breath inside "hired musicians to keep them dancing"
#   - 26..47 s: soaring mournful cello drives "backfired / spread" -> reversal -> ban -> Saverne -> red shoes -> disputed deaths
#   - 48..61.9 s: gentle piano pullback into hushed -35.1 dB closing breath right inside b28 boxcollapse (61.53..62.13 s)
#     and releasing cleanly BEFORE the 62.0 s re-entry into the 100% DRY CTA (62.13 s = f1864)!
t_stop_s14 = sh('s14_reverse')      # 29.7667 s (f893)
t_box      = sh('s28_cta')          # 62.1333 s (f1864)
t_bgm_end  = min(t_box, 61.95)      # cleanly finishes right inside Oak Hill's 61.0-61.9 s -35.1 dB breath!

sr_bgm, bgm_raw = wavfile.read(os.path.join(H, 'bgm', 'yt_hEJNlA2J1SI.wav'))
bgm_f = bgm_raw.astype(np.float64) / (32768.0 if bgm_raw.dtype == np.int16 else 1.0)
if bgm_f.ndim == 1:
    bgm_f = np.stack([bgm_f, bgm_f], axis=1)
if sr_bgm != SR:
    bgm_f = np.stack([resample_poly(bgm_f[:, 0], SR, sr_bgm), resample_poly(bgm_f[:, 1], SR, sr_bgm)], axis=1)

mus_st = np.zeros((N, 2), dtype=np.float64)
take_n = min(N, len(bgm_f), int(round(t_bgm_end * SR)))
t_ax = np.arange(take_n) / SR
# Gentle slow musical contour (matches V1's proven contour + subtle -3 dB freeze pocket on S14 reversal & plank crash!)
contour_db = np.interp(
    t_ax,
    [0.0, 11.5, 16.0, 24.5, 27.0, 29.60, 29.85, 31.35, 31.90, 46.5, 51.0, 54.0, 60.5, 62.0],
    [2.5,  2.5,  0.5,  0.5, -1.5, -1.5,  -4.5,  -4.5,  -1.5, -1.5,  1.5,  4.0,  4.0,  3.0],
)
contour_gain = db(contour_db)
for ch in range(2):
    seg = bgm_f[:take_n, ch].copy()
    seg = hp(seg, 35, 2)               # keep sub-bass clean for Foley sub impacts
    seg = notch_voice(seg, -2.5)       # gentle vocal presence pocket preserving piano & cello warmth
    mus_st[:take_n, ch] = seg * contour_gain

# Natural 0.80 s musical release gliding right inside Oak Hill's 61.0-61.9 s hushed piano breath into dry CTA!
cut_i = take_n
fade_i = max(0, cut_i - int(round(0.80 * SR)))
env_out = np.linspace(1.0, 0.0, cut_i - fade_i) ** 1.5
mus_st[fade_i:cut_i, 0] *= env_out
mus_st[fade_i:cut_i, 1] *= env_out
mus_st[cut_i:, :] = 0.0

# ---------------- Load VO, sidechain duck, calibrate exact LUFS targets & peak limit ----------------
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

# Calibrate BGM post-duck right onto -22.6 LUFS!
mus_st = mus_st / (np.max(np.abs(mus_st)) + 1e-9) * 0.4
mus_st[:, 0] *= duck
mus_st[:, 1] *= duck
mus_st *= db(-22.6 - lufs(mus_st))

# Calibrate SFX right onto -24.5 LUFS!
sfx = sfx / (np.max(np.abs(sfx)) + 1e-9) * 0.4
sfx *= db(-24.5 - lufs(sfx))

# Smooth lookahead limiter guarding motlab's 0.8 * (vo + mus_st + sfx) sum strictly <= -1.00 dBFS!
CEIL = db(-1.08) / 0.8
# 1) First duck SFX cleanly against VO + BGM peaks
rest_peak = np.maximum(np.abs(vo + mus_st[:, 0]), np.abs(vo + mus_st[:, 1]))
need = np.where(np.abs(sfx) > 1e-6, np.clip((CEIL - rest_peak) / (np.abs(sfx) + 1e-9), 0.15, 1.0), 1.0)
gr = minimum_filter1d(need, int(0.010 * SR))
gr = uniform_filter1d(gr, int(0.008 * SR))
gr = np.minimum(gr, minimum_filter1d(need, 3))
sfx *= gr

# 2) Also duck BGM+SFX together cleanly if any VO transient pushes the combined 0.8-sum above -1.05 dBFS!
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

print(f'BGM (stereo) {lufs(mus_st):.1f} LUFS | SFX {lufs(sfx):.1f} LUFS | VO {lufs(vo):.1f} LUFS | Full mix (0.8 sum) {lufs(mixd):.1f} LUFS, peak {20*np.log10(np.max(np.abs(mixd))+1e-9):.2f} dBFS')
print(f'{len(CUES)} SFX cues ({len(CUES)/LEN*60:.1f} cues/min) | Oak Hill BGM releases cleanly by {t_bgm_end:.2f}s into dry CTA at {t_box:.3f}s (f{round(t_box*FPS)})')
print('sfx limiter:', f'{np.mean(gr < 0.99)*100:.2f}% reduced, deepest {20*np.log10(gr.min()+1e-9):.1f} dB')
print('\nListen-by-ear moments (global s):')
LISTEN = [
    (bt('did'),           'Hook "It did." impact + darkzoom into 1518'),
    (bt('year'),          'Year card "1518" bronze bell + sub boom'),
    (bt('dance'),         'First cobble stomps on "dance."'),
    (381 * F,             'S6 brass odometer DAY 1->6 clock ticks'),
    (sh('s07_dozens'),    'Oak Hill dark cello enters on "dozens" + crowd stomps'),
    (sh('s12_musicians'), 'Oak Hill hushed breath -> cello climax on "backfired / spread"'),
    (sh('s14_reverse'),   'S14 freeze shock + -3 dB breath pocket + stage plank crash (30.63 s)'),
    (bt('banned'),        'Wax seal slam + sub impact on "banned."'),
    (sh('s17_map'),       'Alsace map unfold + route pen ticks + Saverne chime'),
    (bt('red_shoes'),     'Shrine organ + bell + red shoe pops'),
    (bt('mass_stress'),   'Crowd unison stomps + heartbeat pulse'),
    (bt('disease'),       'Plague handbell toll'),
    (bt('fear'),          '"Fear was." dark organ + deep boom over hushed piano'),
    (sh('s28_cta'),       'Oak Hill 0.8 s release inside 61.9 s piano breath -> boxcollapse -> 100% dry CTA'),
]
for ts_, desc in LISTEN:
    print(f'  {ts_:6.2f} s  {desc}')

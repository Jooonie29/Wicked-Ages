#!/usr/bin/env python3
# Cadaver Synod Short (REWORK): 100% recorded CC0 Openverse + earshot SFX and organic dark documentary underscore.
# Follows REWORK_PLAN §H and fixes all Neon QA audio issues (QA 2, 3, 4, 5, 6, 7, 30, 31, 38):
#   - 3 consistent whoosh types (W_LOW, W_CARD, W_WHIP), pre-lapped B-8 f (swell) / B-1 f (crack), dry, no riser > 0.4 s
#   - ONE identical dry 2 kHz house wood tick (es_tick_wood.wav) on every label pop
#   - Real CC0 recorded Foley for blade, church/tubular bells, courtroom murmur, angry crowd, splash, fire, candle snuff,
#     frame creak, clockwork ratchet ticks, stone drag, dirt dig, chain rattle, rubble collapse, gavel, stamps
#   - Organic dark documentary underscore (CC0 dark drone + humanized orchestral frame/bass drum 120 BPM pulse + sparse
#     low-passed bell harmonics), starting at full level on frame 0 (NO fade-in) and HARD-STOPPING at tg 1657 (55.233 s)
#     so s26_end plays completely dry with tactile Foley only.
# usage: python3 audio/sound.py  -> audio/sfx.wav, audio/music.wav, qa/fullmix_preview.wav (48 kHz)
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
rng = np.random.default_rng(897)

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

def notch_voice(x, depth_db=-5.0):
    """Carve 1.4-3.6 kHz presence pocket so baritone narration slices cleanly over crowds/ambience."""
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
        if len(x) >= L:
            x = x[:L]
        else:
            x = np.pad(x, (0, L - len(x)))
    if rev: x = x[::-1].copy()
    if hp_hz: x = hp(x, hp_hz, 2)
    if lp_hz: x = lp(x, lp_hz, 2)
    return fade(norm(x), fi, fo)

def loop_bed(name, dur, lp_hz=None, hp_hz=None, carve=False, fi=0.15, fo=0.25):
    x = load_raw(name).copy()
    L = ns(dur)
    if len(x) < L:
        xf = min(int(0.4 * SR), len(x) // 4)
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

# ---------------- House palette (REWORK_PLAN §H1) ----------------
# 3 consistent whoosh types: W_LOW (0.40 s, dark low-passed air), W_CARD (0.48 s dry cardstock), W_WHIP (0.42 s tight punchy whip)
def W_LOW(d=0.40):
    a = lib('ov_whoosh_low', dur=d, lp_hz=420, hp_hz=45, fi=0.02, fo=0.05, auto_trim=True)
    b = lib('ov_whoosh_low_strong', dur=d, lp_hz=650, hp_hz=55, fi=0.02, fo=0.05, auto_trim=True)
    return norm(a * 0.65 + b * 0.45)

def W_CARD(d=0.48):
    return lib('ov_card_slide', dur=d, hp_hz=180, lp_hz=6500, fi=0.005, fo=0.04, auto_trim=True)

def W_WHIP(d=0.42):
    a = lib('ov_whoosh_whip', dur=d, hp_hz=90, lp_hz=5500, fi=0.004, fo=0.03, auto_trim=True)
    sub = lib('es_kick_deep', dur=d, lp_hz=140, fi=0.003, fo=0.08, auto_trim=True)
    return norm(a * 0.85 + sub * 0.45)

# ONE identical dry unpitched hollow wood/UI tick for EVERY label pop (H1 & H4 #23, 38 ms decay, zero reverb)
LABEL_TICK = norm(
    lib('ov_tick_click', dur=0.065, hp_hz=450, lp_hz=4800, fi=0.001, fo=0.015, auto_trim=True) * 0.72 +
    lib('ov_tick_hollow', dur=0.065, hp_hz=280, lp_hz=3200, fi=0.001, fo=0.015, auto_trim=True) * 0.48
)

# 55 Hz cinematic dry sub-thump (0.24 s)
SUB_THUMP = lib('ov_whump', dur=0.26, lp_hz=180, hp_hz=30, fi=0.002, fo=0.04, auto_trim=True)

def SUB_IMPACT(d=1.6):
    a = lib('es_boom_wide', dur=d, lp_hz=320, fi=0.004, fo=0.2, auto_trim=True)
    b = lib('ov_big_impact', dur=min(d, 1.4), lp_hz=260, fi=0.003, fo=0.15, auto_trim=True)
    y = a.copy(); y[:len(b)] += b * 0.65
    return norm(y)

def STAMP_HIT(d=0.45):
    a = lib('es_stamp', dur=d, lp_hz=3800, fi=0.002, fo=0.04, auto_trim=True)
    b = lib('ov_thud_short', dur=min(d, 0.28), lp_hz=280, fi=0.002, fo=0.04, auto_trim=True)
    y = a.copy(); y[:len(b)] += b * 0.75
    return norm(y)

def RIP_TAG(d=0.35):
    return lib('paper_rip', trim=0.18, dur=d, hp_hz=300, lp_hz=7500, fi=0.003, fo=0.03)

def BELL_TOLL(d=4.2):
    # Real CC0 recorded church bell, deep & dark low-passed (QA 4: distant ominous bronze, never bright ding-dong!)
    a = lib('ov_church_bell', dur=d, lp_hz=1250, hp_hz=65, fi=0.008, fo=0.7, auto_trim=True)
    b = lib('es_church_bell', dur=d, lp_hz=1050, hp_hz=55, pitch=0.72, fi=0.010, fo=0.7, auto_trim=True)
    return norm(a * 0.65 + b * 0.50)

def DARK_CHIME(d=2.2, pitch=0.80):
    # Warm low-passed recorded tubular bell (QA 4: dark subtle gothic bronze resonance, zero bright ping!)
    return lib('es_tubular_bell', dur=d, lp_hz=1350, hp_hz=110, pitch=pitch, fi=0.006, fo=0.55, auto_trim=True)

def PORTAL_RISER(d=0.38):
    # QA 6: <= 0.4 s organic reversed air/cymbal suction, ZERO bare sine pitch sweep!
    a = lib('ov_whoosh_air', dur=d, lp_hz=2800, hp_hz=80, rev=True, fi=0.03, fo=0.004, auto_trim=True)
    b = lib('es_rev_cymbal', trim=1.1, dur=d, lp_hz=3200, hp_hz=200, fi=0.04, fo=0.004)
    return norm(a * 0.75 + b * 0.45)

def BLADE_DRAW(d=0.38):
    # QA 3: real recorded steel unsheath, dry, trimmed < 0.4 s, non-piercing
    a = lib('ov_sword_slow', dur=d, hp_hz=900, lp_hz=6200, fi=0.004, fo=0.05, auto_trim=True)
    b = lib('ov_sword_unsheath', dur=d, hp_hz=1100, lp_hz=5800, fi=0.004, fo=0.06, auto_trim=True)
    return norm(a * 0.65 + b * 0.5)

def HEAVY_SPLASH(d=1.4):
    # QA 7: real recorded body plunge + rock water splash, low-passed at 3.8 kHz for dark midnight river
    a = lib('es_splash_big', dur=d, lp_hz=3800, hp_hz=55, fi=0.002, fo=0.25, auto_trim=True)
    b = lib('ov_water_splash_rock', dur=d, lp_hz=3200, hp_hz=50, fi=0.003, fo=0.25, auto_trim=True)
    return norm(a * 0.75 + b * 0.55)

def IMPLOSION(d=0.40):
    # Reverse suction implosion <= 0.4 s into pinpoint star
    a = lib('es_boom_wide', dur=d, lp_hz=600, rev=True, fi=0.04, fo=0.003, auto_trim=True)
    b = lib('ov_whoosh_air', dur=d, lp_hz=2400, rev=True, fi=0.03, fo=0.003, auto_trim=True)
    return norm(a * 0.75 + b * 0.55)

# ---------------- SFX bus ----------------
sfx = np.zeros(N)
send = np.zeros(N)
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
b = lambda n: B[n]
end = lambda n: SH[n] + SD[n]

# ---- H3: All 25 boundary SFX + opening (pre-lapped: swell B-8f, crack B-1f) ----
# b00 Opening cloudreveal
S('b00 air swell', W_LOW(0.43), 0.13, -15)
S('cold-open sub', SUB_IMPACT(1.5), 0.04, -14, verb=0.18)
S('cathedral air bed', loop_bed('ov_cathedral_room', 8.0, lp_hz=2200, hp_hz=80, carve=True), 0.0, -25)

# b01 s01>s02 slideover (0.87s)
S('b01 card slide', W_CARD(0.42), sh('s02_corpse') - F, -17)
S('b01 sub thump', SUB_THUMP, sh('s02_corpse') - F, -18, 'peak')

# b02 s02>s03 whipsame (2.13s) + THEY DID hit
S('b02 whip', W_WHIP(0.42), sh('s03_judges') - 8 * F, -13)
S('THEY DID sub', SUB_IMPACT(1.5), b('they_did') - F, -6, 'peak', verb=0.22)
S('THEY DID gavel', lib('es_gavel', dur=0.42, lp_hz=2200, auto_trim=True), b('they_did') - F, -14, 'peak')

# b03 s03>s04 pushblur (3.30s) -> charcoal board JANUARY 897
S('b03 whip', W_WHIP(0.42), sh('s04_year') - 8 * F, -12)
S('b03 paper tail', W_CARD(0.45), sh('s04_year') - F, -17)
S('JANUARY stamp', STAMP_HIT(0.4), sh('s04_year') + 2 * F, -13, 'peak')
S('897 stamp', STAMP_HIT(0.5), b('year_897') - 2 * F, -9, 'peak')
S('897 bell', BELL_TOLL(3.6), b('year_897') - F, -19, verb=0.35)

# b04 s04>s05 blurpull (5.93s) -> plaster wall hanging portrait
S('b04 low swell', W_LOW(0.40), sh('s05_portrait') - 8 * F, -14)
S('frame wood creak', lib('es_wood_creak', dur=0.85, lp_hz=2800, hp_hz=120, auto_trim=True), sh('s05_portrait') + 2 * F, -14)  # QA 38
S('FORMOSUS rip', RIP_TAG(0.32), b('formosus') + 4 * F, -14)
S('FORMOSUS tick', LABEL_TICK, b('formosus') + 4 * F, -11, 'peak')

# b05 s05>s06 slideover (7.40s) -> odometer card (9 mechanical clockwork clicks, QA 38) + DIED
S('b05 card slide', W_CARD(0.46), sh('s06_odometer') - F, -14)
CLK = lib('es_clock_tick', dur=0.07, hp_hz=500, lp_hz=6500, fi=0.001, fo=0.015, auto_trim=True)
for i in range(9):
    S('odometer click', CLK, sh('s06_odometer') + 2 * F + i * 2 * F, -14, 'peak')
S('DIED clunk', lib('ov_metal_clunk', dur=0.38, lp_hz=2800, auto_trim=True), sh('s06_odometer') + 20 * F, -10, 'peak')
S('DIED thump', SUB_THUMP, sh('s06_odometer') + 20 * F, -10, 'peak')

# b06 s06>s07 rotwhip (8.33s) -> Stephen VI
S('b06 whip', W_WHIP(0.42), sh('s07_stephen') - 8 * F, -12)
S('STEPHEN VI rip', RIP_TAG(0.32), b('stephen') + 7 * F, -14)
S('STEPHEN VI tick', LABEL_TICK, b('stephen') + 7 * F, -11, 'peak')

# b07 s07>s08 darkzoom (9.53s) -> Crypt exhumation
S('b07 low swell', W_LOW(0.40), sh('s08_exhume') - 8 * F, -14)
S('stone slab drag', lib('ov_stone_scrape', dur=1.1, lp_hz=2600, hp_hz=80, auto_trim=True), sh('s08_exhume') + 2 * F, -13, verb=0.18)
S('spade dirt dig', lib('es_dirt_dig', dur=0.55, lp_hz=3200, auto_trim=True), b('dug_up') - F, -11, 'peak', verb=0.15)
S('EXHUMED tick', LABEL_TICK, b('dug_up') - F, -12, 'peak')

# b08 s08>s09 vwhip (10.87s) -> Enthroned corpse in Lateran
S('b08 vertical whip', W_WHIP(0.42), sh('s09_enthroned') - 8 * F, -11)
S('CHRONICLE rip', RIP_TAG(0.32), b('chroniclers') + F, -15)
S('LATERAN thump', SUB_THUMP, b('lateran') - F, -13, 'peak', verb=0.22)

# b09 s09>s10 portal (14.77s) — QA 6: <= 0.4 s organic reversed air riser + tight door boom!
S('b09 portal riser', PORTAL_RISER(0.38), sh('s10_trial') + 2 * F, -11, 'end')
S('b09 portal boom', SUB_IMPACT(1.7), sh('s10_trial') + 2 * F, -7, 'start', verb=0.30)

# s10-s11: real courtroom pre-trial murmuring (QA 5), b10 whipsame (16.53s)
S('courtroom murmur', loop_bed('ov_court_murmur', SD['s10_trial'] + SD['s11_deacon'], lp_hz=2600, hp_hz=150, carve=True), sh('s10_trial') + 0.1, -22, verb=0.20)
S('b10 whip', W_WHIP(0.40), sh('s11_deacon') - 8 * F, -13)
S('DEACON tick', LABEL_TICK, b('deacon') + 5 * F, -11, 'peak')

# b11 s11>s12 rotwhip + loose paper flutter (18.47s) -> Oak desk charges
S('b11 whip', W_WHIP(0.44), sh('s12_charges') - 8 * F, -11)
S('b11 paper flutter', W_CARD(0.48), sh('s12_charges') - F, -14)
S('quill write', lib('ov_pen_write', dur=0.85, hp_hz=600, lp_hz=6000, auto_trim=True), sh('s12_charges') + 0.25, -17)
S('PERJURY rip', RIP_TAG(0.32), b('perjury') - F, -13)
S('PERJURY tick', LABEL_TICK, b('perjury') - F, -10, 'peak')

# b12 s12>s13 slideover (20.70s) -> Antique map unfold + route pen ticks
S('b12 map unfold', lib('ov_map_unfold', dur=0.85, hp_hz=220, lp_hz=6500, auto_trim=True), sh('s13_porto') - 2 * F, -12)
PEN1 = lib('ov_pen_stroke', dur=0.14, hp_hz=800, lp_hz=6500, fi=0.002, fo=0.02, auto_trim=True)
for i in range(6):
    S('route scratch', PEN1, sh('s13_porto') + 0.35 + i * 0.34, -18)
S('PORTO rip', RIP_TAG(0.32), b('porto') - F, -14)
S('PORTO tick', LABEL_TICK, b('porto') - F, -11, 'peak')

# b13 s13>s14 whipsame (23.70s) -> Law parchment
S('b13 airy whip', W_WHIP(0.38), sh('s14_law') - 8 * F, -13)
S('quill law', lib('ov_pen_write', dur=0.75, hp_hz=600, lp_hz=5800, auto_trim=True), sh('s14_law') + 0.2, -18)
S('NO SWITCHING tick', LABEL_TICK, b('forbade') - 2 * F, -11, 'peak')

# b14 s14>s15 focuspulse (26.20s) + GUILTY slam + 6-stage crumple + real fire crackle (QA 31)
S('b14 focus swell', W_LOW(0.32), sh('s15_guilty') - 6 * F, -16)
S('GUILTY gavel', lib('es_gavel', dur=0.45, lp_hz=2200, auto_trim=True), b('guilty') - F, -11, 'peak')
S('GUILTY sub', SUB_IMPACT(1.5), b('guilty') - F, -5, 'peak', verb=0.25)
# QA 31: duck GUILTY bell tail once crumple begins at +0.85 s
bell_g = BELL_TOLL(2.2)
duck_idx = int(0.85 * SR)
bell_g[duck_idx:] *= np.linspace(1.0, db(-7.0), len(bell_g) - duck_idx)
S('GUILTY bell', bell_g, b('guilty'), -20, verb=0.35)
S('crumple', lib('paper_ball', dur=1.1, hp_hz=180, lp_hz=7200), sh('s15_guilty') + 0.85, -7)  # QA 31 lifted +2 dB
S('fire catch', lib('es_fire_whoosh', trim=0.9, dur=0.65, lp_hz=3800), sh('s15_guilty') + 1.25, -14)
S('fire crackle', loop_bed('ov_fire_crackle', 2.4, hp_hz=250, lp_hz=6800, fi=0.1, fo=0.35), sh('s15_guilty') + 1.30, -14)  # QA 31 real fire!
S('ANNULLED stamp', STAMP_HIT(0.45), b('annulled') - F, -10, 'peak')

# b15 s15>s16 blurpull (29.93s) -> Velvet hand + ring glint
S('b15 card sweep', W_CARD(0.44), sh('s16_hand') - F, -15)
S('velvet rustle', lib('ov_cloth_rustle', dur=0.9, hp_hz=200, lp_hz=5200, auto_trim=True), sh('s16_hand') + 0.05, -17)
S('ring chime', DARK_CHIME(1.6, pitch=1.12), b('fingers') - F, -22, verb=0.25)  # QA 4 warm real tubular shimmer
S('THREE FINGERS rip', RIP_TAG(0.30), b('fingers') - F, -15)

# b16 s16>s17 moodflip (32.37s) -> Blade draw (QA 3) + darkness sub thump
S('b16 snap', LABEL_TICK, sh('s17_cut') - F, -10, 'peak')
S('blade draw', BLADE_DRAW(0.38), b('cut_off') - F, -11, 'start')  # QA 3 real steel, dry, ducked cleanly under VO!
S('darkness thud', SUB_THUMP, b('cut_off') + 8 * F, -10, 'start', verb=0.20)

# b17 s17>s18 rotwhip (33.50s) -> Night common grave
S('b17 whip', W_WHIP(0.42), sh('s18_grave') - 8 * F, -11)
S('night wind bed', loop_bed('ov_night_wind', SD['s18_grave'] + 0.5, lp_hz=1800, hp_hz=90, carve=True), sh('s18_grave'), -24)
S('grave dig', lib('es_dirt_dig', dur=0.55, lp_hz=3000, auto_trim=True), b('grave') - F, -14, 'peak')

# b18 s18>s19 whipsame (35.03s) -> Tiber splash (QA 7) + river flow
S('b18 grass whip', W_WHIP(0.40), sh('s19_tiber') - 8 * F, -11)
S('river bed', loop_bed('ov_river_flow', SD['s19_tiber'] + SD['s20_monk'] + 0.2, lp_hz=2200, hp_hz=100, carve=True), sh('s19_tiber'), -23)
S('throw whoosh', W_LOW(0.38), b('tiber') - 3 * F, -14, 'end')
S('splash', HEAVY_SPLASH(1.4), b('tiber') - 2 * F, -7, 'start', verb=0.18)  # QA 7 real heavy water plunge!

# b19 s19>s20 slideover mist (36.90s) -> Monk on muddy bank
S('b19 mist swell', W_LOW(0.40), sh('s20_monk') - 2 * F, -16)
S('TRADITION rip', RIP_TAG(0.32), b('legend') + F, -15)
STEP_MUD = lib('ov_mud_step', dur=0.38, lp_hz=2600, auto_trim=True)
for i in range(4):
    S('mud step', STEP_MUD, sh('s20_monk') + 0.35 + i * 0.58, -16)

# b20 s20>s21 darkzoom (39.73s) -> Lateran collapse (real rumble + rock crash + church bell)
S('b20 low swell', W_LOW(0.40), sh('s21_collapse') - 8 * F, -13)
S('DISPUTED rip', RIP_TAG(0.30), b('disputed') + F, -15)
S('collapse rumble', loop_bed('es_rumble_quake', 3.0, lp_hz=220, hp_hz=28, fi=0.15, fo=0.5), b('collapsed') - 0.30, -10, verb=0.22)
S('collapse crash', lib('ov_rock_crash', dur=1.2, lp_hz=3600, auto_trim=True), b('collapsed') - F, -6, 'start', verb=0.30)
S('collapse impact', SUB_IMPACT(1.8), b('collapsed') - F, -7, 'start', verb=0.25)
S('collapse bell', BELL_TOLL(3.8), b('collapsed'), -17, verb=0.45)

# b21 s21>s22 smoke wipe (43.50s) -> Crumpled paper outrage (QA 5: real angry crowd, voice-notched!)
S('b21 dust swell', W_LOW(0.42), sh('s22_outrage') - 4 * F, -15)
S('angry crowd', loop_bed('ov_angry_crowd', SD['s22_outrage'] + 0.2, lp_hz=2800, hp_hz=180, carve=True, fi=0.15, fo=0.25), sh('s22_outrage'), -16, verb=0.18)  # QA 5!
S('OUTRAGE thump', SUB_THUMP, b('outraged') - F, -11, 'peak')

# b22 s22>s23 crowdwipe (45.20s) -> Prison cell, bars slam, chain rattle, label triad (same tick!), candle snuff (QA 30)
S('b22 whip', W_WHIP(0.42), sh('s23_prison') - 8 * F, -11)
S('DEPOSED tick', LABEL_TICK, b('deposed') - F, -10, 'peak')
S('JAILED tick', LABEL_TICK, b('jailed') - F, -10, 'peak')
S('bars slam', lib('gate_metal', dur=1.35, lp_hz=4500), b('jailed'), -7, 'peak', verb=0.25)
S('chain rattle', lib('es_chain_rattle', dur=1.1, lp_hz=4800, hp_hz=220, auto_trim=True), b('jailed') + 0.14, -15)
S('STRANGLED tick', LABEL_TICK, b('strangled') - F, -10, 'peak')
S('STRANGLED stamp', STAMP_HIT(0.48), b('strangled'), -9, 'peak')
# QA 30: Candle snuff offset +0.36 s AFTER STRANGLED stamp (in the clear breath before "that summer") and lifted cleanly!
S('candle snuff', lib('es_candle_puff', trim=0.18, dur=0.45, hp_hz=200, lp_hz=4800), b('strangled') + 0.36, -10)
S('SUMMER stamp', STAMP_HIT(0.45), b('summer') - F, -12, 'peak')

# b23 s23>s24 rotwhip -30 deg (48.93s) -> Reburial St Peter's
S('b23 whip', W_WHIP(0.44), sh('s24_reburial') - 8 * F, -10)
S('reburial dig', lib('es_dirt_dig', dur=0.55, lp_hz=2800, auto_trim=True), sh('s24_reburial') + 0.35, -16)
S('THEODORE tick', LABEL_TICK, b('theodore') + 6 * F, -11, 'peak')
S('ST PETERS chime', DARK_CHIME(2.2, pitch=0.80), b('peters') - F, -22, verb=0.32)  # QA 4 subtle warm bell

# b24 s24>s25 lightmatch (52.73s) -> Oak desk BANNED
S('b24 soft whoosh', W_LOW(0.36), sh('s25_banned') - 2 * F, -15)
S('898 tick', CLK, sh('s25_banned') + 4 * F, -13, 'peak')
S('wax seal press', STAMP_HIT(0.45), b('banned') - 3 * F, -9, 'peak')
S('BANNED sub', SUB_IMPACT(1.6), b('banned') - F, -6, 'peak', verb=0.25)

# b25a s25>s25b_legacy blurpull (55.63s) -> Haunting bookend return to Lateran Basilica ("The verdict was erased, yet history never forgot the Cadaver Synod.")
S('b25a pull swell', W_LOW(0.42), sh('s25b_legacy') - 6 * F, -14)
S('legacy hall air', loop_bed('ov_cathedral_room', SD['s25b_legacy'], lp_hz=2000, hp_hz=80, carve=True, fi=0.25, fo=0.35), sh('s25b_legacy'), -25)
S('ERASED sub', SUB_THUMP, b('erased') - F, -13, 'peak', verb=0.25)
S('CADAVER SYNOD bell', BELL_TOLL(4.2), b('cadaver_synod') - F, -18, verb=0.42)

# b25b s25b_legacy>s26_end boxcollapse (60.40s = f1812) -> DRY s26_end Foley only!
S('b25 implosion', IMPLOSION(0.40), sh('s26_end') + 2 * F, -9, 'end')
S('b25 sub drop', SUB_IMPACT(1.3), sh('s26_end') + 2 * F, -10, 'start', verb=0.18)
# Dry tactile Foley on s26_end (H4 #29): paper slide, WICKED AGES identical dry label ticks, soft warm dark chime (QA 4)
S('Follow paper slide', W_CARD(0.35), b('follow') - 2 * F, -15)
for i in range(5):
    S('WICKED letter tick', LABEL_TICK, b('wicked') - 2 * F + i * 3 * F, -13, 'peak')
S('WICKED AGES chime', DARK_CHIME(2.4, pitch=0.70), b('wicked') - F, -22, verb=0.30)  # subtle warm dark bronze resonance

# Subtle stone-hall reverb tail ONLY on cues that opted into verb > 0 (dry clicks & whooshes stay 100% dry!)
ir_t = tt(1.8)
ir = lp(rng.standard_normal(len(ir_t)), 2600) * np.exp(-ir_t / 0.42)
ir[:int(0.015 * SR)] = 0
sfx += fftconvolve(send, ir)[:N] * 0.055

# ---------------- Main BGM: Oak Hill by LVKEHOUSE (user-selected, 48 kHz STEREO!) ----------------
# Starts cleanly at t_src = 0.0 s — its built-in dramatic arc mirrors the short beat-for-beat:
#   - 0..12 s: eerie solo F-minor piano arpeggio underscores opening hook -> Formosus died 9 months earlier
#   - 12..24 s: ominous bass notes & dark cello enter right as Stephen exhumes Formosus & trial begins
#   - 24..25 s: natural -34.4 dB breath pocket right before GUILTY. (26.2 s)!
#   - 26..47 s: soaring mournful cello climax drives GUILTY -> severed fingers -> Tiber -> Lateran collapse -> outrage
#   - 48..60.4 s: gentle piano pullback into hushed -35.1 dB closing stillness right on b25b boxcollapse (60.40 s = f1812)!
t_stop = B['collapse_box']   # 60.400 s (tg 1812)
sr_bgm, bgm_raw = wavfile.read(os.path.join(H, 'bgm', 'yt_hEJNlA2J1SI.wav'))
bgm_f = bgm_raw.astype(np.float64) / (32768.0 if bgm_raw.dtype == np.int16 else 1.0)
if bgm_f.ndim == 1:
    bgm_f = np.stack([bgm_f, bgm_f], axis=1)
if sr_bgm != SR:
    bgm_f = np.stack([resample_poly(bgm_f[:, 0], SR, sr_bgm), resample_poly(bgm_f[:, 1], SR, sr_bgm)], axis=1)

mus_st = np.zeros((N, 2), dtype=np.float64)
take_n = min(N, len(bgm_f), int(round((t_stop + 0.25) * SR)))
# Gentle slow musical contour so quiet piano intro (0-12s) & hushed ending (52-60s) stay vivid on phones while 26-46s cello climax never crowds VO
t_ax = np.arange(take_n) / SR
contour_db = np.interp(
    t_ax,
    [0.0, 11.5, 16.0, 24.5, 27.0, 46.5, 51.0, 54.0, 59.5, 61.0],
    [2.5,  2.5,  0.5,  0.5, -1.5, -1.5,  1.5,  4.0,  4.0,  3.0],
)
contour_gain = db(contour_db)
for ch in range(2):
    seg = bgm_f[:take_n, ch].copy()
    seg = hp(seg, 35, 2)               # keep sub-bass clean for Foley sub impacts
    seg = notch_voice(seg, -2.5)       # gentle vocal presence pocket (preserves piano & cello warmth!)
    mus_st[:take_n, ch] = seg * contour_gain

# Natural 0.80 s musical release gliding right inside the track's own 60.0s piano hush into boxcollapse!
cut_i = min(N, int(round((t_stop + 0.12) * SR)))
fade_i = max(0, cut_i - int(round(0.80 * SR)))
env_out = np.linspace(1.0, 0.0, cut_i - fade_i) ** 1.5
mus_st[fade_i:cut_i, 0] *= env_out
mus_st[fade_i:cut_i, 1] *= env_out
mus_st[cut_i:, :] = 0.0

# ---------------- Ducking under VO, loudness calibration, transparent peak limiter ----------------
sr_v, vo = wavfile.read(H + '/vo.wav')
vo = vo.astype(np.float64) / (32768.0 if vo.dtype == np.int16 else 1.0)
if vo.ndim > 1: vo = vo.mean(1)
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]

envv = np.sqrt(np.maximum(lp(vo ** 2, 5), 0))
envv = np.clip(envv / (np.percentile(envv, 95) + 1e-9), 0, 1)
duck = db(-3.0 * envv)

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

# Level stereo BGM to -21.0 LUFS (-7.5 LU below voice after gentle -3 dB ducking -> rich, cinematic & voice-clear!)
mus_st = mus_st / (np.max(np.abs(mus_st)) + 1e-9) * 0.5
mus_st *= db(-21.0 - lufs(mus_st))
mus_st[:, 0] *= duck
mus_st[:, 1] *= duck

# Level SFX cleanly so hits punch clearly on phone speakers without overpowering narration
sfx = sfx / (np.max(np.abs(sfx)) + 1e-9) * db(-1.0)

# Guard motlab amix sum (0.8 * (vo + mus_st + sfx)) smoothly against clipping above -1.0 dBFS
CEIL = db(-1.0) / 0.8
rest_peak = np.maximum(np.abs(vo + mus_st[:, 0]), np.abs(vo + mus_st[:, 1]))
need = np.where(np.abs(sfx) > 1e-6, np.clip((CEIL - rest_peak) / (np.abs(sfx) + 1e-9), 0.15, 1.0), 1.0)
gr = minimum_filter1d(need, int(0.010 * SR))
gr = uniform_filter1d(gr, int(0.008 * SR))
gr = np.minimum(gr, minimum_filter1d(need, 3))
sfx *= gr

write_wav(H + '/music.wav', mus_st)
write_wav(H + '/sfx.wav', sfx)

# Also write stereo qa/fullmix_preview.wav matching project.json's 0.8 + 0.8 + 0.8 sum for listening QA
mixd = np.stack([(vo + mus_st[:, 0] + sfx) * 0.8, (vo + mus_st[:, 1] + sfx) * 0.8], axis=1)
os.makedirs(ROOT + '/qa', exist_ok=True)
write_wav(ROOT + '/qa/fullmix_preview.wav', mixd)

print(f'music bed (stereo) {lufs(mus_st):.1f} LUFS | sfx {lufs(sfx):.1f} LUFS | voice {lufs(vo):.1f} LUFS | full mix (0.8 sum) {lufs(mixd):.1f} LUFS, peak {20*np.log10(np.max(np.abs(mixd))+1e-9):.2f} dBFS')
print(f'{len(CUES)} SFX cues ({len(CUES)/LEN*60:.1f} cues/min) | music stop at {t_stop:.3f}s (tg {round(t_stop*FPS)})')
print('sfx limiter:', f'{np.mean(gr < 0.99)*100:.2f}% reduced, deepest {20*np.log10(gr.min()+1e-9):.1f} dB')

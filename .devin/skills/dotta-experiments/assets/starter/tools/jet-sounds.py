# Makes the sounds of f35, src/flat/f35/sounds/*.ogg, and puts the pilots on the radio, src/flat/f35/voices/*.ogg.   python tools/jet-sounds.py [voices]
# The flight itself is built from noise and air: engine, wind, rockets, blasts, flares, the gun, the tones in the cockpit. What is hung under the wings clicks with the recordings in tools/foley (Kenney, CC0).
# What lies in tools/effects/<name>.mp3 (ElevenLabs, tools/jet-effects.mjs) takes the place of the built sound of that name.
# voices: takes tools/voices/<pilot>/<nn>.mp3 or .wav, clean speech in the order of tools/jet-lines.json, and sends it through a cockpit radio.
import glob, json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
R, HERE = 48000, os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'src', 'flat', 'f35', 'sounds'); rng = np.random.default_rng(35)
filt = lambda x, kind, f, n=2: sosfilt(butter(n, f, kind, fs=R, output='sos'), x); noise = lambda n: rng.standard_normal(n); T = lambda s: np.arange(int(R * s)) / R; one = lambda x: x / max(1e-9, np.abs(x).max()); lvl = lambda x: x / max(1e-9, x.std())
def spoken_for(name, loop): # an effect made by ElevenLabs (tools/jet-effects.mjs), set on its moment: a bang begins at once, a jet that passes is loudest at 0.62 s as in pass_by
    p = os.path.join(HERE, 'effects', name + '.mp3')
    if not os.path.exists(p): return None
    x, r = sf.read(p); x = x.mean(1) if x.ndim > 1 else x; x = one(resample_poly(x, R // 300, r // 300) if r != R else x); w = int(R * 0.01); e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same'))
    if loop: x = x[int(R * 0.05):-int(R * 0.05)]; e = np.sqrt(np.maximum(1e-12, fftconvolve(x ** 2, np.ones(R // 2) / (R // 2), 'same'))); return circle(x / np.maximum(e, 0.3 * np.median(e)) * np.median(e))
    at = np.argmax(e) - int(0.62 * R) if name.startswith('pass') else np.flatnonzero(e > 0.33 * e.max())[0] - int(0.012 * R); x = x[at:] if at > 0 else np.concatenate([np.zeros(-at), x]); return x * np.clip((len(x) - np.arange(len(x))) / (0.55 * len(x)), 0, 1) ** 1.5 if name.startswith('ignite') else x
def save(name, x, loud=-16, loop=False, q=0.5, to=OUT):
    if to == OUT: made = spoken_for(name, loop); x = x if made is None else made + 0.75 * filt(np.resize(x, len(made)), 'low', 170) * made.std() / x.std() if name.startswith('engine') else made # the made engine is thin, the built one gives it its chest
    x = filt(x, 'high', 32) if not loop else x; n = int(R * 0.12); rms = np.sqrt(np.convolve(x ** 2, np.ones(n) / n, 'same').max()); x = x * 10 ** (loud / 20) / rms; x = np.where(np.abs(x) > 0.7, np.sign(x) * (0.7 + 0.27 * np.tanh((np.abs(x) - 0.7) / 0.27)), x)
    if not loop: f = min(len(x) // 3, int(R * 0.05)); x[-f:] *= np.linspace(1, 0, f) ** 2; x[:24] *= np.linspace(0, 1, 24)
    os.makedirs(to, exist_ok=True); p = os.path.join(to, name + '.ogg'); 
    with sf.SoundFile(p, 'w', R, 1, format='OGG', subtype='VORBIS', compression_level=1 - q) as f: f.write(x.astype(np.float32))
    return x
def circle(x, over=0.6): k = int(R * over); u = np.linspace(0, 1, k); y = x[:-k].copy(); y[:k] = y[:k] * np.sqrt(u) + x[-k:] * np.sqrt(1 - u); return y  # its end runs into its beginning
def recording(name, p=1.0): x, r = sf.read(os.path.join(HERE, 'foley', name + '.ogg')); x = x.mean(1) if x.ndim > 1 else x; x = resample_poly(x, R // 300, r // 300) if r != R else x; return one(np.interp(np.arange(0, len(x) - 1, p), np.arange(len(x)), x))
def put(x, y, at, g=1.0): i = int(at * R); n = min(len(y), len(x) - i); x[i:i + n] += y[:n] * g; return x
slow = lambda n, f: lvl(filt(np.concatenate([noise(R), noise(n)]), 'low', f, 1)[R:])  # a value that wanders

def engine(): # seen from outside, close by: a wide roar that tears a little, deep pressure below, the thin whistle of the blades
    n = int(R * 6.6); t = np.arange(n) / R; x = lvl(filt(noise(n), 'band', (45, 170))) * 1.0 + lvl(filt(noise(n), 'band', (170, 620))) * 0.62 * (1 + 0.16 * slow(n, 7)) + lvl(filt(noise(n), 'band', (620, 2200))) * 0.2 * (1 + 0.3 * slow(n, 16)); x += 0.022 * np.sin(2 * np.pi * np.cumsum(2350 + 9 * slow(n, 1.5)) / R) + 0.012 * np.sin(2 * np.pi * np.cumsum(3540 + 12 * slow(n, 1.5)) / R); return circle(np.tanh(x * 0.55))
def burner(): # the afterburner: raw fire that crackles, far louder below than the engine alone
    n = int(R * 5.6); x = lvl(filt(noise(n), 'band', (38, 130))) * 1.2 * (1 + 0.22 * slow(n, 6)) + lvl(filt(noise(n), 'band', (130, 700))) * 0.75 * (1 + 0.35 * slow(n, 24)); k = int(R * 0.012); e = np.exp(-np.arange(k) / R / 0.0028)
    for at in np.cumsum(rng.exponential(0.021, 330)): (at < n / R - 0.02) and put(x, filt(noise(k), 'band', (300, 3800)) * e, at, rng.uniform(0.6, 2.4))
    return circle(np.tanh(x * 0.6))
def ignite(i): # it lights: a breath in, a thump, and the roar that opens behind it
    t = T(1.5); n = len(t); u = t - 0.13; x = lvl(filt(noise(n), 'band', (900, 4200))) * np.where(u < 0, np.exp(u / 0.05), np.exp(-u / 0.05)) * 0.3; go = (u > 0) * np.exp(-np.clip(u, 0, 9) / 0.4); x += lvl(filt(noise(n), 'band', (45, 420))) * go * 1.1 * (1 + 0.3 * slow(n, 20)); x += np.sin(2 * np.pi * np.cumsum(34 + 60 * np.exp(-np.clip(u, 0, 9) / 0.07)) / R) * (u > 0) * np.exp(-np.clip(u, 0, 9) / 0.2) * 1.8; return np.tanh(x * 0.8)
def splash(): t = T(2.2); n = len(t); return lvl(filt(noise(n), 'low', 300)) * np.exp(-t / 0.16) * 1.2 + lvl(filt(noise(n), 'band', (500, 5200))) * np.clip(t / 0.06, 0, 1) * np.exp(-t / 0.5) * 0.7 * (1 + 0.4 * slow(n, 30))
def wind(): n = int(R * 6.6); x = lvl(filt(noise(n), 'band', (380, 1500))) * (1 + 0.28 * slow(n, 1.2)) + lvl(filt(noise(n), 'band', (1500, 5200))) * 0.36 * (1 + 0.5 * slow(n, 2.4)); return circle(x)
def warning(): # something hunts us: two tones that chase each other
    t = T(0.72); f = np.where((t * 1000 / 90).astype(int) % 2 == 0, 1180, 1560); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / R)) * 0.5; x = filt(filt(x, 'low', 3600), 'high', 500); return x * np.clip((0.7 - t) / 0.01, 0, 1)
def lock(): t = T(0.62); x = np.zeros(len(t)); [put(x, np.sin(2 * np.pi * f * T(d)) * np.hanning(int(R * d)) ** 0.2, at, 0.7) for at, d, f in ((0, 0.055, 1320), (0.1, 0.055, 1320), (0.2, 0.34, 1760))]; return filt(np.tanh(x * 1.6), 'low', 4200)
def rocket(i): # it drops, lights with a crack, tears away and is gone
    t = T(2.3); n = len(t); far = np.exp(-np.clip(t - 0.12, 0, 9) / 0.62); x = np.zeros(n); go = np.clip((t - 0.09) / 0.03, 0, 1); cut = 5200 * np.exp(-np.clip(t - 0.1, 0, 9) / 0.75) + 260
    a = lvl(filt(noise(n), 'band', (90, 420))) * 1.0 + lvl(filt(noise(n), 'band', (420, 1800))) * 0.75 * (1 + 0.35 * slow(n, 40)); b = lvl(filt(noise(n), 'band', (1800, 7000))) * 0.55 * np.clip(cut / 5200, 0, 1); x += (a + b) * go * far; x += one(filt(noise(n), 'low', 900)) * np.exp(-np.clip(t - 0.09, 0, 9) / 0.035) * (t > 0.09) * 5; put(x, recording('impactMetal_heavy_000', 0.8 + 0.06 * i), 0, 1.5); return np.tanh(x * 0.6)
def drop(i): x = np.zeros(int(R * 0.5)); put(x, recording('impactMetal_heavy_001', 0.72 + 0.07 * i), 0, 1); put(x, recording('impactPunch_heavy_001', 0.9), 0.012, 0.7); return put(x, filt(noise(int(R * 0.3)), 'band', (700, 3000)) * np.exp(-T(0.3) / 0.05), 0.02, 0.12)
def blast(i, long, deep): # high up there are no walls: a hard front, the ball that rolls, and its thunder that comes down for a long time
    t = T(long); n = len(t); x = lvl(filt(noise(n), 'low', 1600)) * np.exp(-t / 0.07) * 1.6 + lvl(filt(noise(n), 'band', (deep, 260))) * np.exp(-t / (long * 0.2)) * 1.3 * (1 + 0.3 * slow(n, 9)) + lvl(filt(noise(n), 'band', (240, 900))) * np.exp(-t / (long * 0.11)) * 0.7 * (1 + 0.5 * slow(n, 22)); x += np.sin(2 * np.pi * np.cumsum(38 + 74 * np.exp(-t / 0.08)) / R) * np.exp(-t / 0.24) * 1.7
    for _ in range(int(long * 7)): d = rng.uniform(0.12, long * 0.6); k = int(R * 0.05); put(x, filt(noise(k), 'band', (500, 2600)) * np.exp(-np.arange(k) / R / 0.011), d, rng.uniform(0.2, 0.8) * np.exp(-d / (long * 0.3)))
    return np.tanh(x * 0.85) * np.clip((long - t) / (long * 0.4), 0, 1)
def flare(i): t = T(0.75); n = len(t); return one(filt(noise(n), 'band', (180, 900))) * np.exp(-t / 0.028) * 1.2 + one(filt(noise(n), 'band', (2400, 8000))) * np.exp(-t / 0.2) * 0.34 * (1 + 0.5 * slow(n, 60)) * np.clip(t / 0.01, 0, 1)
def cannon(): # 3000 rounds a minute melt into one tearing roar
    n = int(R * 1.0); x = np.zeros(n); k = int(R * 0.03); e = np.exp(-np.arange(k) / R / 0.0065)
    for s in range(50): put(x, (lvl(filt(noise(k), 'low', 1900)) + 0.4 * lvl(filt(noise(k), 'high', 2500))) * e, s * 0.02, rng.uniform(0.85, 1.1))
    x += 0.35 * lvl(filt(noise(n), 'band', (80, 300))); return np.tanh(x * 0.75)
def pass_by(i): # a jet that shoots past: a rising hiss, the blow when it is beside us, then the low roar that falls in pitch
    t = T(3.0); n = len(t); at = 0.62; u = t - at; near = 1 / (1 + (u / 0.085) ** 2) ** 0.62; near = np.where(u > 0, 1 / (1 + (u / 0.34) ** 2) ** 0.75, near); pitch = 1.32 - 0.62 / (1 + np.exp(-u / 0.075)); at2 = np.cumsum(pitch); src = np.tanh((lvl(filt(noise(int(n * 1.6)), 'band', (110, 520))) + 0.65 * lvl(filt(noise(int(n * 1.6)), 'band', (520, 2600)))) * 0.6); x = np.interp(at2, np.arange(len(src)), src); x += np.sin(2 * np.pi * np.cumsum(2150 * pitch) / R) * 0.07
    hiss = lvl(filt(noise(n), 'band', (1600, 6500))) * np.where(u < 0, np.exp(u / 0.16), np.exp(-u / 0.1)) * 0.42; thump = lvl(filt(noise(n), 'low', 130)) * np.where(u < 0, np.exp(u / 0.03), np.exp(-u / 0.22)) * 0.9; return np.tanh(x * near + hiss + thump)
def turn(i): t = T(1.7); n = len(t); e = np.sin(np.pi * np.clip(t / 1.7, 0, 1)) ** 2; return (lvl(filt(noise(n), 'band', (130, 620))) + 0.5 * lvl(filt(noise(n), 'band', (620, 1900))) * (1 + 0.4 * slow(n, 12))) * e  # the air that tears off the wings in a hard pull
def join(): # somebody joins the channel: two soft notes, the second one higher
    x = np.zeros(int(R * 0.55)); t = T(0.4); [put(x, (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.05)) * np.exp(-t / d) * np.clip(t / 0.004, 0, 1), at, g) for f, at, d, g in ((587.3, 0, 0.07, 0.8), (880, 0.095, 0.13, 1))]; return filt(x, 'low', 4200)
def eject(): # a charge throws the seat out, its rocket tears it upward and is burnt out at once
    t = T(1.5); n = len(t); go = np.clip((t - 0.03) / 0.02, 0, 1) * np.where(t < 0.55, 1, np.exp(-np.clip(t - 0.55, 0, 9) / 0.16)); x = lvl(filt(noise(n), 'low', 1300)) * np.exp(-t / 0.05) * 1.8 + (lvl(filt(noise(n), 'band', (160, 900))) * (1 + 0.4 * slow(n, 45)) + 0.6 * lvl(filt(noise(n), 'band', (1200, 5200)))) * go * 0.7; return np.tanh(x * 0.9)
def chute(): # cloth that streams and beats, then takes the air with a deep clap
    t = T(1.7); n = len(t); u = t - 0.34; beat = 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(17 + 9 * t) / R); x = lvl(filt(noise(n), 'band', (500, 3200))) * beat ** 3 * np.where(u < 0, 0.5, 0.42 * np.exp(-np.clip(u, 0, 9) / 0.3)) + (u > 0) * (lvl(filt(noise(n), 'band', (70, 420))) * np.exp(-np.clip(u, 0, 9) / 0.11) * 1.7 + lvl(filt(noise(n), 'band', (420, 1500))) * np.exp(-np.clip(u, 0, 9) / 0.05)); return np.tanh(x * 0.8)
def garble(i): # the other side's channel, scrambled: one hears that he shouts, not what
    long = (1.0, 0.75, 1.35)[i]; t = T(long); n = len(t); syl = np.clip(np.sin(2 * np.pi * (5.6 + i * 0.4) * t - 0.6) + 0.35, 0, 1) ** 0.6; f = 150 * (1 + 0.16 * slow(n, 5)) * (1.35 - 0.3 * t / long); src = 2 * ((np.cumsum(f) / R) % 1) - 1; k = int(R / 11); x = np.zeros(n)
    for a in range(0, n, k): F1, F2 = rng.uniform(420, 850), rng.uniform(1000, 2100); s = src[a:a + k]; x[a:a + k] = lvl(filt(s, 'band', (F1 * 0.85, F1 * 1.15))) + 0.7 * lvl(filt(s, 'band', (F2 * 0.9, F2 * 1.1)))
    x = x * syl * (0.75 + 0.25 * np.sign(np.sin(2 * np.pi * 92 * t))) + 0.12 * noise(n); return filt(filt(np.tanh(x * 1.2), 'low', 2600), 'high', 420)
def fit(i): x = np.zeros(int(R * 0.4)); put(x, recording(['impactMetal_medium_000', 'impactMetal_light_001', 'impactPlate_light_003'][i], 0.86), 0, 0.8); return put(x, recording('impactMetal_heavy_000', 1.15), 0.055, 0.5)
def squelch(open_): # the key of the radio
    n = int(R * (0.075 if open_ else 0.17)); t = np.arange(n) / R; x = lvl(filt(noise(n), 'band', (500, 3000))) * (np.exp(-t / 0.02) * 0.5 + 0.12 if open_ else np.exp(-t / 0.055) * (t > 0.012) * 0.6); return put(x, np.sin(2 * np.pi * 900 * T(0.006)) * np.exp(-T(0.006) / 0.002), 0, 1.6)
def radio(x, i=0): # a mask and an old set: only the middle of the voice comes through, pressed flat, a little torn, with its own hiss while the key is down
    x = one(x); keep = np.flatnonzero(np.abs(x) > 0.02); x = x[max(0, keep[0] - 300):keep[-1] + 2400]; x = filt(filt(x, 'high', 380, 3), 'low', 3100, 4); x = x + 0.9 * filt(x, 'band', (1500, 2500), 1); x = one(x)
    env = np.sqrt(np.maximum(filt(x ** 2, 'low', 16, 1), 1e-7)); x = x * (np.maximum(env, 0.012) / 0.16) ** -0.62; x = np.tanh(one(x) * 3.1); low = np.repeat(x[::5], 5)[:len(x)]; x = 0.62 * x + 0.38 * low; x = filt(filt(x, 'low', 3300, 3), 'high', 340, 2)  # a coarse converter
    cup = np.zeros(int(R * 0.006)); cup[0] = 1; cup[int(R * 0.0011)] = 0.42; cup[int(R * 0.0024)] = -0.3; x = fftconvolve(x, cup)[:len(x)]; n = len(x); x = one(x) + lvl(filt(noise(n), 'band', (500, 3000))) * 0.022 * (1 + 0.5 * slow(n, 5)); a, b = squelch(True), squelch(False); return np.concatenate([one(a) * 0.34, x, one(b) * 0.36])
# where the pauses between the parts of a sentence lie, so that letters, mouth and moves can keep to the voice: [[letters so far, seconds], ...]
HEAVY = ('Nnnine', 'Hhhold') # how the lines begin that are spoken under nine g
def heavy(x): # the mask pressed into the face: slower and lower, the pitch sways like a drunkard's, the bright part of the voice is gone, and it trembles with the strain
    w = int(R * 0.02); e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same')); quiet = e < 0.05 * e.max(); ends = np.flatnonzero(np.diff(np.concatenate([[0], quiet.astype(int), [0]]))); keep = np.ones(len(x), bool) # no long pauses: the pull is over in a few seconds
    for i, j in zip(ends[::2], ends[1::2]):
        if j - i > 0.16 * R: keep[i + int(0.08 * R):j - int(0.08 * R)] = False
    x = x[keep]; n = len(x); t = np.arange(int(n / 0.8)) / R; at = np.cumsum(0.89 + 0.055 * np.sin(2 * np.pi * 0.83 * t + 0.6) + 0.03 * np.sin(2 * np.pi * 2.1 * t)); at = at[at < n - 1]; x = one(np.interp(at, np.arange(n), x)); t = t[:len(x)]
    dull = filt(filt(x, 'low', 760), 'low', 1500); return one((dull + 0.13 * x) * (1 + 0.16 * np.sin(2 * np.pi * (9 + 1.5 * np.sin(t * 2)) * t)))
def marks(x, text):
    import re
    x = one(x); keep = np.flatnonzero(np.abs(x) > 0.02); x = x[max(0, keep[0] - 300):keep[-1] + 2400]; start, end = 0.075, 0.075 + (keep[-1] - keep[0]) / R; cuts = [m.span() for m in re.finditer(r'[.,!?]+\s+', text)]; w = int(R * 0.01); e = np.array([np.sqrt((x[i:i + w] ** 2).mean()) for i in range(0, len(x) - w, w)]); low = e < 0.045 * e.max(); runs = []; i = 0
    while i < len(low):
        j = i
        while j < len(low) and low[j]: j += 1
        if j - i >= 4 and i > 4 and j < len(low) - 6: runs.append((i, j))
        i = max(j, i + 1)
    runs = sorted(sorted(runs, key=lambda r: r[0] - r[1])[:len(cuts)]); out = [[0, round(start, 2)]]
    if len(runs) == len(cuts):
        for (a, b), (i, j) in zip(cuts, runs): out += [[a, round(start + i * 0.01, 2)], [b, round(start + j * 0.01, 2)]]
    return out + [[len(text), round(end, 2)]]
if __name__ == '__main__':
    if 'voices' in sys.argv:
        lines = json.load(open(os.path.join(HERE, 'jet-lines.json'), encoding='utf8')); src = os.path.join(HERE, 'voices') if '--from' not in sys.argv else sys.argv[sys.argv.index('--from') + 1]; to = os.path.join(HERE, '..', 'src', 'flat', 'f35', 'voices') if '--to' not in sys.argv else sys.argv[sys.argv.index('--to') + 1]; book = {}
        for who, list_ in lines.items():
            for i, text in enumerate(list_):
                p = next(iter(sorted(glob.glob(os.path.join(src, who, f'{i:02d}.*')))), None)
                if not p: print('missing', who, i, text); continue
                x, r = sf.read(p); x = x.mean(1) if x.ndim > 1 else x; g = np.gcd(r, R); x = resample_poly(x, R // g, r // g); x = heavy(x) if text.startswith(HEAVY) else x; y = save(f'{who}-{i}', radio(x, i), -17, q=0.35, to=to); book.setdefault(who, {})[text] = [i, round(len(y) / R, 2), marks(x, text)]
        os.makedirs(to, exist_ok=True); json.dump(book, open(os.path.join(to, 'lines.json'), 'w', encoding='utf8'), indent=0, ensure_ascii=False); print({k: len(v) for k, v in book.items()}, 'voices'); sys.exit()
    save('engine-0', engine(), -20, True); save('burner-0', burner(), -18, True); save('ignite-0', ignite(0), -16); save('ignite-1', ignite(1), -16); save('splash-0', splash(), -17); save('wind-0', wind(), -22, True); save('cannon-0', cannon(), -17, True); save('warning-0', warning(), -23); save('lock-0', lock(), -24);
    for i in range(3): save(f'rocket-{i}', rocket(i), -16); save(f'flare-{i}', flare(i), -23); save(f'fit-{i}', fit(i), -25); save(f'blast-{i}', blast(i, 2.4, 40), -14)
    for i in range(2): save(f'drop-{i}', drop(i), -21); save(f'pass-{i}', pass_by(i), -13); save(f'turn-{i}', turn(i), -23); save(f'boom-{i}', blast(i, 3.8, 34), -12)
    save('join-0', join(), -25); save('eject-0', eject(), -14); save('chute-0', chute(), -16); [save(f'garble-{i}', garble(i), -22) for i in range(3)]
    for p in sorted(glob.glob(os.path.join(OUT, '*.ogg'))): x, r = sf.read(p); print(f'{os.path.basename(p):14} {len(x) / r:5.2f} s  peak {np.abs(x).max():.2f}  {os.path.getsize(p) // 1024} kB')

"""Genera bases musicales propias (sin derechos de terceros) para los vídeos: assets/music/*.mp3.
Síntesis simple con numpy: bombo suave, bajo, acordes y arpegio. Uso: python tools/make_music.py"""
import subprocess, sys, wave
from pathlib import Path
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from reelbot.ffmpeg import FFMPEG

SR = 44100
OUT = Path(__file__).resolve().parents[1] / "assets" / "music"
NOTE = lambda n: 440.0 * 2 ** ((n - 69) / 12)


def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / r)


def tone(freq, dur, kind="sine", a=0.005, r=0.25):
    n = int(dur * SR)
    t = np.arange(n) / SR
    if kind == "tri":
        w = 2 * np.abs(2 * (t * freq % 1) - 1) - 1
    elif kind == "soft":  # seno + armónicos suaves (tipo piano eléctrico)
        w = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(4 * np.pi * freq * t) + 0.12 * np.sin(6 * np.pi * freq * t)
    else:
        w = np.sin(2 * np.pi * freq * t)
    return w * env(n, a, r)


def kick(dur=0.3):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 110 * np.exp(-t * 28) + 45
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)


def hat(dur=0.05, rng=None):
    n = int(dur * SR)
    x = rng.standard_normal(n)
    x = np.diff(x, prepend=0)  # paso alto barato
    return x * np.exp(-np.arange(n) / SR * 90) * 0.5


def add(buf, x, at, g=1.0):
    i = int(at * SR)
    j = min(len(buf), i + len(x))
    if i < len(buf):
        buf[i:j] += x[: j - i] * g


def track(name, bpm, prog, arp, seed, swing=0.0):
    rng = np.random.default_rng(seed)
    beat = 60 / bpm
    bars = len(prog) * 2
    total = bars * 4 * beat
    buf = np.zeros(int(total * SR) + SR)
    for b in range(bars):
        root, chord = prog[b % len(prog)]
        t0 = b * 4 * beat
        for k in range(4):  # bombo en 1 y 3, toque fantasma antes del 3
            if k in (0, 2):
                add(buf, kick(), t0 + k * beat, 0.9)
        add(buf, kick(), t0 + 1.75 * beat, 0.35)
        for k in range(8):  # charles en corcheas con algo de swing
            add(buf, hat(rng=rng), t0 + k * beat / 2 + (swing * beat / 2 if k % 2 else 0), 0.22 if k % 2 else 0.12)
        for k in (0, 1.5, 2.5):  # bajo
            add(buf, tone(NOTE(root - 12), beat * 0.9, "tri", r=0.35), t0 + k * beat, 0.42)
        for n in chord:  # colchón de acordes
            add(buf, tone(NOTE(n), beat * 4, "soft", a=0.08, r=1.6), t0, 0.11)
        for k in range(8):  # arpegio
            n = chord[arp[k % len(arp)] % len(chord)] + 12
            add(buf, tone(NOTE(n), beat * 0.5, "soft", r=0.18), t0 + k * beat / 2 + (swing * beat / 2 if k % 2 else 0), 0.16)
    buf = buf[: int(total * SR)]
    buf = np.tanh(buf * 1.2)
    buf /= np.max(np.abs(buf)) * 1.12
    OUT.mkdir(parents=True, exist_ok=True)
    wav = OUT / f"{name}.wav"
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((buf * 32767).astype("<i2").tobytes())
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", str(wav), "-b:a", "128k", str(OUT / f"{name}.mp3")], check=True)
    wav.unlink()
    print(name, round(total, 1), "s")


if __name__ == "__main__":
    Am, F, C, G = (57, [57, 60, 64]), (53, [53, 57, 60]), (48, [55, 60, 64]), (55, [55, 59, 62])
    Dm, Em = (50, [57, 62, 65]), (52, [55, 59, 64])
    track("bed_curious", 104, [Am, F, C, G], [0, 1, 2, 1, 0, 2, 1, 2], 1, swing=0.12)
    track("bed_drive", 116, [Dm, F, C, G], [0, 2, 1, 2, 0, 1, 2, 1], 2)
    track("bed_mystery", 96, [Am, Em, F, G], [2, 1, 0, 1, 2, 0, 1, 0], 3, swing=0.18)

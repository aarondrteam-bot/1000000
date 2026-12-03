"""Voz en off gratuita con Edge TTS, con tiempos por palabra para los subtítulos."""
from __future__ import annotations

import asyncio
import subprocess
import time
import wave
from pathlib import Path

import edge_tts

from .ffmpeg import FFMPEG

SR = 44100
GAP = 0.06  # silencio entre escenas (s)


async def _synth(text: str, voice: str, rate: str, mp3: Path) -> list[dict]:
    comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    words = []
    with open(mp3, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "text": chunk["text"],
                    "start": chunk["offset"] / 1e7,
                    "end": (chunk["offset"] + chunk["duration"]) / 1e7,
                })
    return words


def _to_wav(mp3: Path, wav: Path) -> None:
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", str(mp3), "-ac", "1", "-ar", str(SR), str(wav)], check=True)


def synthesize(scenes: list[dict], voice: str, rate: str, workdir: Path) -> tuple[Path, list[dict]]:
    """Sintetiza cada escena, las une y devuelve (wav_final, escenas con tiempos).

    A cada escena se le añaden: start, end y words=[{text,start,end}] en tiempo absoluto.
    """
    workdir.mkdir(parents=True, exist_ok=True)
    frames_all = b""
    t = 0.0
    out_scenes = []
    for i, sc in enumerate(scenes):
        mp3, wav = workdir / f"v{i:02d}.mp3", workdir / f"v{i:02d}.wav"
        for attempt in range(4):  # el servicio a veces corta la conexión: reintenta
            try:
                words = asyncio.run(_synth(sc["say"], voice, rate, mp3))
                if words:
                    break
            except Exception as e:  # noqa: BLE001
                if attempt == 3:
                    raise
                print(f"[tts] reintento {attempt + 1}: {e}")
            time.sleep(3 * (attempt + 1))
        _to_wav(mp3, wav)
        with wave.open(str(wav)) as w:
            frames = w.readframes(w.getnframes())
            dur = w.getnframes() / SR
        gap = b"\x00\x00" * int(SR * GAP)
        frames_all += frames + gap
        out_scenes.append({
            **sc,
            "start": t,
            "end": t + dur + GAP,
            "words": [{**wd, "start": wd["start"] + t, "end": wd["end"] + t} for wd in words],
        })
        t += dur + GAP
    final = workdir / "voice.wav"
    with wave.open(str(final), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(frames_all)
    return final, out_scenes

"""Clips de fondo por escena: vídeo de stock gratis de Pexels o fondo animado de respaldo."""
from __future__ import annotations

import hashlib
import os
import random
from pathlib import Path

import requests

from . import ffmpeg
from .config import ROOT

W, H, FPS = 1080, 1920, 30
CACHE = ROOT / ".cache" / "pexels"
PALETTES = [
    ("0x02040c", "0x0a2a6b", "0x1e8aff"),
    ("0x03060f", "0x101a3a", "0x00c2ff"),
    ("0x050508", "0x1a1050", "0x3d7bff"),
]


def _pexels_search(query: str, exclude: set[int]) -> tuple[int, str] | None:
    key = os.environ.get("PEXELS_API_KEY")
    if not key:
        return None
    r = requests.get(
        "https://api.pexels.com/videos/search",
        params={"query": query, "orientation": "portrait", "per_page": 15, "size": "medium"},
        headers={"Authorization": key},
        timeout=30,
    )
    if not r.ok:
        return None
    videos = [v for v in r.json().get("videos", []) if v["id"] not in exclude and v.get("duration", 0) >= 3]
    random.shuffle(videos)
    for v in videos:
        files = [f for f in v["video_files"] if f.get("file_type") == "video/mp4"
                 and (f.get("height") or 0) >= 1280 and (f.get("height") or 0) > (f.get("width") or 0)]
        if files:
            best = min(files, key=lambda f: abs(f["height"] - 1920))
            return v["id"], best["link"]
    return None


def _download(url: str) -> Path:
    CACHE.mkdir(parents=True, exist_ok=True)
    p = CACHE / (hashlib.sha1(url.encode()).hexdigest()[:16] + ".mp4")
    if not p.exists():
        with requests.get(url, stream=True, timeout=120) as r:
            r.raise_for_status()
            with open(p, "wb") as f:
                for chunk in r.iter_content(1 << 20):
                    f.write(chunk)
    return p


def _fit_filter(dur: float, zoom_in: bool) -> str:
    # Cubre 9:16, recorta al centro y añade un zoom lento para dar dinamismo
    z = "1+0.06*t/{d}".format(d=max(dur, 0.1)) if zoom_in else "1.06-0.06*t/{d}".format(d=max(dur, 0.1))
    return (
        f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
        f"scale=w='trunc(iw*({z})/2)*2':h='trunc(ih*({z})/2)*2':eval=frame,crop={W}:{H},"
        f"fps={FPS},format=yuv420p,eq=brightness=-0.06:saturation=1.1"
    )


def stock_clip(src: Path, dur: float, out: Path) -> None:
    ffmpeg.run(["-stream_loop", "-1", "-i", str(src), "-t", f"{dur:.3f}", "-an",
                "-vf", _fit_filter(dur, random.random() < 0.6),
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", str(out)])


def fallback_clip(dur: float, out: Path, idx: int) -> None:
    c0, c1, c2 = PALETTES[idx % len(PALETTES)]
    src = f"gradients=s={W}x{H}:c0={c0}:c1={c1}:c2={c2}:n=3:speed=0.015:r={FPS}:d={dur:.3f}"
    vf = "noise=alls=6:allf=t,vignette=PI/4,format=yuv420p"
    ffmpeg.run(["-f", "lavfi", "-i", src, "-vf", vf, "-t", f"{dur:.3f}",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", str(out)])


def image_clip(src: Path, dur: float, out: Path, idx: int) -> None:
    """Imagen fija (p. ej. generada con IA en Google Flow) con zoom/paneo lento."""
    frames = max(int(dur * FPS), 1)
    zoom = "min(1+0.0009*on,1.15)" if idx % 2 == 0 else "max(1.15-0.0009*on,1.0)"
    vf = (f"scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
          f"zoompan=z='{zoom}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS},"
          "format=yuv420p")
    ffmpeg.run(["-loop", "1", "-i", str(src), "-t", f"{dur:.3f}", "-vf", vf,
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", str(out)])


def build_scene_clips(scenes: list[dict], workdir: Path, mode: str) -> list[Path]:
    used: set[int] = set()
    clips = []
    for i, sc in enumerate(scenes):
        dur = sc["end"] - sc["start"]
        out = workdir / f"c{i:02d}.mp4"
        img = sc.get("image")
        if img and (ROOT / img).exists():
            image_clip(ROOT / img, dur, out, i)
            sc["visual"] = f"image:{img}"
            clips.append(out)
            continue
        hit = _pexels_search(sc.get("keywords", "business"), used) if mode == "pexels" else None
        if hit:
            used.add(hit[0])
            try:
                stock_clip(_download(hit[1]), dur, out)
                sc["visual"] = f"pexels:{hit[0]}"
                clips.append(out)
                continue
            except Exception as e:  # noqa: BLE001 — si un clip falla, usa el respaldo
                print(f"[visuals] fallo con Pexels {hit[0]}: {e}")
        fallback_clip(dur, out, i)
        sc["visual"] = "fallback"
        clips.append(out)
    return clips

"""Montaje vertical 9:16: clips + voz + música opcional + subtítulos animados (ASS)."""
from __future__ import annotations

import json
import os
import random
import shutil
from pathlib import Path

from . import ffmpeg, tts, visuals
from .config import ROOT, Account

TAIL = 0.6  # segundos extra al final para que no corte en seco


def _ass_time(t: float) -> str:
    t = max(t, 0)
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"


def _esc(text: str) -> str:
    return text.replace("\\", "").replace("{", "(").replace("}", ")")


def build_ass(script: dict, scenes: list[dict], style: dict, words_per_caption: int, path: Path) -> None:
    font = style.get("font", "Anton")
    hl_font = style.get("highlight_font", font)
    white = style.get("caption_color", "&H00FFFFFF")
    hi = style.get("highlight_color", "&H00FF8A1E")
    box = style.get("hook_box_color", hi)
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,{font},{style.get('caption_size', 104)},{white},{white},&H00000000,&H90000000,0,0,0,0,100,100,1,0,1,6,3,5,60,60,0,1
Style: Hook,{style.get('hook_font', font)},120,&H00FFFFFF,&H00FFFFFF,{box},&H00000000,-1,0,0,0,100,100,2,0,3,26,0,8,80,80,150,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = []
    hook = _esc(script.get("hook_text", ""))
    if hook:
        hook_end = min(2.6, scenes[-1]["end"])
        lines.append(
            f"Dialogue: 1,{_ass_time(0)},{_ass_time(hook_end)},Hook,,0,0,0,,"
            r"{\fscx70\fscy70\t(0,140,\fscx100\fscy100)\fad(0,150)}" + hook
        )
    # Subtítulos palabra a palabra: grupos de N palabras, palabra actual resaltada
    # Los grupos nunca cruzan de una escena (frase) a otra
    groups = []
    for sc in scenes:
        ws = [dict(w) for w in sc["words"]]
        src = sc.get("say", "").split()
        if len(src) == len(ws):  # recupera la puntuación del guion original
            for w, s in zip(ws, src):
                w["text"] = s
        cur = []
        for w in ws:
            cur.append(w)
            if len(cur) >= words_per_caption or w["text"][-1:] in ".,:;?!":
                groups.append(cur)
                cur = []
        if cur:
            groups.append(cur)
    pos = r"{\pos(540,%d)}" % int(style.get("caption_y", 640))
    upper = bool(style.get("caption_uppercase", False))
    for gi, group in enumerate(groups):
        group_end = groups[gi + 1][0]["start"] if gi + 1 < len(groups) else group[-1]["end"] + 0.3
        for k, w in enumerate(group):
            start = w["start"]
            end = group[k + 1]["start"] if k + 1 < len(group) else group_end
            parts = []
            for j, other in enumerate(group):
                txt = _esc(other["text"])
                txt = txt.upper() if upper else txt
                parts.append(r"{\fn" + hl_font + r"\c" + hi + r"&}" + txt + r"{\fn" + font + r"\c" + white + r"&}"
                             if j == k else txt)
            pop = r"{\fscx118\fscy118\t(0,90,\fscx100\fscy100)}" if k == 0 else ""
            lines.append(f"Dialogue: 0,{_ass_time(start)},{_ass_time(end)},Cap,,0,0,0,,{pos}{pop}" + " ".join(parts))
    path.write_text(header + "\n".join(lines) + "\n", encoding="utf-8")


def caption_groups(scenes: list[dict], words_per_caption: int) -> list[dict]:
    """Agrupa palabras para los subtítulos sin cruzar frases y respetando la puntuación."""
    groups = []
    for sc in scenes:
        ws = [dict(w) for w in sc["words"]]
        src = sc.get("say", "").split()
        if len(src) == len(ws):
            for w, s in zip(ws, src):
                w["text"] = s
        cur = []
        for w in ws:
            cur.append(w)
            if len(cur) >= words_per_caption or w["text"][-1:] in ".,:;?!":
                groups.append(cur)
                cur = []
        if cur:
            groups.append(cur)
    out = []
    for i, g in enumerate(groups):
        end = groups[i + 1][0]["start"] if i + 1 < len(groups) else g[-1]["end"] + 0.4
        out.append({"start": g[0]["start"], "end": end, "words": g})
    return out


ANIMATOR = ROOT / "animator"


def render_animated(acc: Account, script: dict, name: str) -> Path:
    """Animación 2D por código (Remotion): cada escena del guion lleva un 'visual'."""
    import subprocess

    work = acc.out_dir / name
    if work.exists():
        shutil.rmtree(work)
    work.mkdir(parents=True)
    style = acc.get("style", {})
    fmt = acc.get("format", {})

    voice_wav, scenes = tts.synthesize(script["scenes"], style.get("voice", "es-ES-AlvaroNeural"),
                                       style.get("voice_rate", "+10%"), work / "tts")
    scenes[-1]["end"] += TAIL
    total = scenes[-1]["end"]
    shutil.copy(voice_wav, work / "voice.wav")
    shutil.copytree(ROOT / "assets" / "fonts", work / "fonts")
    prod = acc.dir / "brand" / "product" if hasattr(acc, "dir") else None
    if prod and prod.exists():  # fotos reales del producto (cuentas de tienda): visual.img = "product/<archivo>"
        shutil.copytree(prod, work / "product")
    music = _pick_music(acc)
    if music:
        shutil.copy(music, work / "music.mp3")
    sfx = {}
    for k in ("hit", "whoosh", "riser"):
        src = ROOT / "assets" / "sfx" / f"{k}.wav"
        if src.exists() and style.get("sfx", True):
            shutil.copy(src, work / f"{k}.wav")
            sfx[k] = f"{k}.wav"

    theme = {"bg1": "#050a1a", "bg2": "#0b2a6b", "accent": "#1e8aff", "text": "#ffffff", "warm": "#ffb020", **style.get("theme", {})}
    props = {
        "fps": 30, "duration": round(total, 3), "hook": script.get("hook_text", ""), "theme": theme,
        "captions": {"y": int(style.get("caption_y", 640)), "size": int(style.get("caption_size", 92))},
        "audio": "voice.wav", "music": "music.mp3" if music else None, "musicVolume": float(style.get("music_volume", 0.1)),
        "handle": acc.get("handle") or "@" + acc.get("instagram_username", ""), "sfx": sfx,
        "scenes": [{"start": s["start"], "end": s["end"],
                    "visual": s.get("visual") or {"type": "actors", "actors": [{"emoji": "sparkles", "enter": "pop", "motion": "pulse"}]}}
                   for s in scenes],
        "groups": caption_groups(scenes, int(fmt.get("words_per_caption", 3))),
    }
    for sc in props["scenes"]:  # textos por defecto de la CTA en el idioma de la cuenta
        if sc["visual"].get("type") == "phone":
            chat = sc["visual"].get("mode") != "notifications"
            sc["visual"].setdefault("status", style.get("phone_typing" if chat else "phone_now", "escribiendo..." if chat else "ahora"))
        if sc["visual"].get("type") == "cta":
            sc["visual"].setdefault("button", style.get("cta_button", "ENLACE EN EL PERFIL"))
            sc["visual"].setdefault("text", style.get("cta_text", "Aprende a crear vídeos con IA"))
            sc["visual"].setdefault("char", style.get("cta_char", "nova"))
    (work / "props.json").write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")
    npx = "npx.cmd" if os.name == "nt" else "npx"
    subprocess.run(["node", "scripts/prepare.cjs", str(work / "props.json"), str(work)], cwd=ANIMATOR, check=True)
    out = work / f"{name}.mp4"
    res = subprocess.run([npx, "remotion", "render", "src/index.ts", "Reel", str(out), f"--props={work / 'props.json'}",
                          f"--public-dir={work}", "--codec=h264", "--crf=20", "--audio-codec=aac", "--log=error"] + ([f"--gl={os.environ['REELBOT_GL']}"] if os.environ.get("REELBOT_GL") else []) + ([f"--concurrency={os.environ['REELBOT_CONCURRENCY']}"] if os.environ.get("REELBOT_CONCURRENCY") else []),
                         cwd=ANIMATOR, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Remotion falló:\n{res.stdout[-1500:]}\n{res.stderr[-1500:]}")
    meta = {**script, "scenes": [{k: v for k, v in s.items() if k != "words"} for s in scenes],
            "duration": round(total, 2), "music": music.name if music else None}
    (work / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    return out


def _pick_music(acc: Account) -> Path | None:
    d = ROOT / acc.get("style.music_dir", "assets/music")
    tracks = list(d.glob("*.mp3")) if d.exists() else []
    return random.choice(tracks) if tracks else None


def render(acc: Account, script: dict, name: str) -> Path:
    if acc.get("format.renderer", "remotion") == "remotion":
        return render_animated(acc, script, name)
    work = acc.out_dir / name
    if work.exists():
        shutil.rmtree(work)
    work.mkdir(parents=True)
    style = acc.get("style", {})
    fmt = acc.get("format", {})

    voice_wav, scenes = tts.synthesize(script["scenes"], style.get("voice", "es-ES-AlvaroNeural"),
                                       style.get("voice_rate", "+10%"), work / "tts")
    scenes[-1]["end"] += TAIL
    total = scenes[-1]["end"]

    clips = visuals.build_scene_clips(scenes, work, fmt.get("visuals", "pexels"))
    (work / "clips.txt").write_text("".join(f"file '{c.name}'\n" for c in clips), encoding="utf-8")
    ffmpeg.run(["-f", "concat", "-safe", "0", "-i", "clips.txt", "-c", "copy", "bg.mp4"], cwd=work)

    build_ass(script, scenes, style, int(fmt.get("words_per_caption", 3)), work / "subs.ass")
    fonts = work / "fonts"
    fonts.mkdir(exist_ok=True)
    for font_file in (ROOT / "assets" / "fonts").glob("*.ttf"):
        shutil.copy(font_file, fonts / font_file.name)

    music = _pick_music(acc)
    args = ["-i", "bg.mp4", "-i", str(voice_wav)]
    vol = float(style.get("music_volume", 0.1))
    if music:
        args += ["-stream_loop", "-1", "-i", str(music)]
        afilter = (f"[1:a]aresample=48000,volume=1.15[v];[2:a]aresample=48000,volume={vol},"
                   f"afade=t=out:st={max(total-1.2,0):.2f}:d=1.2[m];[v][m]amix=inputs=2:duration=first:normalize=0[a]")
    else:
        afilter = "[1:a]aresample=48000,volume=1.15,apad[a]"
    out = work / f"{name}.mp4"
    args += [
        "-filter_complex", f"[0:v]ass=subs.ass:fontsdir=fonts[vout];{afilter}",
        "-map", "[vout]", "-map", "[a]", "-t", f"{total:.3f}",
        "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-profile:v", "high", "-pix_fmt", "yuv420p",
        "-r", "30", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-movflags", "+faststart", out.name,
    ]
    ffmpeg.run(args, cwd=work)

    meta = {**script, "scenes": [{k: v for k, v in s.items() if k != "words"} for s in scenes],
            "duration": round(total, 2), "music": music.name if music else None}
    (work / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    return out

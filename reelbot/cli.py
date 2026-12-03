"""Línea de comandos.

  python -m reelbot script  --account emprendimiento [--count 4] [--pillar zona_gris]   # guiones con Gemini -> cola
  python -m reelbot make    --account emprendimiento [--file X.json] [--publish]       # monta el siguiente guion de la cola
  python -m reelbot publish --account emprendimiento --video output/.../x.mp4
  python -m reelbot slot    --account all          # lo usa GitHub Actions: publica si toca franja
  python -m reelbot learn   --account all          # job nocturno de estadísticas + aprendizaje
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

from .config import Account, list_accounts, load_account
from . import script_gen

SLOT_WINDOW = timedelta(minutes=100)  # margen por los retrasos del cron de GitHub


def caption_for(script: dict) -> str:
    tags = " ".join(script.get("hashtags", []))
    return f"{script.get('caption', '').strip()}\n\n{tags}".strip()


def make(acc: Account, file: Path | None = None, publish: bool = False, slot: str | None = None) -> dict:
    from .render import render

    src = file or script_gen.next_queued(acc)
    if src:
        script = script_gen.validate(json.loads(Path(src).read_text(encoding="utf-8")))
    else:
        print("Cola vacía: genero un guion con el LLM…")
        script = script_gen.generate_script(acc)
    name = datetime.now().strftime("%Y%m%d-%H%M%S")
    video = render(acc, script, name)
    print(f"Vídeo listo: {video}")
    meta = json.loads((video.parent / "meta.json").read_text(encoding="utf-8"))
    if src and Path(src).parent == acc.queue_dir:
        Path(src).unlink()  # el guion ya está consumido (copia en meta.json)
    if publish:
        do_publish(acc, video, meta, slot)
    return meta


def do_publish(acc: Account, video: Path, meta: dict | None = None, slot: str | None = None) -> dict:
    from .instagram import IG

    meta = meta or json.loads((video.parent / "meta.json").read_text(encoding="utf-8"))
    ig = IG(acc)
    info = ig.publish_reel(video, caption_for(meta))
    print(f"Publicado: {info.get('permalink')}")
    kw = acc.get("cta.comment_keyword")
    if kw:  # primer comentario fijo con la CTA
        try:
            ig.comment(info["id"], f"👉 El enlace para aprender a crear vídeos con IA está en mi perfil. Comenta {kw} si lo quieres.")
        except Exception as e:  # noqa: BLE001
            print(f"[comentario] {e}")
    entry = {
        "media_id": info["id"], "permalink": info.get("permalink"), "posted_at": info.get("timestamp"),
        "slot": slot, "video": video.name, "pillar": meta.get("pillar"), "topic": meta.get("topic"),
        "hook_type": meta.get("hook_type"), "hook_text": meta.get("hook_text"),
        "first_line": meta["scenes"][0]["say"] if meta.get("scenes") else None, "duration": meta.get("duration"),
    }
    with open(acc.posted_log, "a", encoding="utf-8") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")
    return entry


def due_slot(acc: Account, now: datetime | None = None) -> str | None:
    tz = ZoneInfo(acc.get("timezone", "Europe/Madrid"))
    now = now or datetime.now(tz)
    done = {p.get("slot") for p in script_gen.recent_posts(acc, 50)}
    for s in acc.get("schedule.slots", []):
        h, m = map(int, s.split(":"))
        start = now.replace(hour=h, minute=m, second=0, microsecond=0)
        key = start.strftime("%Y-%m-%d %H:%M")
        if start <= now < start + SLOT_WINDOW and key not in done:
            return key
    return None


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="reelbot")
    ap.add_argument("cmd", choices=["script", "make", "publish", "slot", "learn"])
    ap.add_argument("--account", default="all")
    ap.add_argument("--count", type=int, default=1)
    ap.add_argument("--pillar")
    ap.add_argument("--file", type=Path)
    ap.add_argument("--video", type=Path)
    ap.add_argument("--publish", action="store_true")
    ap.add_argument("--force", action="store_true", help="slot: ignora horario y enabled")
    a = ap.parse_args(argv)

    ids = list_accounts() if a.account == "all" else [a.account]
    failed = False
    for aid in ids:
        acc = load_account(aid)
        try:
            if a.cmd == "script":
                for _ in range(a.count):
                    print(script_gen.enqueue(acc, script_gen.generate_script(acc, a.pillar)))
            elif a.cmd == "make":
                for _ in range(a.count):
                    make(acc, a.file, a.publish)
            elif a.cmd == "publish":
                do_publish(acc, a.video)
            elif a.cmd == "slot":
                if not acc.get("schedule.enabled") and not a.force:
                    print(f"[{aid}] publicación automática desactivada")
                    continue
                slot = due_slot(acc) or (datetime.now().strftime("%Y-%m-%d %H:%M") if a.force else None)
                if not slot:
                    print(f"[{aid}] no toca publicar ahora")
                    continue
                make(acc, publish=True, slot=slot)
            elif a.cmd == "learn":
                from .learn import run

                run(acc)
        except Exception as e:  # noqa: BLE001 — una cuenta que falla no para a las demás
            failed = True
            print(f"[{aid}] ERROR: {e}", file=sys.stderr)
    return 1 if failed else 0

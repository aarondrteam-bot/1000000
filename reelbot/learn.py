"""Aprendizaje nocturno: descarga estadísticas, las analiza y ajusta los prompts."""
from __future__ import annotations

import json
from datetime import datetime
from zoneinfo import ZoneInfo

from . import llm
from .config import Account
from .instagram import IG
from .script_gen import recent_posts


def collect(acc: Account) -> dict:
    ig = IG(acc)
    tz = ZoneInfo(acc.get("timezone", "Europe/Madrid"))
    posts = {p["media_id"]: p for p in recent_posts(acc, 500) if p.get("media_id")}
    rows = []
    for m in ig.list_media(150):
        if m.get("media_product_type") != "REELS":
            continue
        ins = ig.media_insights(m["id"])
        meta = posts.get(m["id"], {})
        ts = datetime.fromisoformat(m["timestamp"].replace("+0000", "+00:00")).astimezone(tz)
        rows.append({
            "media_id": m["id"], "permalink": m.get("permalink"), "published": ts.isoformat(),
            "hour": ts.strftime("%H:%M"), "weekday": ts.strftime("%A"),
            "pillar": meta.get("pillar"), "topic": meta.get("topic"), "hook_type": meta.get("hook_type"),
            "hook_text": meta.get("hook_text"), "first_line": meta.get("first_line"),
            "duration": meta.get("duration"), **ins,
        })
    snapshot = {
        "date": datetime.now(tz).date().isoformat(),
        "profile": ig.profile(),
        "account": ig.account_insights(),
        "reels": rows,
        "reference": ig.business_discovery(acc.get("reference_account")) if acc.get("reference_account") else None,
    }
    path = acc.stats_dir / f"{snapshot['date']}.json"
    path.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2), encoding="utf-8")
    (acc.stats_dir / "latest.json").write_text(json.dumps(snapshot, ensure_ascii=False, indent=2), encoding="utf-8")
    return snapshot


ANALYST_SYSTEM = (
    "Eres analista de crecimiento en Instagram Reels. Sacas conclusiones accionables y honestas de "
    "los datos: con pocos datos lo dices y propones experimentos, no inventas tendencias."
)


def analyze(acc: Account, snapshot: dict) -> dict:
    ref = snapshot.get("reference") or {}
    ref_media = [
        {k: m.get(k) for k in ("caption", "like_count", "comments_count", "view_count", "timestamp")}
        for m in (ref.get("media", {}) or {}).get("data", [])
    ][:25]
    prompt = f"""Analiza el rendimiento de los Reels de la cuenta @{acc.get('instagram_username')} (nicho: {acc.get('niche')}).
Objetivo de negocio: clics al enlace de la bio ({acc.get('offer.url')}), luego alcance y seguidores.

DATOS DE NUESTROS REELS (cada fila: tema, línea, gancho, duración, hora y métricas):
{json.dumps(snapshot['reels'], ensure_ascii=False)[:30000]}

MÉTRICAS DE CUENTA (último día): {json.dumps(snapshot.get('account'), ensure_ascii=False)}

CUENTA DE REFERENCIA @{acc.get('reference_account')} (últimos posts públicos):
{json.dumps(ref_media, ensure_ascii=False)[:12000]}

ANÁLISIS DE FORMATO DE LA REFERENCIA:
{acc.reference_file.read_text(encoding='utf-8')[:3000] if acc.reference_file.exists() else '(pendiente)'}

APRENDIZAJES ANTERIORES:
{acc.learnings_file.read_text(encoding='utf-8')[-4000:] if acc.learnings_file.exists() else '(ninguno)'}

Pesos actuales de las líneas de contenido: {json.dumps({k: v.get('weight') for k, v in acc.get('content_pillars', {}).items()})}

Devuelve SOLO JSON:
{{
  "learnings_md": "<sección markdown de hoy: qué funciona y qué no por tema, gancho, duración y hora; comparación con la referencia; 3 experimentos para mañana>",
  "prompt_overrides_md": "<instrucciones concretas y breves (viñetas) para el guionista de mañana; sustituyen a las anteriores>",
  "pillar_weights": {{"<línea>": <peso 0.5-4>}},
  "best_slots": ["HH:MM", "..."]
}}"""
    return llm.complete_json(prompt, ANALYST_SYSTEM)


def apply(acc: Account, result: dict, date: str) -> None:
    section = f"\n\n## {date}\n\n{result.get('learnings_md', '').strip()}\n"
    if not acc.learnings_file.exists():
        acc.learnings_file.write_text(f"# Aprendizajes de @{acc.get('instagram_username')}\n", encoding="utf-8")
    with open(acc.learnings_file, "a", encoding="utf-8") as f:
        f.write(section)
    acc.prompt_overrides_file.write_text(
        f"<!-- Generado automáticamente el {date} por el job nocturno -->\n{result.get('prompt_overrides_md', '').strip()}\n",
        encoding="utf-8",
    )
    state_file = acc.dir / "state.json"
    state = json.loads(state_file.read_text(encoding="utf-8")) if state_file.exists() else {}
    weights = {k: float(v) for k, v in (result.get("pillar_weights") or {}).items()
               if k in acc.get("content_pillars", {})}
    if weights:
        state["pillar_weights"] = weights
    if result.get("best_slots"):
        state["suggested_slots"] = result["best_slots"]  # sugerencia; el horario real está en account.yaml
    state["last_learning"] = date
    state_file.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")


def run(acc: Account) -> None:
    snap = collect(acc)
    if not snap["reels"]:
        print("Aún no hay Reels publicados; solo se guardan las métricas.")
        return
    apply(acc, analyze(acc, snap), snap["date"])
    print(f"Aprendizaje guardado en {acc.learnings_file}")

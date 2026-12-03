"""Generación de guiones y gestión de la cola de guiones de cada cuenta."""
from __future__ import annotations

import json
import random
import re
from datetime import datetime
from pathlib import Path

from .config import Account
from . import llm

SCRIPT_SCHEMA = """{
  "pillar": "<una de las líneas de contenido>",
  "topic": "<tema concreto en pocas palabras>",
  "hook_type": "<pregunta | dato chocante | polémica | lista | secreto | error>",
  "hook_text": "<texto en pantalla los 2 primeros segundos, MÁX 7 palabras, en MAYÚSCULAS>",
  "scenes": [
    {"say": "<frase que dice la voz, 6-16 palabras>", "visual": <UNA animación del catálogo, la que mejor ilustre la frase>}
  ],
  "caption": "<texto de la publicación: 2-4 líneas, con emojis moderados, termina con la CTA>",
  "hashtags": ["#..."]
}"""

VISUALS = """CATÁLOGO DE ANIMACIONES (lienzo 1080x1920; la zona libre para ilustrar es y=750..1750, arriba van los subtítulos):
- {"type":"actors","background":"plain|city|office|night|space|nature|warm","label":"<2-3 palabras o cifra, opcional>",
   "actors":[{"emoji":"<icono>","x":540,"y":1200,"size":200-480,"enter":"pop|left|right|top|bottom|drop|fade","motion":"float|bounce|shake|spin|pulse|walk|swing|none","delay":0-20}]}  (1-5 actores; compón una mini escena con sentido: protagonista grande + objetos alrededor)
- {"type":"counter","from":0,"to":<número>,"prefix":"","suffix":" €","label":"<qué es>","emoji":"<icono>"}  (cifras impactantes)
- {"type":"compare","left":{"emoji":"..","label":"<malo/antes>"},"right":{"emoji":"..","label":"<bueno/después>"}}
- {"type":"list","title":"<2 palabras>","items":[{"emoji":"..","text":"<máx 3 palabras>"}]}  (2-4 items)
- {"type":"chart","title":"..","unit":"€|h|%","bars":[{"label":"..","value":<n>,"emoji":"<opcional>"}]}  (2-5 barras)
- {"type":"steps","steps":[{"emoji":"..","text":"<máx 4 palabras>"}]}  (2-4 pasos)
- {"type":"phone","mode":"chat|notifications","title":"..","messages":[{"from":"user|bot","text":".."}],"notifications":[{"emoji":"..","text":".."}]}
- {"type":"map","country":"<nombre del país EN INGLÉS>","label":"<NOMBRE>"}  (cuando la historia sucede en un lugar)
- {"type":"cta","text":"<frase corta del producto>"}  (SOLO la última escena)
Iconos: nombres de Fluent Emoji en inglés con guiones, p. ej. robot, man-technologist, woman-technologist, money-bag, money-with-wings,
euro-banknote, coin, rocket, light-bulb, brain, laptop, mobile-phone, chart-increasing, chart-decreasing, briefcase, office-building, house,
shopping-cart, package, handshake, megaphone, clapper-board, movie-camera, film-frames, camera, speech-balloon, e-mail, magnifying-glass-tilted-left,
gear, hammer-and-wrench, books, graduation-cap, hourglass-done, alarm-clock, stopwatch, calendar, fire, gem-stone, crown, trophy, warning,
locked, key, eyes, thinking-face, exploding-head, face-screaming-in-fear, snail, turtle, wolf, dog, globe-showing-europe-africa, pizza, hamburger.
Varía los tipos: no repitas el mismo tipo dos escenas seguidas."""

SYSTEM = (
    "Eres guionista experto en Reels virales en español de España para cuentas faceless. "
    "Escribes frases cortas, directas, sin relleno ni saludos, con ritmo rápido. "
    "Nunca propones estafas, nada ilegal, ni promesas de dinero garantizado, ni nada que viole "
    "las normas comunitarias de Instagram. Zona gris = poco conocido o polémico, pero legal."
)


def _read(p: Path, limit: int = 6000) -> str:
    return p.read_text(encoding="utf-8")[-limit:] if p.exists() else ""


def recent_posts(acc: Account, n: int = 30) -> list[dict]:
    if not acc.posted_log.exists():
        return []
    lines = acc.posted_log.read_text(encoding="utf-8").strip().splitlines()
    return [json.loads(l) for l in lines[-n:] if l.strip()]


def pick_pillar(acc: Account) -> str:
    pillars = acc.get("content_pillars", {})
    state_file = acc.dir / "state.json"
    learned = json.loads(state_file.read_text(encoding="utf-8")).get("pillar_weights", {}) if state_file.exists() else {}
    recent = [p.get("pillar") for p in recent_posts(acc, 3)]
    names, weights = [], []
    for name, spec in pillars.items():
        w = float(learned.get(name, spec.get("weight", 1)))
        if name in recent[-1:]:
            w *= 0.3  # evita repetir la misma línea dos veces seguidas
        names.append(name)
        weights.append(max(w, 0.05))
    return random.choices(names, weights=weights)[0]


def build_prompt(acc: Account, pillar: str) -> str:
    fmt = acc.get("format", {})
    lo, hi = fmt.get("duration_seconds", [25, 40])
    pillar_desc = acc.get(f"content_pillars.{pillar}.desc", "")
    recent_topics = [p.get("topic") for p in recent_posts(acc)]
    cta_variants = acc.get("cta.variants", [])
    return f"""Escribe el guion de UN Reel.

CUENTA: nicho = {acc.get('niche')}
PRODUCTO DEL ENLACE DE LA BIO: {acc.get('offer.name')} ({acc.get('offer.price')}). {acc.get('offer.promise')}
MENSAJE QUE SIEMPRE HAY QUE EMPUJAR: {acc.get('offer.core_message')}

LÍNEA DE CONTENIDO: {pillar} -> {pillar_desc}

FORMATO (copiado de la cuenta de referencia @{acc.get('reference_account')}):
- Duración hablada total {lo}-{hi} segundos (≈ {int(lo*2.8)}-{int(hi*2.8)} palabras en total, NO más; 7-10 escenas).
- Gancho: {fmt.get('hook_style')} La primera frase de la voz debe enganchar en menos de {fmt.get('hook_seconds', 2)} s.
- Sin cara. Voz en off. Una escena animada por frase (cada {fmt.get('scene_seconds', [2, 3.5])} s).
- ESTILO DE CONTENIDO: {fmt.get('content_style', '')}
- El 85 % del vídeo es la historia o el aprendizaje: dato curioso, contexto, giro inesperado y explicación concreta
  (nombres reales de herramientas, pasos, cifras orientativas realistas). El espectador debe aprender algo aunque no compre nada.
- Solo al final, en 1-2 frases, conecta de forma natural con que dominar la IA es la ventaja y que alguien te lo puede enseñar,
  y cierra con una CTA breve (elige o adapta): {cta_variants}. Puedes usar "comenta {acc.get('cta.comment_keyword')}".

{VISUALS}
- Texto de la publicación con esta estructura: {fmt.get('caption_structure', '')}
- {fmt.get('caption_hashtags', 5)} hashtags en español relevantes y de tamaño medio.

ANÁLISIS DE LA CUENTA DE REFERENCIA:
{_read(acc.reference_file, 3000) or '(pendiente)'}

APRENDIZAJES DE NUESTRAS ESTADÍSTICAS (aplícalos):
{_read(acc.learnings_file, 3000) or '(aún no hay datos)'}

AJUSTES DE PROMPT VIGENTES:
{_read(acc.prompt_overrides_file, 2000) or '(ninguno)'}

TEMAS YA PUBLICADOS (NO repetir): {recent_topics}

Devuelve SOLO JSON con esta forma:
{SCRIPT_SCHEMA}"""


def validate(script: dict) -> dict:
    assert script.get("scenes"), "El guion no tiene escenas"
    for s in script["scenes"]:
        s["say"] = re.sub(r"\s+", " ", s["say"]).strip()
    script["hook_text"] = script.get("hook_text", "").upper().strip()
    tags = script.get("hashtags", [])
    script["hashtags"] = [t if t.startswith("#") else f"#{t}" for t in tags]
    return script


def generate_script(acc: Account, pillar: str | None = None) -> dict:
    pillar = pillar or pick_pillar(acc)
    script = llm.complete_json(build_prompt(acc, pillar), SYSTEM)
    script["pillar"] = pillar
    return validate(script)


def enqueue(acc: Account, script: dict) -> Path:
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    path = acc.queue_dir / f"{stamp}.json"
    path.write_text(json.dumps(validate(script), ensure_ascii=False, indent=2), encoding="utf-8")
    return path


def next_queued(acc: Account) -> Path | None:
    files = sorted(acc.queue_dir.glob("*.json"))
    return files[0] if files else None

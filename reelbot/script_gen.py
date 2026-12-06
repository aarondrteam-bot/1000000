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

VISUALS = """CATÁLOGO DE ANIMACIONES (lienzo 1080x1920; la zona libre para ilustrar es y=750..1750, arriba van los subtítulos).
FONDO CON CONTEXTO OBLIGATORIO: TODAS las escenas llevan "background" con el lugar donde ocurre lo que se dice:
office (trabajo, jefe, empleados), home (de noche en casa, emprender desde el sofá, el móvil), shop (tienda, clientes, precios),
street (calle, local, gente), bank (dinero, préstamos, impuestos), warehouse (stock, envíos, dropshipping), cafe (hostelería,
reuniones informales), meeting (socios, inversores, ventas, gráficas), classroom (aprender, formación), factory (producción,
fabricar). bokeh/wood/sunset/water/space solo si ningún lugar encaja. Nada de fondos genéricos sin relación.
SONIDO: al empezar ya suena un golpe. Además, como mucho en 1-2 escenas clave (el giro, la revelación) añade "sfx":"whoosh" o "sfx":"hit";
el resto SIN efecto (un sonido en cada corte cansa y hace que la gente se vaya). Los "stamp" ya suenan solos al caer.
RITMO (OBLIGATORIO): cada "say" dura como mucho 2 s (≈ 4-6 palabras) y CADA ESCENA ES UNA TOMA DISTINTA. Divide las ideas largas
en varias escenas. El GANCHO se parte en 2-3 escenas de 1-1,5 s y en la primera pasa algo visual que impacta (algo cae, alguien
se asusta, un precio se desploma), nunca un plano quieto.
PUNTO DE VISTA HUMANO (OBLIGATORIO): la historia la viven PERSONAS. Si hablas de un producto, muestra a alguien usándolo,
comprándolo o probándolo (stick con prop), no el objeto suelto ni un icono de dinero. El protagonista es "tú", tu cliente o
un emprendedor, y el espectador debe verse en la situación.
MOVIMIENTO EN CADA SEGUNDO: ninguna toma puede estar quieta. Prefiere escenas donde algo pasa (stick andando, reaccionando,
cogiendo cosas; objetos que caen, entran o se mueven con "motion"); evita varias escenas seguidas de tarjetas estáticas.
GRÁFICAS: es contenido de emprendimiento, así que si hay datos reales (ventas, precios, porcentajes, evolución) mete 1 gráfica
por vídeo: "chart" de barras para comparar, o "chart" con "style":"line" para una evolución (Nova la presenta señalándola).
Nunca inventes cifras para la gráfica.
NOVA, PERSONAJE DE LA MARCA: un monigote con sudadera azul y antena de estrella ("char":"nova"). Es quien explica: aparece en
2-3 escenas (presenta el dato, señala la prueba, da la lección) y en la CTA. Los demás personajes son gente normal.
Estilo de las referencias: cada frase se ILUSTRA DE FORMA LITERAL con un objeto o "prueba" concreta a pantalla completa
(el libro o documento original, el chat, el cartel, el estudio, la cifra), no con iconos sueltos. Prioriza stick (personaje haciendo la acción), document, phone,
stamp y counter; usa actors solo para mini escenas con objetos grandes. Cualquier escena admite "callout":"<2-4 palabras>"
(pastilla amarilla que señala lo clave, p. ej. "ACELERADOR A FONDO").
- {"type":"stick","background":"<lugar>","figures":[{"pose":"stand|walk|run|point|think|shock|celebrate|sad|hold|shrug|angry|sit",
   "x":200-880,"face":"right|left","char":"nova (opcional: el personaje de la marca)","mood":"neutral|happy|sad|shock|angry (opcional)","walk_to":<x final, opcional: cruza andando>,
   "prop":{"emoji":"<objeto en la mano>"},"thought":{"emoji":"<lo que piensa, en burbuja>"},"enter":"pop|left|right","delay":0-15}],
   "actors":[<objetos opcionales como en actors>]}  (PERSONAJE PROTAGONISTA: un monigote que HACE literalmente lo que dice la voz:
   el cliente que duda, el emprendedor que se asusta, el que señala el precio. Es el estilo que más rinde en los canales virales
   de animación: úsalo en ~la mitad de las escenas, con 1-2 figuras, y alterna con escenas de "prueba" (document, phone, counter).)
- {"type":"document","title":"<cabecera: título del libro/periódico/estudio>","text":"<cita o texto corto, máx 160 caracteres>",
   "highlight":["<fragmento literal del text a subrayar>"],"footer":"<año o fuente>","style":"old|modern","background":"wood|bokeh"}  (pruebas, citas, noticias, leyes, estudios)
- {"type":"stamp","sign_title":"<PROHIBIDO|AVISO|REGLA, opcional>","sign":"<la creencia o norma>","stamp":"MITO|FALSO|VERDAD|REAL","background":"sunset|bokeh|water"}  (desmontar o confirmar creencias)
- {"type":"papers","label":"<opcional>"}  (estudios, datos, investigación, burocracia)
- {"type":"actors","background":"bokeh|wood|sunset|water|plain|city|office|night|space|nature|warm","label":"<2-3 palabras o cifra, opcional>",
   "actors":[{"emoji":"<icono>","x":540,"y":1200,"size":200-480,"enter":"pop|left|right|top|bottom|drop|fade","motion":"float|bounce|shake|spin|pulse|walk|swing|none","delay":0-20}]}  (1-5 actores; compón una mini escena con sentido: protagonista grande + objetos alrededor)
- {"type":"counter","from":0,"to":<número>,"prefix":"","suffix":" €","label":"<qué es>","emoji":"<icono>"}  (cifras impactantes)
- {"type":"compare","left":{"emoji":"..","label":"<malo/antes>"},"right":{"emoji":"..","label":"<bueno/después>"}}
- {"type":"list","title":"<2 palabras>","items":[{"emoji":"..","text":"<máx 3 palabras>"}]}  (2-4 items)
- {"type":"chart","title":"..","unit":"€|h|%","bars":[{"label":"..","value":<n>,"emoji":"<opcional>"}]}  (2-5 barras)
- {"type":"chart","style":"line","title":"..","unit":"€|$|%","bars":[{"label":"<2019>","value":<n>},...]}  (3-7 puntos: evolución en el tiempo; Nova la señala)
- {"type":"steps","steps":[{"emoji":"..","text":"<máx 4 palabras>"}]}  (2-4 pasos)
- {"type":"phone","mode":"chat|notifications","title":"<nombre del contacto: Mamá, Jefe, ChatGPT...>","messages":[{"from":"user|bot","text":".."}],"notifications":[{"emoji":"..","text":".."}]}  (móvil realista claro)
- {"type":"map","country":"<nombre del país EN INGLÉS>","label":"<NOMBRE>"}  (cuando la historia sucede en un lugar)
- {"type":"cta","text":"<frase corta del producto>"}  (SOLO la última escena)
Iconos: nombres de Fluent Emoji en inglés con guiones, p. ej. robot, man-technologist, woman-technologist, money-bag, money-with-wings,
euro-banknote, coin, rocket, light-bulb, brain, laptop, mobile-phone, chart-increasing, chart-decreasing, briefcase, office-building, house,
shopping-cart, package, handshake, megaphone, clapper-board, movie-camera, film-frames, camera, speech-balloon, e-mail, magnifying-glass-tilted-left,
gear, hammer-and-wrench, books, graduation-cap, hourglass-done, alarm-clock, stopwatch, calendar, fire, gem-stone, crown, trophy, warning,
locked, key, eyes, thinking-face, exploding-head, face-screaming-in-fear, snail, turtle, wolf, dog, globe-showing-europe-africa, pizza, hamburger.
Varía los tipos: no repitas el mismo tipo dos escenas seguidas.
Extras en cualquier visual: "burst": true (rayos giratorios detrás: solo en el giro o el dato clave), "sfx": "hit|whoosh|riser" (riser = justo antes del giro; máx. 4 por vídeo), "impact": true (sacudida + destello)."""

SYSTEM = (
    "Eres guionista experto en Reels/Shorts virales para cuentas faceless. "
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


LANG_NAMES = {"es": "español de España", "en": "inglés de Estados Unidos (natural, coloquial, como un creador nativo)"}


def _language_rule(acc: Account) -> str:
    lang = str(acc.get("language", "es-ES"))[:2]
    name = LANG_NAMES.get(lang, lang)
    rule = f"Escribe TODO lo que se ve o se oye (say, hook_text, caption, hashtags y textos de los visuals) en {name}."
    if lang != "es":
        rule += (" Usa referencias, cifras y monedas del público de ese idioma (dólares, empresas y casos conocidos allí)."
                 " Los nombres de campos del JSON y los nombres de iconos/fondos siguen igual.")
    return rule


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
- EL GANCHO TIENE QUE PARAR EL SCROLL EN LAS 4 CAPAS A LA VEZ:
  1) lo que se dice: un problema o situación en la que el emprendedor se siente identificado ("Si vendes y aun así no te queda dinero…"),
     o una afirmación que choca, y que abre una pregunta cuya respuesta solo llega más adelante (bucle abierto; no lo resuelvas al principio);
  2) el texto: "hook_text" es esa misma idea en ≤ 7 palabras, con la palabra clave entre *asteriscos* (se resalta en pantalla);
  3) la imagen: la primera escena muestra una ACCIÓN concreta y reconocible (cuenta bancaria vacía, caja registradora sin clientes,
     chat del jefe, sello FALSO...), nunca un icono quieto;
  4) el sonido: hay un golpe al empezar; la frase debe ser corta y contundente para caer justo con él.
- TEMA AMPLIO, NO DE NICHO ESTRECHO: los ganchos que solo entiende quien ya tiene un negocio ("vendes y no te queda margen")
  hicieron que el 71-75 % pasara de largo. Usa curiosidades que cualquiera ha vivido (el súper, McDonald's, IKEA, Apple, Netflix,
  la psicología de las compras) y saca de ahí la lección para emprendedores. Primero la curiosidad universal, luego la lección.
- La primera escena es un objeto grande y reconocible del tema (no un contador ni una cifra) y debe entenderse sin sonido.
  Mantén la tensión: cada 3-4 escenas una mini revelación o un "pero" que empuje a seguir viendo hasta la respuesta.
- FINAL EN BUCLE: la última frase (tras la CTA) conecta con la primera, de modo que al reiniciarse el vídeo la frase inicial
  parezca su continuación ("...o sigue cobrando menos que todos." → "Cobras menos que todos y..."). Así se ve dos veces.
- ESCRIBE PRIMERO el gancho y la última frase (bucle), luego rellena: gancho -> adelanto -> giro ("pero...") -> problema -> solución.
  Lenguaje de primaria. Cero relleno: si una frase se puede quitar sin perder la idea, quítala (el ~20 % de un guion medio sobra).
  La CTA dura como mucho 1-2 s. El final NO debe sonar a despedida.
- ORIGINALIDAD (política de "contenido no auténtico" de YouTube): cada vídeo tiene una TESIS u OPINIÓN propia ("por eso yo...",
  "la lección real es...") y al menos un dato concreto verificable con su fuente (estudio, empresa, año). Varía escenarios,
  desenlaces y tipos de escena entre vídeos: nunca la misma secuencia. Nova es una mascota que explica, NUNCA un experto humano.
- PATRÓN DE LOS VIRALES ANGLO (Zack D. Films, Mark Tilbury): marca famosa o lugar universal (súper, casino, Costco, Coca-Cola)
  en el 80 % de los vídeos; la primera frase ES la acusación o pregunta del título ("Grocery stores play slow music on purpose");
  nada de presentarse; segunda persona ("you"), tono de complicidad. Cierre: la última frase completa el título (bucle) o
  pregunta al espectador ("Would you fall for it?"). No pidas suscripción en la voz.
- Sin cara. Voz en off. Una escena animada por frase (cada {fmt.get('scene_seconds', [2, 3.5])} s).
- ESTILO DE CONTENIDO: {fmt.get('content_style', '')}
- El 85 % del vídeo es la historia o el aprendizaje: dato curioso, contexto, giro inesperado y explicación concreta
  (nombres reales de herramientas, pasos, cifras orientativas realistas). El espectador debe aprender algo aunque no compre nada.
- Solo al final, en 1-2 frases, conecta de forma natural con que dominar la IA es la ventaja y que alguien te lo puede enseñar,
  y cierra con una CTA breve (elige o adapta): {cta_variants}. Puedes usar "comenta {acc.get('cta.comment_keyword')}".

{VISUALS}
- Texto de la publicación con esta estructura: {fmt.get('caption_structure', '')}
- {fmt.get('caption_hashtags', 5)} hashtags relevantes y de tamaño medio, en el idioma del vídeo.

IDIOMA: {_language_rule(acc)}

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

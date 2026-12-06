# Mejora de vídeo IA / automatizado para Shorts — 6-dic-2026

Fuente: 22 transcripciones de YouTube leídas hoy (subtítulos automáticos). No repite `ai_video_tutorials.md` ni `viral_playbook.md` (d).
- **[V]** = comprobado hoy en la web del proveedor. **(sin verificar)** = lo dice el vídeo o es de memoria. **[P]** = propuesta mía (parámetro razonable, no dato medido).
- Hueco: los vídeos específicos de guion/ganchos (cX8c3R2LFd4 Isaac, 2byPP_9F0-Q y 7I50PECz7SU Kallaway, vgq14_IqdYM, KS4GuYap7gg, Lyiwex_cj1k) y 5NRAOnKc3c8 (Remotion oficial) **no se pudieron leer**: YouTube bloqueó la IP tras 23 descargas. El apartado (e) sale solo de lo que dicen los demás vídeos. Reintentar otro día.
- Casi todos los tutoriales son embudos (comunidad Skool de pago, enlaces de afiliado). Las cifras de ingresos/visitas que dan no están comprobadas.

---

## 1. Notas por vídeo

### a) Flujos de canales animados sin cara
**gly2wBcnZUQ — "Why Your Stickman Animation Videos Fail?!" (Bahaa AI, 190K)** — promociona sus propias herramientas
- Tema: nunca elegido por gusto ni por la IA. Mirar 3 canales del nicho, ordenar por más vistos y quedarse con los *outliers* de los **últimos 3 meses**.
- Guion: alternar frases cortas y largas a propósito, hablar en segunda persona, provocar opinión para comentarios.
- "El secreto es el SRT": cada subtítulo = una escena. El trabajo real es partir el SRT pensando si cada frase merece escena propia (248 escenas en 10 min ≈ 1 cada 2,4 s).
- Truco de consistencia: pedir **9 escenas en una sola imagen (rejilla 3×3)** con una miniatura de referencia de estilo; luego trocear. Mismo personaje y paleta en las 9.
- Quitar silencios de la locución antes de montar. Zoom de entrada + SFX suave en cada cambio de imagen.

**RrWDIWddxqU — "How I Make VIRAL 'Geography Animation' Videos" (Wifi Uni, 24K)** — vende curso; usa ElevenLabs (pago) y Flow
- Analiza Geo Globe Tales (2 M subs, 1 vídeo/semana): "un dato raro explicado sobre **un mapa que nunca deja de moverse**".
- **Sin cortes**: la cámara sale del globo y sigue: zoom, deslizar por fronteras, encender países. "Tus ojos no tienen motivo para irse".
- Fórmula de tema: "algo que has visto 100 veces en un mapa y nunca te has preguntado".
- El guion lleva **[indicaciones de mapa] entre corchetes por línea** = lista de planos. Mismo look en todas: satélite fotorrealista, frontera verde brillante, vecinos en amarillo, resto oscurecido.
- Voz: tono "te lo cuento en el bar", no voz de hype.

**e8kGhcshtqw — "I Made VIRAL Map Animation Videos Using Claude Code" (Grow With Kaz, 165K)** — enlace afiliado ElevenLabs
- Mismo enfoque que el nuestro (código), pero con **imágenes satélite limpias** (sin texto ni bordes) como fondo y el código pone bordes, flechas, etiquetas y cámara.
- La locución se genera antes y manda en los tiempos. Él mismo admite que los SFX automáticos "son molestos": menos y más suaves.
- Guion de ejemplo útil: abre con cifra ("21 miles. That's all…"), pregunta a mitad ("So why not just go round?"), cierre que rima con el inicio ("no way around it, only through it").

**6NNp1tgKLgE — "INSANE Explainer Videos for $0 with Claude" (The AI Garage, 37K)** — vende guía
- Mismo guion + audio, **estilos intercambiables**: isométrico de línea, "stickman cinematográfico", viaje en mapa, "expediente noir".
- **Storyboard primero**: aprobar el orden de escenas antes de animar (el misterio se presenta antes que las pistas).
- Guion con NotebookLM dando **un vídeo de referencia solo para ritmo y gancho** (otro tema), 75 palabras, con petición de comprobación de datos.
- Voz gratis: Google AI Studio (generación de voz). Límite gratis (sin verificar).

**GrFez9F0TF4 — "Viral NEW AI Animation Videos Using Claude" (Higgsfield AI, 267K)** — canal del proveedor = publicidad
- Tres estilos que según ellos ganan: 3D, 8-bit, **personajes 2D planos dentro de un mundo 3D**. Temas perennes: ciencia/psicología, cómo funcionan las cosas, historia.
- Reglas de estilo escritas: personajes planos mirando a cámara; **la luz, las sombras y el desenfoque del escenario también afectan al personaje**; la cámara nunca para.
- Piden **re-gancho cada ~10 s**, entrega de voz variada y **14 expresiones faciales dibujadas con código**. 8-bit: "cada píxel es código", sin generar imágenes.
- Afirman que los virales duran ≥61 s y los de 30 s fracasan (sin verificar; es un vendedor).
- Los guiones meten apartes cómicos del personaje ("I still paid. I'm not an animal").

**FzK2VLccfHc — "How Zack D. Films Outsmarted MrBeast" (Neevs, 215K)** y **aCzbfDGmgzg — "I Animated Zack D. Films First Short Film!" (Odin Lee, 523K)**
- Zack D.: sin intro, sin CTA, sin patrocinios a mitad; "cosas que me parecen interesantes" contadas con claridad y peso emocional. Reinvirtió en calidad de animación, no en volumen.
- Odin Lee: **guion de color**: cada escena más fría y menos saturada según la historia se oscurece. Bloqueo de todos los planos antes de pulir nada.

**E4KANa7aIHI — "Animated Explainer Videos with AI" (Roboverse, 190K)** — OpenArt de pago
- Orden: tema conocido → estilo → **imagen de referencia de estilo** → estructura (una línea de narración por sección) → acción por sección → prompts. Nunca al revés.
- Prompt por escena con bloques fijos: estilo / escena / movimiento de cámara / audio / negativos. Movimiento de cámara lento = sensación de continuidad.

### b) Calidad visual en un pipeline de código (Remotion)
**rK4vrMK4i2U — "Documentary Motion Graphics Using Only Claude Code & Remotion" (MoSidd, 23K)** — vende comunidad
- Capas por escena: fondo en bucle (vídeo de nubes) → plano medio (imagen 6K para poder escalar) → personaje recortado → texto → **acabado** (grano ~10 %, ruido, trama de semitono sobre el personaje, saturación 65 %, brillo 86 %).
- "Truco de animación" sobre imágenes fijas: enmascarar la rueda y girarla, humo en modo de fusión, ojos que se encienden. Una parte que se mueve vende toda la imagen.
- La escena N+1 **empieza en el fotograma final de la N** (posiciones heredadas): parece una sola toma. Texto rodeado con trazo de lápiz.
- SFX concretos por evento: contador, lápiz, motor, riser en un frame exacto.

**uIHJvUVaB34 — "Claude Opus 5.5 Is INSANE at Vox-Style Motion Graphics" (RandomAI, 112K)** — vende comunidad; Higgsfield y Epidemic Sound de pago
- Lo que cambia el resultado es un **sistema de instrucciones en markdown** (paleta, tipografía, layouts, texturas, cómo se mueven elementos y transiciones) sacado de analizar vídeos de referencia fotograma a fotograma.
- "El 50 % de la calidad percibida es sonido". Los SFX se pueden sintetizar con Python (ya lo hacemos).

**kXmY6yQa5q4 — "Claude Code + Remotion = FREE Motion Graphics" (Pouya Eti, 102K)** e **i5bZ-Be9cAQ (vidIQ, 92K)** — vidIQ promociona su producto
- Una captura de Pinterest como referencia de estilo da mejores gráficos que describirlos. Revisar el render y listar defectos concretos (espacio, contraste, icono deformado).
- vidIQ: convertir en gráfico **lo que ya se dice** (el "73 %" se ve, no solo se oye); mirar qué gráficos usa el nicho antes de inventar.

**f4HcdR3cd4M — "Consistent Character Sheets in Nano Banana" (AI Video School, 288K)** y **wV-SNlnsONI (PYROS AI, 16K)**
- Hoja de personaje 16:9 (frente, perfil, espalda, primer plano) y **adjuntarla siempre**, aunque ya haya imagen inicial. Dos personajes = dos hojas.
- Plantilla de prompt con pocos campos variables (acción, lugar, vestuario) y el resto fijo.

### c) Principios de motion design
**Cz-GcIITNrs — "10 Motion Design Principles" (Joshua Craigie, 35K)**
- Timing y espaciado; easing (lineal = aburrido); masa (lo pesado va lento, se aplasta más, rebota menos); anticipación (retroceso antes de salir); arcos (nada va en línea recta).
- Squash & stretch sutil; arrastre/solapamiento (no todo para a la vez); exageración; animación secundaria (el objeto pequeño reacciona al grande); *appeal* (color, brillo, destello).

**0N0NHlvMEWs — "The Principles of Motion Design" (Envato, 253K)** — patrocinado por Envato
- Primero diseño gráfico: jerarquía, contraste, espacio negativo, repetición (no cambiar de fuente a mitad).
- **El timing es jerarquía en el tiempo**: escenas de igual duración = sin historia. Dar más tiempo al plano del "¿eh?" antes de la revelación.
- Anticipación = unos frames de movimiento contrario. *Follow-through* = adónde va la energía después del golpe. Secundaria: cabeza desfasada del brazo, la pelota gira, estela de humo.

**9DhC0QYij5I — "5 Tips I Wish I Knew Before Motion Design" (Nowack Design, 808K)**
- **No todo tiene que moverse**: lo que se mueve pasa a ser lo más importante en ese instante. Animar solo lo que el espectador debe mirar.
- Guiar el ojo: el movimiento de una pantalla termina donde aparece el sujeto de la siguiente.
- Tema por palabras clave: "artesanal" = menos fps, textura, movimiento a saltos; "tech" = suave y calculado. Elegir uno por canal.

### d) Voz y sonido
**nwELsTaELSM — "THIS Trick Makes AI Voices Sound Human: kokoro TTS" (Analytics Camp, 9K)** y **5sT-nx1ZhFA (Null Type, 2K)**
- Kokoro: 82 M parámetros, 54 voces, corre en CPU; corta el texto en trozos de ~50 palabras y los concatena sin degradar en textos largos.
- **La puntuación es el control de ritmo**: punto = pausa larga, coma = media, doble guion "--" antes y después de una palabra = pausa dramática aunque no sea gramatical.
- Marcas de acento antes de la palabra para enfatizar. Pronunciación forzada con IPA: `[Kokoro](/kˈOkəɹO/)` (útil para marcas y topónimos).
- Python: `KPipeline(lang_code="a")`, `pipeline(text, voice="af_heart")` devuelve trozos a 24 kHz; necesita espeak-ng instalado.

**KhQTKG3Xtbs — "How I Actually Make AI Voice Sound Real" (Isaac, 781K)** — ElevenLabs (pago, enlace afiliado)
- 4 elementos: cambio de tono, **pausas en lo importante** (no cortar todas), énfasis, y texto escrito como habla una persona.
- Generar **de pocas frases en pocas frases**, varias tomas de cada una; cada toma sale con tono y velocidad algo distintos y esa variación es lo que quita el "patrón IA". Mayúsculas = énfasis, "…" = duda, "!" = energía.
- Después: cortar silencios, dejar pausas intencionadas, ecualizar (paso alto). Voz propia de marca, no la de la biblioteca que usa todo el mundo.

**tzfzkTAQsnE — "3 Sound Design Secrets" (Herman Huang, 1,1M)** — patrocinado por Happy Editing (packs de pago)
- **Capas por frecuencia**: un whoosh grande = grave + medio + agudo, no un solo archivo.
- Hacer hueco a la voz bajando los medios de la música. Comprometerse con **un solo estilo de SFX** por vídeo/canal.
- Entrar a la música con el primer golpe invertido como riser; salir con reverb sobre el último golpe + impacto.

**JOm_EqBoW0M — "The ONLY 3 Sound Effects You Need" (Tim Runia, 346K)** — vende su pack
- Whoosh = movimiento (grave y lento = serio; corto y agudo = cómico). Riser = tensión. Impacto = "esto importa". Click = ritmo en series rápidas.
- Combos: riser → impacto; rumble grave + riser de platillo → corte a silencio; whoosh → impacto en el cambio de plano.

---

## 2. Top 15 mejoras para nuestro motor (impacto en retención / esfuerzo)

1. **Mapa en plano continuo, sin cortes (Odd Atlas).** Una sola cámara de principio a fin en `geomap.tsx`: globo (`geoOrthographic`) → país → anomalía con `d3.interpolateZoom` (zoom suave de van Wijk; d3-interpolate, ISC). Encadenar 4-6 paradas; en cada una se enciende algo. Resto del mapa a opacidad 0,3; objetivo con trazo brillante (`feGaussianBlur` stdDeviation 6-8 debajo del trazo). [P]
2. **Lista de planos dentro del guion.** `script_gen.py` devuelve por frase `[cue]` visual + `focus` (qué mira el ojo) + `beat` (hook / build / rehook / twist / payoff). Validar: ninguna escena >4 s sin cambio visible, **re-gancho cada 8-10 s**, 1-2 apartes de humor del personaje. Storyboard JSON primero; render después.
3. **Capa de acabado global ("finish").** Grano: 8 PNG de ruido 540×960 alternados cada 2 frames, `mix-blend-mode: overlay`, opacidad 0,06-0,10 (más barato que `feTurbulence` por frame). Viñeta radial 0→0,35. Trama de semitono (`radial-gradient` 6-8 px) solo sobre personajes/recortes. Saturación 0,85-0,9 del fondo para que el acento destaque. [P]
4. **Anticipación + rebote + arrastre en `useActorTransform`.** Antes de entrar/moverse: 3-4 frames a −6/−8 % en sentido contrario. Llegada con `spring({damping: 11, stiffness: 170, mass: 0.7})` (pasa ~8 % y vuelve). Hijos (objeto en mano, cabeza, etiqueta) con 2-4 frames de retraso. Salidas con ease-in de 5-6 frames, nunca fundido lento. [P]
5. **Squash & stretch con volumen constante.** Al caer/aparecer: `scaleY 0.82, scaleX 1.18` durante 2 frames → 1,06/0,95 → 1. En desplazamiento rápido estirar 1,15 en la dirección del movimiento. Aplicarlo a emojis y a la cabeza del stickman; no al texto. [P]
6. **"No todo se mueve": un foco por instante.** Máximo 2 animaciones simultáneas; cuando corre un contador o aparece la cifra clave, congelar deriva de fondo y actores secundarios. El sujeto del plano siguiente aparece donde terminó el movimiento del anterior (heredar x,y entre escenas = *match cut*).
7. **Duraciones desiguales a propósito.** El plano previo a la revelación dura 1,3-1,5× la media; los de acumulación 0,7×. Hoy los planos salen casi iguales y eso se lee como plantilla. Campo `weight` por escena en el guion.
8. **Personaje dentro del escenario.** Sombra de contacto (elipse negra 25 % bajo los pies que se encoge al saltar), tinte del personaje con el color de luz de la escena (`feColorMatrix` o capa multiply 10-15 %), fondo lejano con blur 3-4 px y paralaje en 3 capas (0,3× / 0,6× / 1×). Es la regla "la luz del mundo toca al personaje".
9. **Más actuación del stickman.** Pasar de ~6 caras a 12-14 (cejas, ojos entornados, boca torcida, sudor, lágrima). Interpolar entre poses por ángulos con arco y anticipación en vez de cambiar de golpe. Animar al personaje "a doses" (`Math.floor(frame/2)*2`) con la cámara a 30 fps da aspecto dibujado a mano. Boca con amplitud real del audio (`useAudioData` + `visualizeAudio` de `@remotion/media-utils`).
10. **3 "looks" intercambiables por canal** con el mismo guion: (a) stickman actual + acabado, (b) collage documental (recortes + semitono + papel + trazo de lápiz con `evolvePath` de `@remotion/paths`), (c) pixel-art (render de la escena a 1/6 y `image-rendering: pixelated`) o isométrico de línea. Rotar por vídeo y medir. Cada look = un markdown de reglas + tokens (paleta, fuente, curvas, texturas).
11. **Sonido en capas y de un solo estilo.** Cada transición grande = 3 capas (grave <150 Hz, medio, aire >4 kHz) en `make_music.py`. Combo fijo riser → impacto → 0,3 s sin música. Clicks en series rápidas. Hueco para la voz: `equalizer=f=2500:t=q:w=1.2:g=-4` en la música + `sidechaincompress`. Final/bucle: último golpe con `aecho`; entrada con el primer golpe en `areverse`. [P]
12. **Voz por frases con variación.** Kokoro frase a frase, `speed` 1,10-1,18 con ±3 % aleatorio por frase; puntuación como control (", " "--" "…"), IPA para marcas. Cadena ffmpeg: `silenceremove` (>250 ms) salvo pausas marcadas de 300-450 ms antes de cifra/giro → `highpass=f=80` → `acompressor` → `loudnorm=I=-14:TP=-1.5`. Una voz por canal distinta de las de edge-tts. [P]
13. **Imagen real o generada como "prueba" con una parte que se mueve.** Recorte PNG + una sola pieza animada (rueda, humo, parpadeo de luz) + push-in 1,00→1,08. Generar a 2× para poder escalar. Para series de imágenes coherentes: una rejilla 3×3 por generación y trocear con Pillow.
14. **Guion de color por vídeo.** Paleta que evoluciona con la historia: inicio saturado → problema frío/desaturado → giro con cambio de tono → cierre cálido. Interpolar `bg1/bg2/accent` del `ThemeCtx` por `beat` en vez de un tema fijo.
15. **Adornos con licencia libre.** `@remotion/lottie` para confeti, fuego, flechas, check (LottieFiles gratis); Open Peeps (CC0, SVG) para variar personas en planos de multitud; transiciones de sección con `@remotion/transitions` (`TransitionSeries` + `springTiming`); desenfoque de movimiento en paneos rápidos con `@remotion/motion-blur` (`<Trail>`). Nombres de API: comprobar en docs.

---

## 3. Herramientas gratis

| Herramienta | Para qué | Límite gratis real | Licencia / pega |
|---|---|---|---|
| Remotion + `@remotion/*` (transitions, paths, noise, lottie, media-utils, motion-blur, captions) | Motor, transiciones, trazos, ruido (`noise3D`), audio | Gratis para particulares y empresas de ≤3 personas, automatización incluida **[V]** | Si el proyecto crece a >3 personas, licencia de pago |
| d3-geo, d3-interpolate | Proyecciones, zoom suave, rutas (`geoInterpolate`) | Ilimitado | ISC |
| Natural Earth / NASA Blue Marble | Fondo satélite o relieve bajo los vectores | Ilimitado | Dominio público (sin verificar hoy) |
| Kokoro-82M | Voz local en CPU / Actions | Ilimitado | Apache 2.0 (ya comprobado en playbook); necesita espeak-ng |
| Piper | Voz local alternativa | Ilimitado | Repo original MIT archivado en oct-2025 **[V]**; el nuevo es `piper1-gpl` (GPL, sin verificar); mirar licencia de cada voz |
| Google AI Studio (voz) | TTS con control de estilo por prompt | (sin verificar) | Requiere cuenta/clave; condiciones cambian |
| LottieFiles (animaciones gratis) | Adornos animados JSON | Los marcados como gratis | Lottie Simple License: uso comercial sí, atribución no obligatoria; prohibido redistribuir como colección **[V]** |
| Open Peeps | Personas dibujadas SVG/PNG | Ilimitado | CC0 **[V]** |
| Kenney.nl | Iconos, UI, SFX | Ilimitado | CC0 **[V]**; revisar el archivo de licencia de cada pack de audio |
| YouTube Audio Library | Música y SFX | Ilimitado | "Copyright-safe", sin reclamación de Content ID, monetizable; las pistas CC exigen atribución **[V]** |
| Freesound | SFX | Ilimitado | Solo usar filtro **CC0**; CC-BY exige atribución y CC-BY-NC no vale **[V]** |
| Pixabay (audio) | Música y SFX | Ilimitado | Gratis sin atribución **[V]**; la licencia no dice nada de Content ID: posible reclamación (sin verificar) |
| whisper.cpp (`@remotion/install-whisper-cpp`) | Tiempos por palabra si la voz no los da | Ilimitado | MIT (sin verificar) |
| NotebookLM | Analizar ritmo/gancho de un vídeo de referencia | (sin verificar) | Manual, cuenta Google |
| Pinterest | Referencias de estilo para el "style bible" | Gratis | Solo como referencia; no reutilizar los clips |

**De pago (no usar):** ElevenLabs, Higgsfield, OpenArt, Topaz, Epidemic Sound, Artlist, packs de SFX de Happy Editing y Story Sound Pack, Envato, vidIQ, comunidades Skool.

---

## 4. Qué NO hacer

- **No** usar el truco de la consola del navegador para descargar previsualizaciones de voz de HeyGen (gly2wBcnZUQ): es saltarse el pago, incumple condiciones.
- **No** clonar voces ajenas ni usar recortes de "Google Imágenes" como si fueran libres (rK4vrMK4i2U lo hace). Solo dominio público, CC0 o generado por nosotros.
- **No** caricaturizar a personas reales (ojos rojos, "villano") en historias de marca: riesgo de difamación y de política de YouTube.
- **No** ejecutar los `.zip`/`.bat`/"skills" que regalan los tutoriales: código de terceros sin revisar. Las ideas se copian; el código no.
- **No** animar todo a la vez ni añadir SFX en cada elemento: el propio autor del skill de mapas reconoce que cansan. Un foco, ≤1 SFX/s.
- **No** mezclar estilos de sonido (golpes de tráiler + dings limpios) ni cambiar de tipografía o paleta a mitad de vídeo.
- **No** quitar todas las pausas: suena a robot. Dejar las de antes de cifra y giro.
- **No** generar la locución entera de una vez: sale el "patrón IA" plano.
- **No** encadenar clips imagen→vídeo por último fotograma en nuestro pipeline: cada error se hereda, gasta créditos y no hay API gratis estable.
- **No** dar por buena la regla "≥61 s" ni las cifras de ingresos: vienen de vendedores. Probar con 10 vídeos por variante.
- **No** repetir un único look: los canales que copian un "skill" público acaban todos iguales; el nuestro debe tener reglas de estilo propias.

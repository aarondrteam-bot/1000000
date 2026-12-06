# Viral playbook — Shorts animados (NovaPrompt + Odd Atlas) · 6-dic-2026

Complementa (no repite) shorts_strategy.md, viral_shorts_en.md, viral_log.md, ai_video_tutorials.md.
Leyenda: **[V]** verificado en fuente primaria o estudio con datos · **[S]** fuente secundaria/blog · **(sin verificar)** hipótesis o criterio propio.

## (a) Diagnóstico: por qué nos paramos en ~1,2K

1. **~1,2K es la mediana normal de un canal nuevo, no un castigo.** vidIQ (367.243 canales creados ene-jun 2025): mediana a 30 días del 1.er Short 1.362 vistas, 5.º 1.275, 10.º 1.344; el mejor de los 10 primeros: 8.832. Solo el 56,6 % de los Shorts llega a 1K y el 20,9 % a 10K. "No hay crecimiento incremental": el volumen solo compra más intentos. **[V]**
2. **Es la tanda semilla.** Todd Sherman (jefe de producto de Shorts): el Short se prueba con un "seed audience"; luego crece o se apaga y "parece atascado". YouTube no publica el tamaño de la tanda ni umbrales; las cifras "200/300/1.000" de blogs no tienen fuente. **[V]** Que 4 vídeos caigan casi exactos en 1,2K encaja con una tanda de tamaño fijo que no pasa de ronda (sin verificar).
3. **Nuestro "se quedan" (22-31 %) está muy por debajo del corte.** Paddy Galloway (3.300 M de vistas, 5.400 Shorts, 33 canales): <60 % visto-vs-deslizado "rara vez funciona"; los mejores están en 70-90 %. Con 7 de cada 10 deslizando, ninguna tanda se amplía. Es EL cuello de botella; todo lo demás es secundario. **[V, datos de 2023]**
4. **Nicho saturado de clones.** Búsqueda hoy de "weird borders shorts": decenas de Shorts de canales pequeños con 0,7-2K (Baarle, Canadá-Dinamarca, España…) subidos en las últimas horas/días. Mismos temas que los nuestros (Baarle, Faisanes). El feed ya tiene 20 versiones; la nuestra no aporta ángulo nuevo. **[V, scrape propio 6-dic]**
5. **Los ganadores del nicho son más largos y hablan más rápido.** Transcripciones: Wallace Line 30M (62 s, 3,0 palabras/s), Namibia 7,6M (62 s, 4,2 p/s), Strangest Borders 4,1M (62 s), US borders 355K (81 s), "Border inside same country" 11K en 1 día (41 s), descuentos 7,9M (62 s, 3,7 p/s), pricing 4,5M (54 s). Ninguno dura 25-35 s. Galloway: los Shorts más largos rindieron mejor de media y los de AVD >50 s promediaron 4,1M. **[V]**
6. **Los 0 vistas de las tandas seguidas:** no hay confirmación oficial de penalización por subir seguido. Sherman: el volumen no da alcance ("quality over quantity"); borrar y resubir puede verse como spam. Guías y foros hablan de un filtro anti-spam para canales nuevos (sin verificar). Hipótesis más probable: canal sin historial + 8-10 vídeos de plantilla idéntica en horas = cada vídeo recibe una semilla mínima o ninguna.
7. **Riesgo de "contenido no auténtico" ya en el diseño.** Texto oficial: contenido "que parece hecho con plantilla o que resulta repetitivo tras ver varios vídeos seguidos del canal". Aclaración del 16-jul-2026: 3 categorías, la 1.ª es "genérico/repetitivo, fácil de hacer con IA, CGI o plantillas, sin arco narrativo". Se evalúa a nivel de canal. 8 vídeos/día con misma voz, mascota y estructura es exactamente el patrón. **[V]**
8. **Frescura:** teoría de Mario Joos (sin confirmar por YouTube): desde sept-2025 los Shorts de >28-30 días reciben menos impresiones. Implica constancia diaria, no ráfagas. **[S]**

## (b) Qué cambiar ya (por prioridad)

1. **Parar las ráfagas: 1 Short/día por canal (máx. 2, separados ≥6 h)** durante 2 semanas. Los 10 renders sobrantes se guardan y se publican solo los mejores.
2. **Objetivo único medible: "se quedan" ≥60 %** (meta 70 %). No subir un vídeo cuyo primer segundo no se pueda entender sin sonido ni contexto.
3. **Voz en el fotograma 0** (sin silencio inicial: recortar el audio TTS hasta el primer fonema) y **primera frase ≤8 palabras, en segunda persona**. Todos los ganadores transcritos empiezan a hablar en 0,0-0,1 s.
4. **Primer plano ya en movimiento y con el "objeto raro" a tamaño ≥40 % del alto**: el mapa ya haciendo zoom hacia la anomalía resaltada en color, no un mapa quieto que luego se anima.
5. **Subir a 40-55 s con historia (plantillas T1-T3)** y ritmo de voz **3,0-3,6 palabras/s** (edge-tts `--rate=+12%` a `+18%`). Medir nuestra tasa actual; si es <2,7 p/s, es lenta.
6. **Un solo tema por vídeo con ángulo que no esté ya hecho.** Antes de producir: buscar el tema en Shorts; si hay >5 versiones recientes con el mismo enfoque, cambiar de ángulo (consecuencia humana concreta: "el bar donde la frontera cierra media sala a las 22:00") o de tema.
7. **Romper la plantilla entre vídeos:** rotar 3-4 estructuras (c), 2-3 paletas, 2 voces por canal como máximo pero con distinto arranque visual; no repetir tema (vino ×2) ni el mismo desenlace.
8. **Giro explícito a mitad** ("But here's the twist / the strange part") en el 45-60 % del vídeo, con cambio visual fuerte. Está en casi todos los ganadores transcritos.
9. **Final sin despedida ni "follow"**: la última frase termina la idea y enlaza con la primera (bucle). Cortar el último segundo muerto.
10. **Mirar en Studio, por vídeo, la curva de retención a 0-3 s** y anotar en performance_log: se quedan %, % medio visto, duración, plantilla usada, tipo de gancho. Decidir con 10 vídeos por variante, no con 1 (el mejor de 10 es 6,5× la mediana).
11. **No borrar ni resubir** los de 0 vistas (riesgo de spam según Sherman). Dejarlos.
12. **Verificar los canales por teléfono** (gratis; lo hace el usuario): desbloquea funciones intermedias y es el primer paso para límites diarios más altos. Efecto sobre el alcance: (sin verificar).
13. **Configurar país = Estados Unidos (o el real) e idioma del vídeo = inglés** en cada subida, y subir el .srt en inglés (hoy 98 % sin subtítulos). Efecto en reparto geográfico: (sin verificar), pero quita ambigüedad con los comentarios en español.
14. **Publicar 1-3 h antes de la tarde-noche de EE. UU.** (18:00-21:00 ET → subir 16:00-18:00 ET = 22:00-00:00 hora peninsular). Efecto pequeño; no optimizar más que eso.
15. **Cambiar de voz TTS** a una menos usada (ver e) y fijarla como marca; añadir 1 frase de opinión/tesis propia por vídeo (requisito de "perspectiva original").

## (c) Ganchos y plantillas

### Qué hacen los ganadores en 0-3 s (de las transcripciones)
- Voz desde 0,0 s; la promesa completa cabe en 2-4,5 s.
- Tres arranques dominantes: **"If you've ever looked at a map of X, you might have noticed…"** (Namibia 7,6M), **"Can you believe there's an invisible line…"** (Wallace 30M), **"Most people think X… but it's not. Look at the map."** (Hong Kong), **"Brands use this trick to make you spend twice as much"** (7,9M), **"This is how brands trick you into…"** (4,5M).
- Gancho = frase + fotograma contando lo mismo; texto en pantalla 3-7 palabras, frase hablada 5-10 **[S, vidIQ]**. Jenny Hoyos: "tienes un segundo"; sorpresa → curiosidad → recompensa; el gancho anticipa el final **[V, blog.youtube]**.

### 10 fórmulas reutilizables
| # | Fórmula | Odd Atlas | NovaPrompt |
|---|---|---|---|
| 1 | Look at the map: "If you look at [mapa], you'll notice [rareza]" | "Look at Africa. One country has a 280-mile arm." | "Look at this menu. One price is fake." |
| 2 | Creencia rota: "Most people think X. It's not." | "Most people think Russia ends here. It doesn't." | "You think Costco sells hot dogs. It sells memberships." |
| 3 | Imposible: "There's a [cosa] that [no debería existir]" | "There's a town in the US you can't drive to without leaving the US." | "There's a product Coca-Cola loses money on. On purpose." |
| 4 | Acusación en 2.ª persona: "[Marca] is tricking you every time you…" | "Your map is lying about Greenland." | "IKEA makes you walk 1 km on purpose." |
| 5 | Cifra absurda primero | "This border is 85 metres long." | "$1.50. Same price since 1985." |
| 6 | Pregunta-apuesta | "Which country does this house belong to?" | "Which popcorn would you pick? Wrong." |
| 7 | Consecuencia humana | "This man changes country when he rolls over in bed." | "A cashier got fired for lowering this price." (solo si es real) |
| 8 | Prohibición/ley | "Chewing gum can cost you $1,000 here." | "It's illegal for this brand to go on sale." |
| 9 | Error histórico | "A drunk surveyor created this border." (solo si es real) | "Blockbuster laughed at this offer." |
| 10 | Superlativo + giro | "The shortest border between two US states is zero miles." (55K en 3 d) | "The most profitable item at McDonald's isn't food." |

Regla: nada de "Did you know" a secas (lo usan todos los clones de 1K); el dato concreto va dentro de la primera frase.

### 5 plantillas estructurales (rotarlas)
- **T1 Misterio del mapa (45-60 s):** rareza visible (0-3 s) → "there's a funny story why" (3-8) → año + actores (8-25) → problema/obstáculo (25-40) → giro irónico (40-52) → frase que devuelve al plano inicial. Ej.: Namibia/Caprivi; Point Roberts.
- **T2 Creencia → prueba → fecha de caducidad (35-45 s):** "Most think X" → "look at the map" → 3 pruebas rápidas (moneda, pasaporte, lado de conducción) → causa en 2 frases → "but here's the twist" con dato abierto. Ej.: Hong Kong 2047; Kaliningrado.
- **T3 Truco de marca en escena (40-55 s):** acusación → situación cotidiana con stickman comprando → mecanismo con 1 cifra y estudio → 2.º ejemplo de marca famosa → "y lo acabas de hacer hoy". Ej.: decoy, shrinkflation.
- **T4 Escalada de 3 (50-60 s):** promesa "3 borders that feel like a prank" → raro → más raro → el más raro (guardar el mejor para el final, anunciarlo al principio). Ej.: 4,1M "Strangest Borders". Usar con moderación: es el formato más clonado.
- **T5 Diálogo/sketch (40-55 s):** dos stickmen (marca vs cliente) discuten; el cliente descubre el truco. Ej.: Gatorade 32→28 oz (1,2M). Rompe la plantilla narrador+mascota y sirve de "perspectiva propia".

## (d) Especificación de movimiento y sonido (1080×1920, 30 fps)

Casi todo aquí es práctica de edición y criterio propio, no dato medido **(sin verificar)** salvo donde se indica; validar con la curva de retención.

**Cámara**
- Nunca plano estático: deriva continua (escala 1,00→1,06 en 60 frames, o paneo 20-40 px).
- **Zoom punch** en cada palabra clave/cifra: escala +8-12 % en 4-6 frames con easing out, vuelve en 8-10 frames. Máx. 1 cada 2-3 s.
- Mapas: empezar ya dentro de un zoom (país → anomalía) en los primeros 20-25 frames; la anomalía en color saturado sobre mapa desaturado; trazo de frontera animado (stroke-dashoffset) en 12-18 frames.
- Cambio de plano cada 1,5-2,5 s (45-75 frames); en el gancho, 2-3 planos de ≤1,2 s.

**Subtítulos cinéticos**
- 1-3 palabras por tarjeta, sincronizadas palabra a palabra con los word boundaries del TTS. Para explicación educativa los blogs recomiendan palabra a palabra **[S]**.
- Tamaño: 6-8 % del alto (≈110-150 px de cuerpo), peso 800-900 (Montserrat/Poppins/Inter Black), mayúsculas, trazo negro 8-10 px + sombra.
- Posición: centro vertical al 60-68 % del alto. Zona segura: caja central ~984×1500 px; nada importante en los 300-380 px inferiores ni en los 190 px derechos (botones) **[S]**.
- Color: blanco; palabra activa en amarillo (#FFE600) o color de marca del canal; cifras y "trampa" en rojo/verde. Entrada: pop de escala 0,8→1,0 en 3-4 frames.
- Un solo color de acento por canal = identidad sin plantilla repetitiva.

**Transiciones e interrupciones de patrón**
- Cortes secos por defecto; whip-pan o zoom-through (6-8 frames) solo en cambio de sección.
- Interrupción cada 6-8 s: inversión de color de fondo 2 frames, shake de 4-6 px durante 6 frames, congelado + sello, o cambio a "pantalla de móvil"/ticket (interfaz reconocible, ver viral_log).
- En el giro (45-60 % del vídeo): cambio de paleta de fondo + riser + pausa de voz de 6-8 frames.
- Pista de progreso: en T4 contador "1/3"; en el resto evitar barra de progreso (delata cuánto falta); mejor una pregunta abierta en pantalla hasta la respuesta.

**Sonido**
- Música: cama instrumental constante a -18/-22 dB bajo la voz (voz a -6/-3 dB pico); con pulso 100-130 bpm; cortes alineados al compás cuando sea posible. YouTube Audio Library / Pixabay (gratis, licencia válida).
- SFX: whoosh corto en cada transición, pop/click en cada entrada de objeto, "ding"/caja registradora en cifras, golpe grave en el giro. No más de 1 SFX por segundo; a -12/-15 dB.
- Riser de 0,7-1 s antes del giro y antes de la frase final; silencio de música de 0,3 s justo en la revelación.
- Bucle: el último frame y el SFX final iguales al inicio.

**Color/contraste**
- Fondo oscuro o muy saturado (no blanco puro: en el feed parece diapositiva); máx. 3 colores + neutros; contraste texto/fondo ≥7:1.
- Stickmen con contorno grueso (8-10 px) y una prenda de color para distinguir personajes.

## (e) Checklist de subida

- **Título:** 4-8 palabras, promesa concreta + 1 emoji como mucho, sin hashtags en el título (los títulos llenos de hashtags son la marca de los clones de 1K). Fórmulas: "Why [lugar/marca] [hace algo raro]", "The [superlativo] Border Is [dato imposible]", "[Marca]'s [objeto] Is a Trap".
- **Descripción:** 1-2 frases con las palabras clave naturales + fuente del dato (refuerza valor educativo) + 2-3 hashtags específicos (#geography #borders / #marketing #psychology). Sherman: los hashtags pueden ayudar, sin fórmula general **[V]**. Las etiquetas (tags) pesan mínimo según YouTube **[S]**.
- **Hora:** sin efecto grande. Sherman: no optimizar la hora salvo noticias **[V]**. vidIQ (80,3M Shorts): viernes tarde-noche mejor, martes/miércoles tarde segundo nivel; diferencias de pocos puntos a 30 días; publicar algo antes del pico **[V]**. Por defecto: 16:00-18:00 ET.
- **Cadencia:** 1/día por canal, fija. Sin ráfagas ni programaciones cada hora.
- **Ajustes:** idioma del vídeo inglés; subtítulos .srt en inglés subidos (no depender de los automáticos); país del canal configurado; categoría Education; "No, no es contenido para niños"; etiqueta de contenido alterado: no hace falta en animación 2D no realista.
- **Vídeo relacionado:** enlazar al mejor Short del mismo canal (o al largo cuando exista).
- **Miniatura:** irrelevante para el feed ("la mayoría nunca se ven", Sherman) **[V]**; elegir un frame con texto grande solo por estética del perfil.
- **Comentario fijado:** pregunta binaria ligada al vídeo ("Would you live in a house split by a border?"). Fijar comentarios figura como función avanzada en la ayuda de YouTube: puede no estar disponible aún **[S]**. Responder a los primeros comentarios.
- **Anti "no auténtico":** distinta estructura, desenlace y arranque visual en vídeos consecutivos; tesis propia; fuente citada; no más de 1-2/día; nada de slideshow; no presentar a Nova como experto humano en finanzas. Ojo: desde marzo-2026 hay encuesta a espectadores sobre "AI slop" y la prensa indica que los canales sin rostro están siendo los más golpeados; no se documentan reversiones **[S]**.
- **No borrar/resubir**, no duplicar tema entre canales.

### Herramientas gratis para subir calidad
- **Imágenes por API:** Cloudflare Workers AI: 10.000 neuronas/día gratis; FLUX.1 schnell cuesta ~4,8 neuronas por tile 512×512 + 9,6 por paso (decenas-cientos de imágenes/día); FLUX.2 klein 4B ~26 por tile **[V, docs de precios]**. Requiere cuenta gratuita (crearla es decisión del usuario).
- **Pollinations:** sin clave, ~1 imagen/5 s por IP, posible marca de agua en modo anónimo, modelos gratis cambiantes **[S, sin verificar]**.
- **Gemini / AI Studio:** límites gratis de imagen no confirmados en la doc consultada (sin verificar). Vídeo (Veo) gratis por API: no encontrado.
- **Sin IA y 100 % legítimo (recomendado para Odd Atlas):** Natural Earth (GeoJSON, dominio público), Wikimedia Commons / NASA (comprobar licencia por imagen), Fluent Emoji 3D (MIT), OpenMoji. Foto real con Ken Burns 1-1,5 s como "prueba" dentro de la animación rompe el aspecto de plantilla.
- **Clips de vídeo IA gratis en pipeline:** no hay opción estable sin créditos; mantener lo descartado en ai_video_tutorials.md.
- **TTS:** Kokoro-82M (pesos Apache 2.0, local, sirve en GitHub Actions; voces de referencia af_heart, af_bella, bf_emma) **[V, model card]**; velocidad en CPU: medir (sin verificar). edge-tts: calidad alta pero usa un endpoint no documentado de Microsoft (zona gris de condiciones de uso) y sus voces (Andrew/Ava/Brian/Emma) son las de miles de canales **[S]**. Chatterbox: una fuente lo da por retirado en ago-2026 (sin verificar). Propuesta: Kokoro como voz propia de cada canal, +12-18 % de velocidad.

## (f) Fuentes

- vidIQ Research, primeros 10 vídeos (jul-2026): https://vidiq.com/research/youtube-first-10-videos-study/
- vidIQ Research, frecuencia de subida (10,2M canales ≥1K subs; correlacional, no separa Shorts): https://vidiq.com/research/youtube-upload-frequency-study/
- vidIQ, algoritmo de Shorts 2026: https://vidiq.com/blog/post/youtube-shorts-algorithm/
- vidIQ, mejor hora (40M + 80M vídeos): https://vidiq.com/blog/post/best-time-publish-video-youtube/
- vidIQ, ganchos virales: https://vidiq.com/blog/post/viral-video-hooks-youtube-shorts/
- Paddy Galloway, hilo 3.300 M de vistas (abr-2023): https://threadreaderapp.com/thread/1646898356419981315.html
- TechCrunch, Todd Sherman Q&A (ago-2023): https://techcrunch.com/2023/08/25/youtube-demystifies-the-shorts-algorithm-views-and-answers-other-creator-questions/
- YouTube Blog, Sherman + Jenny Hoyos (28-ene-2025): https://blog.youtube/creator-and-artist-stories/youtube-shorts-deep-dive/
- Search Engine Journal, teoría de frescura de Mario Joos: https://www.searchenginejournal.com/youtube-shorts-algorithm-may-now-favor-fresh-over-evergreen/562661/
- YouTube Help, políticas de monetización (contenido genérico/repetitivo): https://support.google.com/youtube/answer/1311392
- TechCrunch, aclaración "AI slop" (20-jul-2026): https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/
- The Next Web, canales sin rostro como daño colateral (15-jun-2026): https://thenextweb.com/news/youtube-ai-slop-crackdown-faceless-creators-collateral-damage
- YouTube Help, verificación y acceso a funciones: https://support.google.com/youtube/answer/171664 · https://support.google.com/youtube/answer/9890437
- YouTube Help, métricas de contenido ("stayed to watch"): https://support.google.com/youtube/answer/12220281
- ytstudiodesktop, Shorts <1.000 vistas: https://www.ytstudiodesktop.com/blog/shorts-getting-less-than-1000-views
- Subtítulos (blogs de proveedor, cifras contradictorias): https://www.opus.pro/blog/youtube-shorts-caption-subtitle-best-practices · https://blitzcutai.com/blog/best-caption-size-youtube-shorts-2026
- Cloudflare Workers AI, precios: https://developers.cloudflare.com/workers-ai/platform/pricing/
- Pollinations API: https://github.com/pollinations/pollinations/blob/master/APIDOCS.md
- Kokoro-82M: https://huggingface.co/hexgrad/Kokoro-82M · edge-tts: https://pypi.org/project/edge-tts/
- Shorts transcritos (youtube_transcript_api, 6-dic): O96MiXxXz6k (Wallace Line, 30M), hMIC1RsZWTk (Namibia, 7,6M), qi45Q860HQI (Strangest Borders, 4,1M), nAAPiBEVVIc (US borders, 355K), yeVa8TP-z4o (zero miles, 55K/3 d), Y3VoFpZwFLQ (Hong Kong, 11K/1 d), j4md13eAN-Y (descuentos, 7,9M), VbQk-znqJCk (pricing, 4,5M), Q9FVqY1ATRM (shrinkflation, 1,2M).

No conseguido: declaraciones de Todd Beaupré sobre cadencia de Shorts, informe de Retention Rabbit específico de Shorts, desgloses de Zack D. Films/Hoog, umbrales oficiales de cualquier métrica (YouTube no los publica).

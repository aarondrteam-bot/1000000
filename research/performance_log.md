# Registro de rendimiento (el «cerebro»): qué hicimos, qué pasó y qué aprendemos

Cada vídeo publicado se apunta con sus rasgos y sus métricas. Las hipótesis se confirman o se descartan con datos y la sección «Reglas aprendidas» se actualiza.

## YouTube @novaprompt.business (inglés). Lectura del 4-dic-2026, 15:00
| Short | Publicado | Rasgos | Vistas | Se quedan | Me gusta |
|---|---|---|---|---|---|
| You make sales every month and keep nothing | 3-dic | Nicho estrecho (margen), primer fotograma vacío, gancho con fundido | 6 | ~25 % | 0 |
| Why cheap prices kill your sales | 3-dic | Estudio del vino, primer fotograma vacío, paneles | 16 | 26,7 % | 0 |
| Why milk is always at the back of the store | 4-dic | Curiosidad universal, primer fotograma lleno, CTA corta, bucle | 86 | **31,0 %** | 1 |
| McDonald's doesn't make its money on burgers | 4-dic | Marca famosa, primer fotograma lleno, bucle | **131** | 27,3 % | 1 |
| Why IKEA makes you build your own furniture | 4-dic | Marca famosa, estudio, primer fotograma lleno | 24 | 21,7 % | 0 |
| Medium popcorn is a trap | 4-dic | Precio cebo, gráfica | (recién publicado) | — | — |
| Lower your price, lose customers | 4-dic | **1.º con stickman + Nova**, cortes ≤1,7 s, movimiento constante, personas | (recién publicado) | — | — |

### Lectura
- Desde que el primer fotograma está lleno y el tema es universal, las vistas se multiplican por 5-20 (de 6-16 a 86-131). El feed reparte más.
- La retención apenas sube (del 25-27 % al 22-31 %): unos 7 de cada 10 siguen deslizando. El primer segundo sigue sin enganchar del todo.
- Las marcas famosas o las situaciones cotidianas (McDonald's, el súper) consiguen más vistas que un estudio abstracto (IKEA, vino).
- Hipótesis pendiente: el estilo stickman con personas, cortes rápidos y movimiento constante subirá «Se quedan» por encima del 35 %. Se comprueba con «Lower your price» frente a «Why cheap prices» (mismo tema, distinto estilo).

## Reglas aprendidas (vigentes)
1. Primer fotograma lleno y tema universal o de marca famosa → más reparto.
2. Gancho en 2-3 tomas de 1-1,5 s con un suceso visual. Personas haciendo la acción. Nova explica.
3. Petición de envío dirigida a una persona concreta, en el texto y en el final.

## Próximo experimento
- 2 Shorts con stickman + Nova sobre marcas famosas con historia humana: el perrito de 1,50 $ de Costco y el «nuestra pizza era mala» de Domino's. Objetivo: más del 35 % se queda.

## 5-dic-2026 09:50 · vistas públicas (curl)
NovaPrompt EN (10 Shorts): McDonald's 127 · leche 85 · IKEA 25 · precios baratos 17 · ventas 7 || 4-dic tarde (subidos seguidos tras el límite diario): Costco 0 · vino 0 · palomitas 0 · Domino's 1 · música 1.
Odd Atlas (día 1): Faisanes 569 · Bir Tawil 76 · Peñón 36 · Baarle 2 (1 h) · Emu 0 (25 min). 1 suscriptor.
Hipótesis 0 vistas: tanda de uploads seguidos + límite diario alcanzado → la prueba inicial no reparte; plantilla idéntica (voz, mascota, estructura) = señal de contenido masivo; tema duplicado (vino ×2); retención baja en los primeros → semilla más pequeña para los siguientes.

## 5-dic 21:15 — vistas y audiencia
- Odd Atlas: Pheasant 1K, Bir Tawil 1,2K, Baarle 1,2K, Peñón 1,1K, Emu 1 (recién salido). Comentario en inglés.
- NovaPrompt: Grocery music 761 (Studio 1,0K), McDonald's 133, Milk 84, resto 0-25. Comentarios en español (probable ruido/bot).
- Studio: "Regiones geográficas" sin datos suficientes en ambos (umbral + retraso 48 h). Subtítulos: 98% sin subtítulos. País de residencia del canal NovaPrompt sin configurar.
- Programados NovaPrompt: Amazon 6-dic 0:00 (18:00 ET), Casino 6-dic 20:00 (14:00 ET).
- 5-dic 22:18: Odd Atlas publica Point Roberts (atlas6). Renders a ~50-60 min/vídeo (CPU 100%); resto se programa cada hora según salen. Añadido REELBOT_CONCURRENCY en render.py.

## 6-dic ~04:00 — render en la nube + programación nocturna
- Render en GitHub Actions (repo público aarondrteam-bot/1000000, minutos ilimitados): 19 vídeos en ~10 min (antes ~60 min/vídeo en local). Cada uno en rama render/<nombre>.
- Odd Atlas programados 6-dic: Llívia 0:00, Diomede 1:00, Kaliningrad 2:00, Alaska 3:00. Luego «Límite diario de subida alcanzado» (Lesotho queda en borrador privado).
- NovaPrompt programados 6-dic: Amazon 0:00, Coke 1:00, .99 2:00, LEGO 3:00, Candy 4:00, Razor 5:00, Blockbuster 6:00, Red Bull 7:00, Casino 20:00. Luego también límite diario (Dyson queda en borrador).
- Pendientes (ya renderizados en scratchpad/cloud): NovaPrompt dyson, free_shipping, tall · Odd Atlas lesotho, baikonur, russia_zones, vatican, bolivia, gum. Necesitan verificación por teléfono del canal o esperar 24 h.
- Límite observado sin verificar: ~10-15 subidas/24 h por canal.
- 6-dic 9:00-9:30: límite liberado. NovaPrompt: Dyson 10:00, Free shipping 13:00, Tall 16:00. Odd Atlas: Lesotho 12:00, Baikonur 15:00, Russia zones 18:00, Vatican 21:00, Bolivia 22:45. Pendiente: Gum (Odd Atlas) mañana. Cupo acordado 8/día NovaPrompt, 5/día Odd Atlas (sin verificar teléfono).

## 6-dic 12:30 — motor v2 + playbook (research/viral_playbook.md)
- Vistas 6-dic 11:30 (Odd Atlas): 4 vídeos en 1,2K, Kaliningrad 692, Alaska 324, Diomede 94, Llívia 0, Point Roberts 0, Emu 1.
- Diagnóstico: 1,2K = tanda semilla normal de canal nuevo (mediana vidIQ ~1,3K). Cuello de botella: «se quedan» 22-31 % (hace falta ≥60 %). Los que ganan en el nicho duran 41-81 s, con historia y giro; los nuestros 25 s de datos.
- Cambios de motor: subtítulos de 3 palabras en mayúsculas con contorno, golpe de zoom + latigazo en cada corte, destello y sacudida en impactos, rayos (`burst`), `sfx: riser` antes del giro, música propia (tools/make_music.py), mascota con boca que habla.
- Cambios de guion: 40-50 s, plantillas T1-T5, giro explícito, tesis propia, final en bucle sin «follow».
- Experimento A/B: Gum v2 (atlas17, T1) y Toblerone (en21, T3) frente a los vídeos v1. Métrica: «se quedan» y % medio visto a 48 h.
- Recomendación de cadencia: 1-2 Shorts/día por canal separados ≥6 h (pendiente de que el usuario lo confirme; el cupo acordado era 8/5).

- 6-dic 13:25: Instagram @novaprompt.emprende vuelve a funcionar (navegador 69b380d4). Subido reel ES «La leche está al fondo del súper» (output/emprendimiento/20261204-093200). Siguiente: 093449, no antes de las 16:30. Máx. 2/día.
- 6-dic: primer borrador de la serie 3D del pingüino (accounts/batalla, jobs/done batalla__pingu01, output/pruebas_v2/pingu01.mp4). Cuentas de IG/YouTube sin crear.
- 6-dic 22:40: subido a @novaprompt.emprende el reel ES «McDonald's no vive de las hamburguesas» (output/emprendimiento/20261204-093449). 2/2 del día. Siguiente: 093750, el 7-dic.
- 7-dic 10:15: subido a @novaprompt.emprende el reel ES «IKEA te hace montar los muebles por esto» (output/emprendimiento/20261204-093750). 1/2 del día. Siguiente: 094017, no antes de las 13:15.
- 7-dic: YouTube, 13 vídeos v2 subidos. Odd Atlas (5, hoy): Gum v2 13:15, Caprivi 15:30, Whisky War 18:00, Guinea pigs 20:30, Svalbard 22:45. NovaPrompt hoy (4): Toblerone 14:00, Michelin 15:15, Jam 22:45, AriZona 23:15; mañana 8-dic (4): Diamond 13:00, 3 failed products 13:00, Häagen-Dazs 15:00, Nintendo 17:00. La sesión se paró ~9 h a media tarde, por eso 4 pasaron al día 8. Nota técnica: file_upload de Chrome falla con archivos >~5 MB; recomprimir a ~4,5 MB (output/hoy_7dic/s2, crf 27, maxrate 780k). Quedan 3 borradores vacíos «atlas17 gum v2 web» en Odd Atlas (intentos fallidos) por borrar.
- 7-dic 22:50: subido a @novaprompt.emprende el reel ES «Las palomitas medianas son una trampa» (output/emprendimiento/20261204-094017). 2/2 del día. Siguiente: 133848, el 8-dic.
- 8-dic 08:45: subido a @novaprompt.emprende el reel ES «Si bajas el precio, espantas clientes» (output/emprendimiento/20261204-133848; versión _web recomprimida a 4,6 MB). 1/2 del día. Siguiente: versiones ES de Costco, Domino's y música, no antes de las 11:45. (El de las palomitas del 7-dic se publicó hacia las 22:28, no 22:50.)
- 8-dic 13:10: subido a @novaprompt.emprende el reel ES «Costco se niega a subir este precio» (output/emprendimiento/20261204-155126; versión _s2 recomprimida a 3,0 MB). 2/2 del día. Siguiente: Domino's (20261204-155408) y música (20261204-155656), el 9-dic.
- 9-dic 05:35: subido a @novaprompt.emprende el reel ES «Domino's admitió que su pizza era mala» (output/emprendimiento/20261204-155408; versión _s2 de 2,9 MB). 1/2 del día. Siguiente: música (20261204-155656), no antes de las 08:35. Nota: los 9 vídeos de YouTube del 8-dic (output/manana_8dic/s2) quedaron sin programar.
- 9-dic: YouTube, 9 vídeos programados para hoy (los preparados para el 8-dic). Odd Atlas (5): Darién 12:00, Haskell Library 14:30, Tristan da Cunha 17:00, Neutral Moresnet 19:30, Mount Athos 22:00. NovaPrompt (4): KFC Japan 13:00, Guinness 16:00, Listerine 19:00, Pringles 21:30. Nota técnica: escribir la descripción en trozos de ~200 caracteres (un `type` largo da timeout de 30 s) y acabar con espacio para cerrar el desplegable de hashtags.
- 9-dic 08:25: subido a @novaprompt.emprende el reel ES «Los supermercados ponen música lenta a propósito» (output/emprendimiento/20261204-155656, versión _s2). 2/2 del día (el usuario pidió subirlo ya; 2 h 50 tras el anterior). No quedan reels ES pendientes.
- 9-dic (tarde): preparados 17 vídeos para el 10-dic (output/manana_10dic/s2) y programados 11 en YouTube para el 10-dic. NovaPrompt (6): Fanta 09:00, Marlboro 11:00, Febreze 13:00, Post-it 15:00, Monopoly 17:00, Sriracha 19:00. Odd Atlas (5): Pheasant Island 12:00, Bir Tawil 14:30, Baarle 17:00, Whittier 19:30, Kiribati 22:00. PENDIENTES en NovaPrompt por «Límite diario de subida alcanzado» (saltó en la subida n.º 11 del día: 4 de la mañana + 6): en39 Patagonia y en40 Wrigley; subirlos el 10-dic (p. ej. 20:30 y 22:00). El límite cuenta por día de SUBIDA, no de publicación. Odd Atlas aceptó 10 subidas el mismo día. Reels ES listos para Instagram: es09 Toblerone, es10 Michelin, es11 Häagen-Dazs, es12 diamante (captions en jobs/done/emprendimiento__es*.json).
- 13-dic 11:15: NovaPrompt, subidos y programados para el 14-dic los 2 pendientes: Patagonia 20:30 y Wrigley 22:00. (Entre el 10 y el 12-dic no se subió nada.)
- 13-dic 11:25: subido a @novaprompt.emprende el reel ES «Los huecos del Toblerone eran una trampa» (es09, output/manana_10dic/s2). 1/2 del día. Pendientes: es10 Michelin, es11 Häagen-Dazs, es12 diamante.
- 13-dic (mediodía): escritos, renderizados y programados 11 vídeos nuevos para el 14-dic (output/dia_14dic/s2). NovaPrompt (8 con los 2 pendientes): Heinz 09:00, Kleenex 11:00, Chupa Chups 13:00, IKEA 15:00, Avis 17:00, Ben & Jerry's 19:00, Patagonia 20:30, Wrigley 22:00. Odd Atlas (5): Point Roberts 12:00, Märket 14:30, Nepal 17:00, Point Nemo 19:30, Llívia 22:00. Cupo de subida del 13-dic agotado (8 y 5): no subir más hoy.
- 13-dic 14:40: subido a @novaprompt.emprende el reel ES «Las estrellas Michelin nacieron como un anuncio de neumáticos» (es10, output/manana_10dic/s2). 2/2 del día. Pendientes: es11 Häagen-Dazs y es12 diamante (desde el 14-dic).
- 14-dic 07:46: subido a @novaprompt.emprende el reel ES «Häagen-Dazs es una palabra inventada» (es11, output/manana_10dic/s2). 1/2 del día. Pendiente: es12 diamante (no antes de 3 h).
- 14-dic 12:38: subido a @novaprompt.emprende el reel ES «El anuncio que inventó el anillo de diamantes» (es12, output/manana_10dic/s2). 2/2 del día. No quedan reels ES pendientes: hay que escribir y renderizar nuevos.
- 17-dic (tarde): escritos, renderizados y programados 13 vídeos para el 18-dic (output/dia_18dic/s2). NovaPrompt (8): Slinky 09:00, FedEx 11:00, Nike 13:00, Pez 15:00, Tupperware 17:00, Frisbee 19:00, Super Glue 20:30, Adidas/Puma 22:00. Odd Atlas (5): Dahala Khagrabari 12:00, China (una hora) 14:30, Null Island 17:00, Oymyakon 19:30, Vennbahn 22:00. Los 13 comprobados como «Programado» en la lista de Studio (el diálogo a veces dice «Se ha publicado» aunque quede programado). Cupo de subida del 17-dic agotado (8 y 5). Entre el 15 y el 16-dic no se subió nada.
- 17-dic 18:36: subido a @novaprompt.emprende el reel ES «Heinz nunca tuvo 57 variedades» (es13, output/dia_18dic/s2). 1/2 del día. Pendientes: es14 Kleenex, es15 Chupa Chups, es16 Avis, es17 Ben & Jerry's, es18 Wrigley (captions en jobs/done/emprendimiento__es1*.json).

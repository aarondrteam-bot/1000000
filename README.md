# reelbot: Reels automáticos multi-cuenta (100 % gratis)

Genera y publica Reels faceless 9:16 con voz, imágenes de stock, subtítulos animados y CTA hacia el enlace de la bio.
Cada noche aprende de sus propias estadísticas.

| Pieza | Herramienta | Coste |
|---|---|---|
| Guiones y análisis | Gemini API (capa gratuita), o Claude Code cuando se lo pides | 0 € |
| Voz | Edge TTS (voces neurales) | 0 € |
| Imágenes | Pexels API (o fondo animado de respaldo) | 0 € |
| Montaje y subtítulos | ffmpeg + ASS | 0 € |
| Programación | GitHub Actions | 0 € |
| Publicación y estadísticas | API oficial de Instagram (subida directa) | 0 € |

## Estructura
```
accounts/<cuenta>/account.yaml          ← nicho, nombre, estilo, enlace, horario (UN archivo por cuenta)
accounts/<cuenta>/queue/*.json          ← guiones pendientes (los escribe Gemini o Claude Code)
accounts/<cuenta>/reference_analysis.md ← formato de la cuenta de referencia
accounts/<cuenta>/learnings.md          ← conclusiones diarias
accounts/<cuenta>/prompt_overrides.md   ← ajustes automáticos para el guionista
accounts/<cuenta>/stats/                ← estadísticas diarias
accounts/<cuenta>/posted.jsonl          ← registro de lo publicado
reelbot/                                ← código
.github/workflows/                      ← publicación (13, 15, 17 y 19 h) y aprendizaje (23:30)
```

## Uso
```bash
pip install -r requirements.txt
python -m reelbot script --account emprendimiento --count 4        # guiones con Gemini
python -m reelbot make   --account emprendimiento --count 2        # montar vídeos (sin publicar)
python -m reelbot make   --account emprendimiento --publish        # montar y publicar
python -m reelbot learn  --account emprendimiento                  # estadísticas + aprendizaje
```
**Modo manual con Claude Code:** pídele por ejemplo «genera y sube 4 vídeos de emprendimiento». Claude escribe los guiones en la cola y ejecuta `make --publish`.

**En GitHub:** pestaña Actions → *Publicar Reels* → *Run workflow*.

## Nueva cuenta (otro nicho)
1. Copia `accounts/emprendimiento` como `accounts/<nicho>` y borra `queue/`, `stats/`, `posted.jsonl` y `learnings.md`.
2. Edita `account.yaml`: nicho, nombre, oferta/enlace, CTA, líneas de contenido, voz, colores, horario y nombres de secretos.
3. Añade los secretos `IG_TOKEN_<NICHO>` / `IG_USER_ID_<NICHO>` (ver [docs/SETUP_META.md](docs/SETUP_META.md)).
4. Pon `schedule.enabled: true` cuando apruebes los vídeos de prueba.

## Música
Mete mp3 libres de derechos en `assets/music/` (por ejemplo, de la Biblioteca de audio de YouTube). Se mezclan al 10 %.
Sin archivos, el vídeo va solo con voz.

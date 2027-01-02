# dsh-litigation-timeline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de extracción de líneas de tiempo procesales, análisis de brechas por etapa y exportación a Markdown/CSV (versión `0.1.2`).

> Plugin independiente de terceros (mantenido por `perrylink`). No afiliado ni respaldado por el proyecto principal de DSH ni por ningún sistema judicial.

## Qué hace

`dsh-litigation-timeline` no escribe estado por defecto (solo escribe si se indica `outputPath`) y registra tres herramientas:

- `timeline_extract`: analiza `text` o `textPath` y devuelve `{ date, text, raw, line, index }` ordenados cronológicamente; interpreta `2026-01-02`, `2026年1月2日`, `Jan 2, 2026` y `2 January 2026`, omite fechas inválidas como `2026-02-30` y divide múltiples fechas en una misma línea.
- `timeline_gaps`: calcula brechas consecutivas, brecha máxima, etapas cubiertas/faltantes y cobertura sobre `timeline`/`timelinePath` (etapas por defecto: `filing`/`service`/`answer`/`discovery`/`trial`/`judgment` con alias en chino).
- `timeline_export`: exporta en `md` o `csv`; escribe en disco solo con `outputPath` (creando directorios padre) y protege celdas CSV que inicien como fórmula anteponiendo `'`.

## Instalación y requisitos

```bash
dsh plugin --profile <name> add dsh-litigation-timeline
```

O desde el monorepo mediante ruta local:

```bash
dsh plugin --profile <name> add ./packages/dsh-litigation-timeline
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Extrae eventos fechados con `timeline_extract` desde texto o archivo.
2. Evalúa huecos y cobertura de etapas con `timeline_gaps`.
3. Exporta a Markdown o CSV seguro con `timeline_export`.

## Límites y aviso legal

- Asistente de redacción orientado a líneas y fechas explícitas; no constituye asesoramiento legal ni expediente judicial.
- No interpreta fechas relativas, rangos ni plazos procesales; la detección de etapas usa palabras clave y las brechas se miden en días naturales.

## Documentación y licencia

- [Referencia detallada](docs/DETAIL.md) · [Resumen de mercado (EN)](docs/MARKET-en.md) · [Resumen de mercado (ZH)](docs/MARKET-zh.md) · [Guion de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: Apache-2.0 ([LICENSE](LICENSE))

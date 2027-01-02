# dsh-lab-notebook

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de cuaderno de laboratorio en JSONL local con registro, búsqueda y exportación a Markdown (versión `0.1.3`).

> Plugin independiente de terceros (mantenido por `perrylink`). No afiliado ni respaldado por el proyecto principal de DSH ni por ninguna plataforma ELN oficial.

## Qué hace

`dsh-lab-notebook` añade entradas de experimentos a `.dsh-lab/notebook.jsonl` y registra tres herramientas:

- `lab_add`: agrega una entrada `{ id, ts, title, body, tags, attachments }`, normaliza etiquetas y adjuntos, añade sufijo a IDs duplicados y asigna la hora actual si falta `ts`.
- `lab_query`: filtra por etiqueta exacta, texto libre y rango inclusivo de fechas ISO, devolviendo las coincidencias más recientes en orden cronológico.
- `lab_export`: escribe el cuaderno completo en Markdown cronológico (por defecto `.dsh-lab/notebook.md`) y devuelve el contenido.

## Instalación y requisitos

```bash
dsh plugin --profile <name> add dsh-lab-notebook
```

O desde el monorepo mediante ruta local:

```bash
dsh plugin --profile <name> add ./packages/dsh-lab-notebook
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Registra un experimento con `lab_add` (título, cuerpo, etiquetas y referencias de adjuntos).
2. Consulta el historial con `lab_query` por etiqueta, palabras clave o rango de fechas.
3. Genera un resumen cronológico en Markdown con `lab_export`.

## Límites y consideraciones

- Archivo JSONL local sin bloqueo (`.dsh-lab/notebook.jsonl`); escrituras concurrentes pueden intercalarse.
- Sin firma digital, cifrado, control de acceso ni copia de adjuntos (solo referencias de ruta).
- Las búsquedas escanean el archivo completo.

## Documentación y licencia

- [Referencia detallada](docs/DETAIL.md) · [Resumen de mercado (EN)](docs/MARKET-en.md) · [Resumen de mercado (ZH)](docs/MARKET-zh.md) · [Guion de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: Apache-2.0 ([LICENSE](LICENSE))

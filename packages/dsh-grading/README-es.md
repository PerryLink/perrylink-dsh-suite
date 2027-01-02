# dsh-grading

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Calculadora y validador de rúbricas sin estado para DSH: calcula porcentajes ponderados a partir de puntuaciones proporcionadas por humanos y genera hojas de calificación pendientes.

> **Aviso de no afiliación**: `dsh-grading` es un plugin comunitario mantenido de forma independiente por PerryLink y no cuenta con afiliación ni respaldo oficial del proyecto DSH.

## Capacidades principales

- **Calificación de entregas (`grade_submission`)**: evalúa una entrega contra una rúbrica; acepta `scores` como mapa `id → score` o arreglo de `{ id, score, comment }`; si se omite `scores`, genera una hoja de calificación pendiente.
- **Validación y listado (`grade_rubric`)**: admite `action: "validate"` para verificar la rúbrica y `action: "list"` para mostrar IDs, pesos y puntuaciones máximas.
- **Porcentaje ponderado y acotación**: aplica `Σ(score × weight) / Σ(maxScore × weight) × 100`, acota cada puntuación a `[0, maxScore]` y en calificación parcial marca `complete: false`, enumera `pending` y calcula el porcentaje solo sobre los criterios puntuados.
- **Ejecución sin estado**: acepta entradas en línea o archivos (`rubricPath`/`submissionPath`/`scoresPath`) sin escribir en disco.

## Instalación

```bash
dsh plugin --profile <name> add dsh-grading
```

Desde la ruta local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-grading
```

## Herramientas y entradas

- **`grade_submission`**: calcula la nota ponderada a partir de puntuaciones humanas o emite una hoja pendiente cuando falta `scores`.
- **`grade_rubric`**: valida una rúbrica o lista sus criterios, pesos y máximos.

## Requisitos y permisos

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Versión del paquete**: `0.1.3`
- **Permisos**: `tools:register`

## Límites y licencia

Es únicamente una calculadora de rúbricas, no un evaluador automático: cada puntuación la aporta una persona y no juzga textos ni detecta plagio. Licencia Apache-2.0.

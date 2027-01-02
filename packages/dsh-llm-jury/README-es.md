# dsh-llm-jury

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin local DSH para recopilación de votos multimodelo, conteo ponderado por confianza y reporte de disenso (versión `0.1.1`).

> Plugin independiente de terceros (mantenido por `perrylink`). No afiliado ni respaldado por el proyecto principal de DSH ni por proveedores de modelos.

## Qué hace

`dsh-llm-jury` guarda votos en `.dsh-vote/votes.json` mediante reemplazo atómico (configurable con `path`) y registra dos herramientas:

- `vote_collect`: agrega `{ model, answer, confidence, weight? }` a una pregunta; rechaza preguntas o respuestas vacías, usa `confidence` (`0..1`) por defecto `0.5` y `weight` no negativo por defecto `1`.
- `vote_tally` (solo lectura): agrupa respuestas equivalentes ignorando mayúsculas y espacios, informa el ganador, proporción de peso efectivo (`weight × confidence`), `agreement`, `disagreement = 1 - agreement`, disenso y etiqueta de consenso (`unanimous` 1 grupo, `strong` ≥75%, `lean` ≥50%, `split` <50%, `none` sin votos).

## Instalación y requisitos

```bash
dsh plugin --profile <name> add dsh-llm-jury
```

O desde el monorepo mediante ruta local:

```bash
dsh plugin --profile <name> add ./packages/dsh-llm-jury
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Registra cada respuesta de modelo con `vote_collect` (respuesta, confianza y peso).
2. Ejecuta `vote_tally` para revisar ganador ponderado, consenso y disenso.

## Límites

- Solo realiza aritmética sobre datos autodeclarados; no es señal de verdad ni oráculo.
- No verifica respuestas, no detecta voto doble ni autentica modelos.

## Documentación y licencia

- [Referencia detallada](docs/DETAIL.md) · [Resumen de mercado (EN)](docs/MARKET-en.md) · [Resumen de mercado (ZH)](docs/MARKET-zh.md) · [Guion de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: Apache-2.0 ([LICENSE](LICENSE))

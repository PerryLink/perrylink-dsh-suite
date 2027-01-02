# dsh-run-trace

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Resumen de trazas de ejecución de agentes y clasificación de fallos en modo solo lectura para DSH. Complemento comunitario de terceros de PerryLink; no está afiliado al proyecto oficial de DSH.

- **Versión**: `0.1.3`
- **Compatibilidad**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`
- **Licencia**: Apache-2.0

## Por qué usar este complemento

Depurar trazas largas línea por línea dificulta detectar herramientas lentas, picos de tokens y tipos de fallo repetidos. `dsh-run-trace` analiza archivos de traza o eventos en línea en modo solo lectura para resumir totales, listar las cinco herramientas más lentas y agrupar los fallos por categoría.

## Capacidades y herramientas

| Herramienta | Propósito | Entradas y salidas clave |
| --- | --- | --- |
| `trace_summarize` | Resume duración, tokens, llamadas a herramientas y estados | Acepta `tracePath` o `events` en línea y `limit` opcional (últimos N eventos); devuelve `total`, `durationMs`, `tokensIn`, `tokensOut`, `toolCalls`, `failures`, `byStatus` y los 5 `slowestTools` |
| `trace_failures` | Lista eventos fallidos con categoría y conteos | Acepta `tracePath` o `events` en línea y `limit` opcional (por defecto `20`); asigna `category` (`timeout`, `permission`, `tool`, `model`, `context` o `unknown`) y devuelve `byCategory` |

Acepta arrays JSON, `{ events }`, un evento individual o JSONL; las entradas malformadas se cuentan en `malformed` y se omiten.

## Instalación y configuración

```bash
dsh plugin --profile <name> add dsh-run-trace
```

O instale desde el directorio local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-trace
```

## Inicio rápido y configuración

1. **Resumir una traza**: coloque la traza en `.dsh-run-trace/trace.jsonl` (o pase `tracePath`/`events`) y ejecute `trace_summarize`.
2. **Clasificar fallos**: ejecute `trace_failures` para ver el desglose por `timeout`, `permission`, `tool`, `model`, `context` o `unknown`.

Ruta de lectura por defecto `.dsh-run-trace/trace.jsonl` (sobrescribible); no escribe nada en disco.

## Límites, seguridad y documentación

- **Clasificación orientativa por palabras clave**: sirve como triaje inicial, no como análisis completo de causa raíz.
- **Alcance de solo lectura**: no recopila trazas, no correlaciona spans padre/hijo ni consulta facturación de proveedores.
- **Documentación adicional**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) y [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

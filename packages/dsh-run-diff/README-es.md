# dsh-run-diff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Comparación agregada de solo lectura entre dos ejecuciones de DSH: pasos, tokens, duración, uso de herramientas y fallos. Complemento comunitario de terceros de PerryLink; no está afiliado al proyecto oficial de DSH.

- **Versión**: `0.1.2`
- **Compatibilidad**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`
- **Licencia**: Apache-2.0

## Por qué usar este complemento

Tras ajustar prompts, cambiar de modelo o modificar herramientas, revisar manualmente dos trazas crudas dificulta cuantificar cómo cambiaron los pasos, el consumo de tokens, la duración y los fallos. `dsh-run-diff` compara dos ejecuciones en modo solo lectura (arrays en línea, `{ events }`, JSON o JSONL) y entrega deltas agregados junto con `topChanges` ordenados por magnitud absoluta.

## Capacidades y herramientas

| Herramienta | Propósito | Entradas y salidas clave |
| --- | --- | --- |
| `diff_runs` | Compara métricas agregadas, herramientas y fallos entre dos ejecuciones | Acepta `a`/`aPath` y `b`/`bPath` (por defecto `.dsh-run-diff/a.json` y `.dsh-run-diff/b.json`); devuelve deltas de `steps`, `tokensIn`, `tokensOut`, `durationMs`, `tools.{added,removed,changed,unchanged}`, `failures.{added,removed,changed}` y `topChanges` ordenados por delta absoluto |

Tolerancia a fallos: las líneas JSONL no analizables se cuentan en `malformed` sin abortar la comparación; los valores negativos o no numéricos se cuentan como `0`.

## Instalación y configuración

```bash
dsh plugin --profile <name> add dsh-run-diff
```

O instale desde el directorio local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-diff
```

## Inicio rápido y configuración

1. **Archivos por defecto**: coloque las trazas base y candidata en `.dsh-run-diff/a.json` y `.dsh-run-diff/b.json` y llame a `diff_runs`.
2. **Entradas personalizadas**: pase `a`/`aPath` y `b`/`bPath` como JSON, JSONL, array o `{ events }` para inspeccionar deltas y `topChanges`.

Solo lectura, sin configuración global y sin escrituras en disco.

## Límites, seguridad y documentación

- **Solo estadísticas agregadas**: no ejecuta ni reanuda trazas, no empareja eventos por ID, no alinea marcas de tiempo, no compara texto de prompts/salidas, no atribuye tokens por herramienta ni emite veredictos de regresión.
- **Cero escrituras**: únicamente lee las entradas suministradas y no modifica archivos ni guarda estado.
- **Documentación adicional**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) y [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

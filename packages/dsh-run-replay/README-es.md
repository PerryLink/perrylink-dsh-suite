# dsh-run-replay

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Convierte trazas de agentes en planes de regresión reproducibles y compara ejecuciones reales mediante hashes SHA-256. Complemento comunitario de terceros de PerryLink; no está afiliado al proyecto oficial de DSH.

- **Versión**: `0.1.3`
- **Compatibilidad**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`, `fs:read`, `fs:write`
- **Licencia**: Apache-2.0

## Por qué usar este complemento

Para verificar regresiones en cadenas de herramientas de agentes conviene extraer una lista estable de pasos con resúmenes de argumentos y hashes esperados, y luego comparar una ejecución nueva contra ese plan. `dsh-run-replay` detecta pasos faltantes, llamadas desordenadas, discrepancias de resultado y llamadas inesperadas.

## Capacidades y herramientas

| Herramienta | Propósito | Entradas y salidas clave |
| --- | --- | --- |
| `replay_plan` | Extrae un plan de pasos de herramientas desde una traza | Acepta `tracePath` o `events` en línea; genera `tool`, `eventIndex`, `ts`, `args` (`keys`/`chars`/`preview`/`hash`) y `expected` (`status`/`resultHash`/`errorHash`); escribe `.dsh-run-replay/plan.json` salvo `dryRun: true` |
| `replay_diff` | Compara un plan con llamadas/eventos reales | Acepta `planPath`/`plan` y `actualPath`/`actual`; devuelve `ok`, conteos y listas `missing`, `order`, `mismatch`, `unexpected` (informa `missing-result` si falta el resultado real) |

Admite arrays JSON, `{ events }`, un objeto de evento o JSONL; cuenta y omite entradas malformadas; calcula SHA-256 sobre JSON determinista con claves ordenadas.

## Instalación y configuración

```bash
dsh plugin --profile <name> add dsh-run-replay
```

O instale desde el directorio local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-replay
```

## Inicio rápido y configuración

1. **Crear plan**: coloque la traza base en `.dsh-run-replay/trace.jsonl` (o pase `tracePath`/`events`) y ejecute `replay_plan`.
2. **Comparar ejecución real**: tras ejecutar las herramientas, guarde los resultados en `.dsh-run-replay/actual.json` (o pase `actualPath`/`actual`) y ejecute `replay_diff`.

Archivos por defecto: `.dsh-run-replay/trace.jsonl`, `.dsh-run-replay/plan.json` y `.dsh-run-replay/actual.json`.

## Límites, seguridad y documentación

- **No vuelve a ejecutar herramientas**: solo genera y verifica planes; la ejecución corre por cuenta de quien invoca. No captura variables de entorno ni prueba idempotencia de red/BD.
- **Límites del hash estructural**: solo almacena resúmenes de argumentos (no argumentos completos) y distingue tipos JSON (`1` vs `"1"`).
- **Documentación adicional**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) y [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

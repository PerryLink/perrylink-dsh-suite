# dsh-scheduler-plus

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Registro de tareas por intervalo con dependencias, reintentos y despacho en dos fases sobre la herramienta oficial `schedule` de DSH. Complemento comunitario de terceros de PerryLink; no está afiliado al proyecto oficial de DSH.

- **Versión**: `0.1.2`
- **Compatibilidad**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`, `fs:read`, `fs:write`
- **Licencia**: Apache-2.0

## Por qué usar este complemento

La herramienta oficial `schedule` cubre recordatorios y prompts programados, mientras que los pipelines encadenados de datos o informes requieren dependencias, presupuestos de reintentos y registro explícito de despacho. `dsh-scheduler-plus` gestiona su propio registro JSON local sin tocar las tareas oficiales.

## Capacidades y herramientas

| Herramienta | Propósito | Entradas y salidas clave |
| --- | --- | --- |
| `job_add` | Añade una tarea por intervalo al registro | Acepta `{ intervalMinutes, command, dependsOn, retries }`; deriva el `id` del comando por defecto y rechaza duplicados |
| `job_list` | Muestra estado, próxima ejecución y bloqueadores | Informa estado (`pending`/`ok`/`running`/`failed`/`done`), `nextRun`, indicador de vencimiento, bloqueadores y fallos |
| `job_run` | Despacho en dos fases y registro de resultado | La primera llamada devuelve comandos vencidos y los marca `running`; la segunda con `id` y `result: "ok" | "failed"` registra el resultado y programa la siguiente ejecución; pasar `id` despacha incluso antes de `nextRun` |

Una dependencia se satisface tras completar al menos una ejecución (`ok` o `done`). Cada fallo consume un reintento; agotado el cupo pasa a `failed` hasta editar el registro.

## Instalación y configuración

```bash
dsh plugin --profile <name> add dsh-scheduler-plus
```

O instale desde el directorio local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-scheduler-plus
```

## Inicio rápido y configuración

1. **Registrar tareas**: use `job_add` con `dependsOn` y `retries` para poblar `.dsh-jobs/jobs.json`.
2. **Despachar y reportar**: llame a `job_run`, ejecute los comandos con sus herramientas normales y luego llame a `job_run { id, result: "ok" | "failed" }`.

Registro por defecto: `.dsh-jobs/jobs.json` (`{ "version": 1, "jobs": [...] }`).

## Límites, seguridad y documentación

- **Aislado de `schedule` oficial**: nunca enumera, modifica, pausa ni cancela tareas oficiales.
- **Sin procesos ni temporizador en segundo plano**: no invoca shell; el vencimiento se calcula al llamar la herramienta; una tarea atascada en `running` tras un fallo debe resolverse con `job_run { id, result: "failed" }`; archivo JSON local sin bloqueos, coordinación multihost ni analizador cron.
- **Documentación adicional**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) y [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

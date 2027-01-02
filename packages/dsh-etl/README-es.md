# dsh-etl

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin declarativo de planificación ETL, registro de ejecuciones y linaje para DeepSeek Harness.** Valida y ordena topológicamente grafos ETL, registra ejecuciones en un archivo JSONL local e inspecciona nodos y aristas de linaje sin mover datos reales. Plugin comunitario independiente; **no afiliado a DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-etl
# O instalar desde una carpeta local
dsh plugin --profile <name> add ./packages/dsh-etl
```

Úsalo en conversación, por ejemplo:

> Usa `etl_plan` para ordenar `.dsh-etl/pipelines.json`, `etl_lineage` para revisar aristas de datos o `etl_run` para registrar una ejecución.

Desinstalar:

```bash
dsh plugin --profile <name> remove dsh-etl
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida clave |
| --- | --- | --- |
| `etl_plan` | Normaliza, ordena topológicamente y detecta ciclos | Entrada inline o `.dsh-etl/pipelines.json` (`pipelineId` opcional); devuelve orden y errores de dependencia |
| `etl_run` | Ejecuta con manejador no-op y registra en el libro | Entrada de pipeline y opcional `dryRun`; anexa en `.dsh-etl/runs.jsonl` salvo `dryRun: true` |
| `etl_lineage` | Devuelve nodos y aristas de dependencia y linaje | Nodos del pipeline, dependencias explícitas y aristas salida-a-entrada |

## Archivos de estado y límites

- **Archivos por defecto**: `.dsh-etl/pipelines.json` y `.dsh-etl/runs.jsonl`.
- **Planificador, no motor de ejecución**: **No** lee, transforma ni escribe conjuntos de datos, no conecta a almacenes de datos, no programa tareas ni reintenta o paraleliza pasos.
- **Alcance**: `etl_run` usa un manejador no-op y marca los pasos planificados como exitosos; las rutas son cadenas opacas.

## Compatibilidad y seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y permisos**: Solo host, sin red; declara `tools:register`, `fs:read` y `fs:write`.
- **Más documentación**: Ver [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

# dsh-predictive-maintenance

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Complemento de puntuación heurística de riesgo y planificación de mantenimiento predictivo a partir de instantáneas de activos. Complemento comunitario de terceros de PerryLink; no está afiliado al proyecto oficial de DSH.

- **Versión**: `0.1.3`
- **Compatibilidad**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`
- **Licencia**: Apache-2.0

## Por qué usar este complemento

Los equipos de mantenimiento suelen revisar métricas dispersas—horas de operación, ciclos, temperatura, vibración y días desde el último servicio—sin una forma rápida de priorizar órdenes de trabajo. `dsh-predictive-maintenance` convierte instantáneas individuales o de flota en puntuaciones heurísticas transparentes de 0 a 100, niveles de severidad y planes por horizonte totalmente sin conexión.

## Capacidades y herramientas

| Herramienta | Propósito | Entradas y salidas clave |
| --- | --- | --- |
| `maintenance_score` | Puntúa la instantánea de riesgo de un único activo | Acepta `asset` o `assetPath` y `thresholds` opcionales; devuelve `id`, `score` (0–100), `level` (`low`/`moderate`/`high`/`critical`), `reasons`, `missing` y `summary` |
| `maintenance_plan` | Genera un plan de mantenimiento dentro del horizonte para varios activos | Acepta `assets` o `assetsPath` y `horizonDays` opcional (por defecto `30`); devuelve `items` vencidos, `warnings` y conteos en `summary` incluidos `deferred` e `incomplete` |

Métricas opcionales y pesos por defecto (los campos faltantes no suman riesgo e incrementan `incomplete`): `runtimeHours` (peso 25, aviso 6000 / crítico 9000), `cycles` (peso 20, 400000 / 600000), `temperatureC` (peso 15, 70 / 90), `vibrationMm` (peso 25, 3.5 / 6) y `lastServiceDays` (peso 15, 120 / 180). Niveles: `low` (<20), `moderate` (<45), `high` (<70), `critical` (≥70). Bandas de vencimiento: inmediato (0d, ≥70), urgente (7d, ≥45), planificado (30d, ≥20), vigilancia (90d, >0), solo monitoreo (0).

## Instalación y configuración

```bash
dsh plugin --profile <name> add dsh-predictive-maintenance
```

O instale desde el directorio local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-predictive-maintenance
```

## Inicio rápido y configuración

1. **Evaluar un activo**: invoque `maintenance_score` con `asset` (o `assetPath`) y opcionalmente ajuste los umbrales con `thresholds`.
2. **Generar un plan de flota**: invoque `maintenance_plan` con `assets` (o `assetsPath`) y `horizonDays` (por defecto `30`) para revisar `items`, `warnings` y `deferred`.

No requiere archivo de configuración global ni escribe estado en disco.

## Límites, seguridad y documentación

- **Solo puntuación heurística por umbrales**: no es un modelo de ML entrenado; no realiza análisis de series temporales, estimación de vida útil restante (RUL) ni sustituye los límites de seguridad del fabricante (OEM).
- **Sin conexión y sin estado**: no se conecta a sensores, historiadores, PLC, SCADA, MES ni redes externas, y no persiste estado local.
- **Documentación adicional**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) y [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

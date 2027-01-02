# dsh-run-alert

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Evaluación de alertas puntuales de solo lectura y validación de reglas sobre métricas de ejecución en DSH. Complemento comunitario de terceros de PerryLink; no está afiliado al proyecto oficial de DSH.

- **Versión**: `0.1.3`
- **Compatibilidad**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`
- **Licencia**: Apache-2.0

## Por qué usar este complemento

Tras una ejecución por lotes o un chequeo de CI, resulta útil verificar de inmediato si la tasa de fallos, el coste, la duración o los tokens superan los umbrales sin desplegar una plataforma de monitoreo. `dsh-run-alert` lee `.dsh-alert/rules.json` en solo lectura, evalúa promedios de ventana en un único instante y separa reglas disparadas, no disparadas (con motivo) e inválidas.

## Capacidades y herramientas

| Herramienta | Propósito | Entradas y salidas clave |
| --- | --- | --- |
| `alert_check` | Evalúa reglas contra una instantánea de métricas | Acepta `metrics` (escalares, arrays, `{ values }` o `{ samples }`) y ruta opcional de reglas; devuelve `triggered`, `untriggered` con motivos, reglas `invalid` omitidas (no fatal) y `summary` |
| `alert_rules` | Lista o valida el archivo de reglas | Acepta `action: "list"` o `"validate"`; devuelve las reglas o el resultado de validación |

Campos de regla soportados: `metric` (`failureRate` 0–1, `cost`, `durationMs`, `tokens`), `op` (`>`, `<`, `>=`), `threshold` finito y `window` entero positivo (por defecto `1`, promedia las últimas `window` muestras numéricas; un escalar siempre tiene `samples: 1`). Las reglas inválidas se omiten con motivo sin abortar la evaluación.

## Instalación y configuración

```bash
dsh plugin --profile <name> add dsh-run-alert
```

O instale desde el directorio local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-alert
```

## Inicio rápido y configuración

1. **Validar reglas**: cree `.dsh-alert/rules.json` y ejecute `alert_rules` (`action: "validate"` o `"list"`).
2. **Evaluar métricas**: llame a `alert_check` con su instantánea `metrics` y revise `triggered`, `untriggered`, `invalid` y `summary`.

Lee `.dsh-alert/rules.json` en modo solo lectura (lanza error con la ruta resuelta si falta o es inválido) y no escribe nada en disco.

## Límites, seguridad y documentación

- **Solo evaluación puntual**: sin historial, enfriamiento (cooldown), deduplicación, histéresis ni reglas de máximo o percentil.
- **Sin notificaciones externas**: no envía alertas a Slack, correo ni webhooks; devuelve resultados estructurados.
- **Documentación adicional**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) y [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

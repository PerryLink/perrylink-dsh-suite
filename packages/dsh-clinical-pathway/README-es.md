# dsh-clinical-pathway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de verificación de rutas clínicas para DeepSeek Harness.** Compara una ruta clínica estándar con el registro real para informar completitud, orden de pasos y variación en días con marcadores de posición para causas no registradas. Plugin comunitario independiente; **no afiliado a DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-clinical-pathway
# O instalar desde una carpeta local
dsh plugin --profile <name> add ./packages/dsh-clinical-pathway
```

Úsalo en conversación, por ejemplo:

> Usa `pathway_check` para comparar `./data/pathway.json` con `./data/actual.json` y `pathway_variance` para calcular la desviación en días.

Desinstalar:

```bash
dsh plugin --profile <name> remove dsh-clinical-pathway
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida clave |
| --- | --- | --- |
| `pathway_check` | Verifica completitud, pasos faltantes y orden | Entradas `pathway`/`pathwayPath` y `actual`/`actualPath`; devuelve completados, faltantes, opcionales faltantes, inesperados, `orderIssues`, retrasos, tasa de completitud y `ok` |
| `pathway_variance` | Calcula variación en días y marcadores de causa | Entradas `pathway`/`pathwayPath`, `actual`/`actualPath` y `toleranceDays` opcional (`0`); devuelve `on-time`/`delayed`/`early`, `reasonPlaceholder`, `unexplained`, `totalDeviationDays` y `totalDelayDays` |

## Reglas y límites

- **Criterio de estado**: `pathway_check` devuelve `ok: false` ante pasos obligatorios faltantes, contradicciones de orden o `stepId` desconocido; el retraso por sí solo no invalida `ok`.
- **Variación y causas**: `pathway_variance` cuenta días esperados desde el día 0; sin motivo asigna `reasonPlaceholder: "<variance reason not recorded>"` e incrementa `unexplained`, separando `totalDeviationDays` con signo de `totalDelayDays` positivo.
- **Alcance**: Revisión administrativa de registros únicamente; **no** es juicio clínico ni consejo médico. No admite rutas ramificadas ni calendarios de turnos.

## Compatibilidad y seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y permisos**: Solo host, sin estado, solo lectura y sin red; declara únicamente `tools:register`.
- **Más documentación**: Ver [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

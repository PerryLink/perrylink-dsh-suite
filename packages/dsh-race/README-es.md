# dsh-race

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Planificación de carreras multimodelo de solo lectura y puntuación con rúbricas ponderadas para DSH. Complemento comunitario de terceros de PerryLink; no está afiliado al proyecto oficial de DSH.

- **Versión**: `0.1.3`
- **Compatibilidad**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`
- **Licencia**: Apache-2.0

## Por qué usar este complemento

Antes de evaluar modelos en paralelo, conviene dimensionar la matriz modelo × prompt y su presupuesto abstracto de coste, y después calcular el ganador y la brecha de forma reproducible. `dsh-race` aísla la planificación y la puntuación ponderada en herramientas locales de solo lectura sin acoplarlas a llamadas en vivo a modelos.

## Capacidades y herramientas

| Herramienta | Propósito | Entradas y salidas clave |
| --- | --- | --- |
| `race_plan` | Expande una carrera en ejecuciones modelo × prompt con resumen de costes | Acepta `race` en línea o `path` (por defecto `.dsh-race/races.json`); si se omite `prompts`, usa el texto `task`; devuelve coste por ejecución, coste total estimado, modelo más barato y modelo de mayor calidad |
| `race_score` | Puntúa y clasifica modelos con una rúbrica ponderada | Acepta `{ model, scores }` y `{ criteria }` o `{ weights, max }`; acota a `0..max`, trata valores ausentes o no numéricos como `0`, desempata por menor `cost` y luego nombre del modelo; devuelve `winner`, `gap`, `ties` y modelos faltantes |

## Instalación y configuración

```bash
dsh plugin --profile <name> add dsh-race
```

O instale desde el directorio local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-race
```

## Inicio rápido y configuración

1. **Planificar ejecuciones**: prepare `.dsh-race/races.json` (o pase `path` / `race` en línea) y llame a `race_plan` para ver la matriz y el coste total estimado.
2. **Calcular puntuaciones**: envíe las evaluaciones a `race_score` junto con `{ criteria }` (o `{ weights, max }`) para obtener ganador, brecha, empates y modelos ausentes.

Lee `.dsh-race/races.json` por defecto (sobrescribible) y no escribe nada en disco.

## Límites, seguridad y documentación

- **Solo planificación y puntuación**: no es un enrutador de modelos; no llama a APIs de modelos, no ejecuta prompts, no mide latencia ni verifica respuestas.
- **Unidad de coste abstracta**: `cost` es una unidad abstracta proporcionada por quien invoca, no facturación real de proveedores.
- **Documentación adicional**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) y [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

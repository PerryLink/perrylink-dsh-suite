# dsh-cost-router

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de enrutamiento de modelos por costo y registro de gasto para DeepSeek Harness.** Selecciona el modelo recomendado según una política de precio/calidad y presupuesto restante, y registra el gasto estimado en un archivo JSONL. Nunca invoca modelos, ni lee credenciales ni modifica perfiles. Plugin comunitario independiente; **no afiliado a DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-cost-router
# O instalar desde una carpeta local
dsh plugin --profile <name> add ./packages/dsh-cost-router
```

Úsalo en conversación, por ejemplo:

> Usa `route_model` con `complexity: "high"` y el presupuesto restante para elegir modelo, y luego `cost_record` para registrar el gasto estimado.

Desinstalar:

```bash
dsh plugin --profile <name> remove dsh-cost-router
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida clave |
| --- | --- | --- |
| `route_model` | Elige modelo según calidad y presupuesto restante | Entradas `tokensIn`, `tokensOut`, `complexity` (`low`/`medium`/`high` → 2/3/4 o 1–5), `budgetLeft`, opcional `policyPath`; devuelve `model`, `estimatedCost`, `reason` y `alternatives` |
| `cost_record` | Calcula gasto estimado y añade una línea JSONL | Entradas `model`, `tokensIn`, `tokensOut`, opcionales `recordsPath`/`policyPath`; tarifa por 1,000 tokens (modelos desconocidos se registran en `0` como no tarifados) |

## Política, estado y límites

- **Prioridad de enrutamiento**: Modelo más económico que cumple calidad y presupuesto; si no, el de mayor calidad asequible; si ninguno cabe, el más barato con motivo de exceso; sin modelos devuelve `default` con costo `0`.
- **Archivos de estado**: `.dsh-cost/policy.json` (si falta se trata como política vacía) y `.dsh-cost/records.jsonl` (solo anexar), sobrescribibles por llamada. Sin conversión de divisas.
- **Alcance**: Precios y calidades son heurísticas locales, no cotizaciones en vivo. No aplica límites en el proveedor, no intercepta llamadas ni descuenta gasto previo de `budgetLeft` automáticamente.

## Compatibilidad y seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y permisos**: Solo host, sin red; declara `tools:register`, `fs:read` y `fs:write`.
- **Más documentación**: Ver [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

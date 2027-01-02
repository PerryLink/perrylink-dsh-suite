# dsh-approval-rules

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Motor declarativo de reglas de aprobación para DeepSeek Harness.** Evalúa llamadas a herramientas frente a `.dsh-approval/rules.json` con prioridad **deny > ask > allow** (por defecto `ask`). Plugin comunitario independiente — **sin afiliación con DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-approval-rules
# o instalar desde una copia local
dsh plugin --profile <name> add ./packages/dsh-approval-rules
```

Evalúa una política de aprobación en la conversación:

> Usa `approval_evaluate` para evaluar `wire_transfer` con riesgo `high` e importe `25000`, y muestra las reglas coincidentes.

Desinstalar el plugin:

```bash
dsh plugin --profile <name> remove dsh-approval-rules
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida principal |
| --- | --- | --- |
| `approval_evaluate` | Evaluar decisión de aprobación | Acepta `{ tool, risk, amount }`; devuelve decisión (`deny > ask > allow`) y reglas coincidentes |
| `approval_rules` | Inspeccionar reglas activas | Lee y devuelve todas las reglas de `.dsh-approval/rules.json` |

## Semántica de reglas y límites

- **Prioridad y valor por defecto**: aplica estrictamente `deny > ask > allow` ante múltiples coincidencias; devuelve `ask` si ninguna coincide o falta `.dsh-approval/rules.json`.
- **Filtros (AND lógico)**: admite `tool` (glob anclado `*` / `?`), `risk` (riesgo mínimo) y `amountOver` (límite inferior exclusivo).
- **Aviso de alcance**: motor de decisión **consultivo** únicamente — solo lee `.dsh-approval/rules.json` y no bloquea ni impone la ejecución en el host.

## Compatibilidad y límites de seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y capacidades**: puro Host-only, archivo de reglas de solo lectura, sin red, declara únicamente `tools:register`.
- **Más documentación**: consulta [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

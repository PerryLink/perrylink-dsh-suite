# dsh-mcp-tool-policy

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH consultivo de solo lectura para evaluar y validar políticas de herramientas MCP en `.dsh-mcp/policy.json` (versión `0.1.3`).

> Plugin independiente de terceros (mantenido por `perrylink`). No afiliado ni respaldado por el proyecto principal de DSH ni por proveedores de proxies MCP.

## Qué hace

`dsh-mcp-tool-policy` solo lee `.dsh-mcp/policy.json` (no escribe estado) y registra dos herramientas:

- `mcp_policy_check`: evalúa `{ server, tool }` y devuelve la acción ganadora (`allow`/`ask`/`deny`), IDs de reglas coincidentes, motivo, valor por defecto y si se usó el valor por defecto. Soporta `server` exacto o `*`, `tool` exacto u omitido/`*`, coincidencia insensible a mayúsculas y precedencia **deny > ask > allow** (luego orden de declaración); archivo ausente usa política vacía con `ask`, JSON malformado devuelve error y acciones inválidas fallan cerrado al normalizar.
- `mcp_policy_rules`: `mode: "list"` (por defecto) devuelve reglas normalizadas y conteos; `mode: "validate"` devuelve `valid`, `errors` y `warnings`.

## Instalación y requisitos

```bash
dsh plugin --profile <name> add dsh-mcp-tool-policy
```

O desde el monorepo mediante ruta local:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-tool-policy
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`

## Uso rápido

1. Define reglas en `.dsh-mcp/policy.json`.
2. Valida o lista reglas con `mcp_policy_rules` (`validate` / `list`).
3. Evalúa `{ server, tool }` con `mcp_policy_check`.

## Límites

- Herramienta consultiva de decisión de políticas; no es un proxy MCP ni una capa de cumplimiento.
- Sin firmas, detección de manipulación, interfaz gráfica ni recarga en caliente.

## Documentación y licencia

- [Referencia detallada](docs/DETAIL.md) · [Resumen de mercado (EN)](docs/MARKET-en.md) · [Resumen de mercado (ZH)](docs/MARKET-zh.md) · [Guion de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: Apache-2.0 ([LICENSE](LICENSE))

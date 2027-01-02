# dsh-mcp-gateway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH consultivo para registro local de servidores MCP, verificación previa allow/deny/ask y auditoría JSONL (versión `0.1.3`).

> Plugin independiente de terceros (mantenido por `perrylink`). No afiliado ni respaldado por el proyecto principal de DSH ni por proveedores de proxies MCP.

## Qué hace

`dsh-mcp-gateway` gestiona `.dsh-mcp/registry.json` y `.dsh-mcp/audit.jsonl` y registra dos herramientas:

- `mcp_registry`: `action: "list"` lee el registro; `action: "add"` inserta o reemplaza un servidor con `transport` (`stdio`/`http`), datos de conexión, `tools` declaradas, patrones glob `allow`/`deny` con `*` y nivel `risk`.
- `mcp_check`: evalúa `{ server, tool }`, añade la decisión a `.dsh-mcp/audit.jsonl` y devuelve `action` (`allow | deny | ask`), `matched`, `reason` y `risk`. Precedencia: (1) `deny` explícito bloquea; (2) `allow` explícito permite aunque sea alto riesgo; (3) `tools` vacío → `ask`; (4) herramienta fuera de `tools` → `deny`; (5) riesgo declarado `low` → `allow`, `medium`/`high`/`critical` → `ask`.

## Instalación y requisitos

```bash
dsh plugin --profile <name> add dsh-mcp-gateway
```

O desde el monorepo mediante ruta local:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-gateway
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Registra un servidor MCP con `mcp_registry` (`action: "add"`).
2. Ejecuta `mcp_check` sobre `{ server, tool }` para evaluar y registrar en `.dsh-mcp/audit.jsonl`.

## Límites

- Solo verificación previa consultiva, no es un proxy MCP; no intercepta, inicia ni redirige tráfico.
- Auditoría JSONL local sin firma; sin OAuth, almacén de secretos ni sincronización remota; las etiquetas de riesgo las aporta el operador.

## Documentación y licencia

- [Referencia detallada](docs/DETAIL.md) · [Resumen de mercado (EN)](docs/MARKET-en.md) · [Resumen de mercado (ZH)](docs/MARKET-zh.md) · [Guion de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: Apache-2.0 ([LICENSE](LICENSE))

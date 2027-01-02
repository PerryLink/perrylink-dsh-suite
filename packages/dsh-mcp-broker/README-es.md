# dsh-mcp-broker

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de registro local consultivo de concesiones (leases) MCP para emitir, revocar y listar permisos con TTL (versión `0.1.3`).

> Plugin independiente de terceros (mantenido por `perrylink`). No afiliado ni respaldado por el proyecto principal de DSH ni por proveedores de gestores de secretos.

## Qué hace

`dsh-mcp-broker` mantiene un registro local en `.dsh-mcp/leases.json` y registra tres herramientas (además exporta la función pura `validateLease(broker, { id, server?, scopes? })` desde `lib/logic.js`):

- `mcp_broker_issue`: agrega `{ server, scopes, ttlSeconds?, id? }`; TTL por defecto `900s` acotado a `1–86400s`, elimina scopes duplicados y `*` cubre cualquier scope.
- `mcp_broker_revoke`: marca la concesión como `revoked` (idempotente).
- `mcp_broker_list`: lista concesiones con estado efectivo `active | revoked | expired`, filtros opcionales `server`/`status` y totales; `expiresAt` ausente o inválido se trata como `expired` y un estado desconocido falla cerrado como `revoked`.

## Instalación y requisitos

```bash
dsh plugin --profile <name> add dsh-mcp-broker
```

O desde el monorepo mediante ruta local:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-broker
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Emite una concesión local con `mcp_broker_issue`.
2. Consulta concesiones activas, expiradas o revocadas con `mcp_broker_list`.
3. Revoca de forma idempotente con `mcp_broker_revoke`.

## Límites

- Registro local únicamente consultivo; no se conecta a Vault, 1Password ni gestores de secretos.
- No crea ni almacena credenciales o tokens, ni ofrece firma criptográfica, detección de manipulación, revocación centralizada ni cumplimiento sobre tráfico MCP.

## Documentación y licencia

- [Referencia detallada](docs/DETAIL.md) · [Resumen de mercado (EN)](docs/MARKET-en.md) · [Resumen de mercado (ZH)](docs/MARKET-zh.md) · [Guion de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: Apache-2.0 ([LICENSE](LICENSE))

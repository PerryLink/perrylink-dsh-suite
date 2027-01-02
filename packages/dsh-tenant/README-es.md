# dsh-tenant

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin lógico de políticas multiinquilino y auditoría para DSH (DeepSeek Shell) que administra vínculos entre inquilinos y agentes, verifica la contención de rutas del espacio de trabajo y resume registros de auditoría.

> **Aviso de independencia**: Proyecto comunitario independiente mantenido por PerryLink, sin afiliación con DeepSeek ni con el equipo oficial de DSH.

## Capacidades principales

- **Vincular agentes (`tenant_bind`)**: Registra `{ tenantId, agentId }` en `.dsh-tenant/registry.json` y añade auditoría; es idempotente para el mismo par y rechaza agentes ya vinculados a otro inquilino, inquilinos inexistentes o cupo `maxAgents` lleno.
- **Comprobar acceso (`tenant_check`)**: Evalúa `{ tenantId, agentId, resource }` y devuelve `allow` o `deny` con código y motivo tras comprobar existencia del inquilino, vínculo y contención en `workspaceRoot`; registra auditoría salvo con `dryRun: true`.
- **Listar inquilinos y uso (`tenant_list`)**: Muestra plan, raíz del espacio de trabajo, límites (`maxAgents`, `maxTokensPerDay`, `0` sin límite), agentes vinculados y uso agregado desde `.dsh-tenant/audit.jsonl` (`maxAgents` se aplica al vincular; `maxTokensPerDay` solo se informa).

## Instalación y configuración

```bash
dsh plugin --profile <name> add dsh-tenant
# O desde un clon local del monorepo
dsh plugin --profile <name> add ./packages/dsh-tenant
```

Permisos: `tools:register`, `fs:read`, `fs:write`. Compatibilidad: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Ejemplo de uso

```json
{
  "tool": "tenant_check",
  "arguments": {
    "tenantId": "acme",
    "agentId": "agent-1",
    "resource": "/srv/tenants/acme/reports/q1.json",
    "dryRun": false
  }
}
```

Vincule agentes con `tenant_bind`, valide el acceso con `tenant_check` y consulte cuotas y auditoría con `tenant_list`.

## Almacenamiento local y límites

- **Almacenamiento**: Usa `.dsh-tenant/registry.json` y `.dsh-tenant/audit.jsonl` por defecto (sustituibles con `registryPath` y `auditPath`).
- **Límites**: Capa lógica de políticas únicamente; no crea usuarios del sistema operativo ni impone permisos de SO/sistema de archivos; `agentId` es autodeclarado sin autenticación; la contención de rutas normaliza cadenas sin resolver enlaces simbólicos ni nombres cortos de Windows y distingue mayúsculas; sin bloqueo entre procesos.

## Documentación y licencia

- Detalles técnicos: `docs/DETAIL.md`
- Material de catálogo: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licencia: Apache-2.0

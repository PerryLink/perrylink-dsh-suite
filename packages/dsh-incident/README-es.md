# dsh-incident

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Registro local de incidentes en archivo único y generador de informes Markdown con alias de severidad y cálculo de MTTR para DSH.

> **Aviso de no afiliación**: `dsh-incident` es un plugin comunitario mantenido de forma independiente por PerryLink y no cuenta con afiliación ni respaldo oficial del proyecto DSH.

## Capacidades principales

- **Abrir incidentes (`incident_open`)**: registra un incidente con `title`, `id` opcional (auto `INC-N`), `severity`, `status`, marcas temporales, `rootCause`, `timeline` y `actions`.
- **Actualizar incidentes (`incident_update`)**: actualiza por `id`—sustituye `status`/`severity`/`rootCause`/fechas y añade elementos a `timeline`/`actions`; pasar a `resolved` completa `resolvedAt` y salir de ese estado lo borra.
- **Informes Markdown y MTTR (`incident_report`)**: genera Markdown para un `id` o para todo el registro con conteos por severidad y MTTR, con guardado opcional en `outPath`.
- **Alias y fórmula MTTR**: normaliza `sev1`–`sev4` → `critical`/`high`/`medium`/`low`, `closed`/`fixed` → `resolved`, `triage`/`ack` → `investigating`; el MTTR es la media de `resolvedAt - startedAt` (respaldo `detectedAt`) entre incidentes `resolved` con fechas válidas.

## Instalación

```bash
dsh plugin --profile <name> add dsh-incident
```

Desde la ruta local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-incident
```

## Herramientas y archivo de estado

- **`incident_open` / `incident_update` / `incident_report`**: gestionan el registro único `.dsh-incident/incidents.json` y exportan informes Markdown vía `outPath`.

## Requisitos y permisos

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Versión del paquete**: `0.1.2`
- **Permisos**: `tools:register`, `fs:read`, `fs:write`

## Límites y licencia

Registro local en archivo único sin control de concurrencia (escrituras simultáneas pueden sobrescribirse); no envía alertas ni sincroniza con PagerDuty/Jira y no normaliza zonas horarias. Licencia Apache-2.0.

# dsh-forget

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Ejecutor local de reglas de retención y olvido de datos para DSH (planificación y aplicación de borrado y anonimización sobre registros JSON / JSONL).

> **Aviso de no afiliación**: `dsh-forget` es un plugin comunitario mantenido de forma independiente por PerryLink y no cuenta con afiliación ni respaldo oficial del proyecto DSH.

## Capacidades principales

- **Planificación en solo lectura (`forget_plan`)**: evalúa reglas sin modificar archivos y devuelve por registro la acción (`delete` / `redact` / `keep`), conteos, `ageDays` e IDs de regla coincidentes.
- **Aplicación segura (`forget_apply`)**: usa `dryRun: true` por defecto; solo con `dryRun: false` escribe en `outputPath` (por defecto `.dsh-forget/records.applied.json`) y rechaza sobrescribir el archivo de origen.
- **Reglas por primera coincidencia**: gana la primera regla que coincide (`keep` permite exenciones); `match.type` acepta cadena, arreglo u omisión; `olderThanDays` evalúa `>=` respecto a `now` (fechas no analizables no coinciden, `ageDays: -1`).
- **Redacción con metadatos intactos**: `redact` conserva `id`, `type`, marca temporal, `tags` y `tenant`, sustituye los demás campos por `[REDACTED]` y registra `redactedFields`.

## Instalación

```bash
dsh plugin --profile <name> add dsh-forget
```

Desde la ruta local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-forget
```

## Herramientas y archivos de estado

- **`forget_plan`**: acepta arreglo JSON, `{ "records": [...] }`, objeto individual o JSONL y genera el plan de retención.
- **`forget_apply`**: aplica el plan en un archivo de salida distinto. Archivos de estado por defecto: `.dsh-forget/rules.json`, `.dsh-forget/records.json`, `.dsh-forget/records.applied.json`.

## Requisitos y permisos

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Versión del paquete**: `0.1.3`
- **Permisos**: `tools:register`, `fs:read`, `fs:write`

## Límites y licencia

Es un transformador local de registros, no una herramienta de borrado seguro: no elimina copias en respaldos, instantáneas ni registros de sistema. Licencia Apache-2.0.

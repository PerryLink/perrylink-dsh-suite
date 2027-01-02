# dsh-legal-hold

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH para registro local de retenciones legales (legal hold), verificación de integridad y registro de liberación (versión `0.1.3`).

> Plugin independiente de terceros (mantenido por `perrylink`). No afiliado ni respaldado por el proyecto principal de DSH ni por plataformas de e-discovery.

## Qué hace

`dsh-legal-hold` almacena registros en `.dsh-legal-hold/holds.json` (`{ "version": 1, "holds": [] }`, configurable con `path`) y registra tres herramientas:

- `hold_create`: crea un registro `{ id, matter, custodians, sources, startedAt, releasedAt, status, notes }` y lo agrega al almacén.
- `hold_check`: verifica un registro en línea, uno guardado por `id` o todos los registros, informando `missing-matter`, `missing-custodians`, `missing-sources`, `missing-startedAt` e `invalid-startedAt`.
- `hold_release`: marca una retención como liberada con marca temporal y nota opcional (idempotente).

## Instalación y requisitos

```bash
dsh plugin --profile <name> add dsh-legal-hold
```

O desde el monorepo mediante ruta local:

```bash
dsh plugin --profile <name> add ./packages/dsh-legal-hold
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Registra una retención con `hold_create` (`matter`, `custodians`, `sources`, `startedAt`).
2. Revisa integridad y fechas con `hold_check`.
3. Registra la liberación con `hold_release` al concluir el caso.

## Límites y aviso legal

- Solo es una ayuda local de registro; no es asesoramiento legal ni un sistema de preservación de pruebas.
- No aplica retenciones reales, no notifica a custodios, no congela datos ni ofrece bloqueo de archivos o pista de auditoría inmutable.

## Documentación y licencia

- [Referencia detallada](docs/DETAIL.md) · [Resumen de mercado (EN)](docs/MARKET-en.md) · [Resumen de mercado (ZH)](docs/MARKET-zh.md) · [Guion de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: Apache-2.0 ([LICENSE](LICENSE))

# dsh-ip-portfolio

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin de DSH para registro local de propiedad intelectual (patentes, marcas, derechos de autor), revisión de renovaciones e informes (versión `0.1.2`).

> Plugin independiente de terceros (mantenido por `perrylink`). No afiliado ni respaldado por el proyecto principal de DSH ni por ninguna oficina oficial de propiedad intelectual.

## Qué hace

`dsh-ip-portfolio` mantiene un registro local JSON (`.dsh-ip/portfolio.json`) para activos de propiedad intelectual y registra tres herramientas:

- `ip_add`: agrega un activo de tipo `patent`, `trademark` o `copyright` (genera `id` automáticamente si se omite y añade sufijo en duplicados; `status`: `draft` / `pending` / `active` por defecto / `expired` / `abandoned` / `renewed`).
- `ip_check`: detecta campos faltantes, fechas inválidas, problemas de orden cronológico, activos vencidos, renovaciones próximas en una ventana configurable y fechas de renovación ausentes.
- `ip_report`: genera un informe en Markdown o CSV (solo escribe a disco si se proporciona `outPath`).

## Instalación y requisitos

```bash
dsh plugin --profile <name> add dsh-ip-portfolio
```

O desde el monorepo mediante ruta local:

```bash
dsh plugin --profile <name> add ./packages/dsh-ip-portfolio
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Registra activos con `ip_add` especificando tipo, título, jurisdicción y fechas clave.
2. Ejecuta `ip_check` para auditar consistencia de fechas, vencimientos y renovaciones pendientes.
3. Exporta con `ip_report` en Markdown o CSV (usa `portfolioPath` para sobrescribir `.dsh-ip/portfolio.json`).

## Límites y aviso legal

- Es únicamente un registro local y asistente de recordatorios; no constituye asesoramiento legal.
- No consulta registros oficiales, no verifica titularidad ni presenta renovaciones ante oficinas de PI.
- El estado se almacena localmente en `.dsh-ip/portfolio.json` (`{ "assets": [...] }`).

## Documentación y licencia

- [Referencia detallada](docs/DETAIL.md) · [Resumen de mercado (EN)](docs/MARKET-en.md) · [Resumen de mercado (ZH)](docs/MARKET-zh.md) · [Guion de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: Apache-2.0 ([LICENSE](LICENSE))

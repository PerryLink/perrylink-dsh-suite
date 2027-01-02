# dsh-permission-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de solo lectura que traduce y valida estáticamente reglas `allow`/`deny`/`ask` de Claude Code a objetos estilo DSH (versión `0.1.2`).

> Plugin independiente de terceros (mantenido por `perrylink`). No afiliado ni respaldado por el proyecto principal de DSH ni por Anthropic / Claude Code.

## Qué hace

`dsh-permission-migrate` no escribe estado ni altera perfiles y registra dos herramientas:

- `permission_migrate`: convierte `settings` en línea o `settingsPath` en `{ action, tool, pattern, raw }` con conteos por acción, advertencias y salida `format: "json" | "yaml"`. Conserva `:*` sin reescribir y asigna `pattern: "*"` a herramientas sin patrón.
- `permission_validate`: valida `rules`, `rulesPath` o configuración de entrada, reportando errores (acción desconocida, campos vacíos, regla no objeto, acciones contradictorias para el mismo `tool(pattern)`) y advertencias (`raw` ausente, reglas duplicadas).

## Instalación y requisitos

```bash
dsh plugin --profile <name> add dsh-permission-migrate
```

O desde el monorepo mediante ruta local:

```bash
dsh plugin --profile <name> add ./packages/dsh-permission-migrate
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`

## Uso rápido

1. Convierte la configuración de Claude Code con `permission_migrate` a JSON o YAML.
2. Audita campos vacíos y conflictos con `permission_validate` antes de aplicar manualmente.

## Límites

- Traductor de sintaxis estático únicamente, no es una capa de cumplimiento; no aplica reglas ni modifica perfiles.
- No comprueba si la herramienta existe ni migra hooks, sandbox, variables de entorno, modelo ni MCP; la detección de conflictos se limita a pares `tool(pattern)` idénticos.

## Documentación y licencia

- [Referencia detallada](docs/DETAIL.md) · [Resumen de mercado (EN)](docs/MARKET-en.md) · [Resumen de mercado (ZH)](docs/MARKET-zh.md) · [Guion de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: Apache-2.0 ([LICENSE](LICENSE))

# dsh-mes-connector

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de mapeo declarativo y validación offline de campos MES/ERP para registros JSON planos (versión `0.1.3`).

> Plugin independiente de terceros (mantenido por `perrylink`). No afiliado ni respaldado por el proyecto principal de DSH ni por proveedores MES/ERP/SCADA.

## Qué hace

`dsh-mes-connector` no escribe estado y procesa solo JSON local mediante dos herramientas:

- `mes_map`: recibe `records`/`recordsPath` y `mapping`/`mappingPath`, devolviendo `ok`, `summary`, `records` mapeados, `errors`, `mappingErrors` y `warnings`. Soporta `direct`, `number` (elimina comas y devuelve número JSON), `date` (UTC ISO 8601) y `uppercase` sobre claves de primer nivel declaradas en `sourceFields`/`targetFields` (un destino duplicado es error; si continúa, gana la primera regla).
- `mes_validate`: valida solo el `mapping` en línea sin tocar registros, devolviendo `ok`, `errors`, `warnings` y `summary`.

## Instalación y requisitos

```bash
dsh plugin --profile <name> add dsh-mes-connector
```

O desde el monorepo mediante ruta local:

```bash
dsh plugin --profile <name> add ./packages/dsh-mes-connector
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`

## Uso rápido

1. Valida el esquema declarativo con `mes_validate`.
2. Transforma registros JSON locales con `mes_map` y revisa errores por fila.

## Límites

- Asistente offline de mapeo y validación únicamente; sin conexión en vivo MES/ERP/SCADA/OPC, autenticación ni envío por red.
- Solo claves de nivel superior (sin rutas anidadas, descubrimiento de esquemas ni conversión de unidades); `number` no procesa símbolos de moneda.

## Documentación y licencia

- [Referencia detallada](docs/DETAIL.md) · [Resumen de mercado (EN)](docs/MARKET-en.md) · [Resumen de mercado (ZH)](docs/MARKET-zh.md) · [Guion de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: Apache-2.0 ([LICENSE](LICENSE))

# dsh-data-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de contratos de datos JSON y comparación de versiones para DeepSeek Harness.** Valida objetos o arreglos JSON contra reglas de campos y compara dos versiones de contrato antes del despliegue. Plugin comunitario independiente; **no afiliado a DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-data-contract
# O instalar desde una carpeta local
dsh plugin --profile <name> add ./packages/dsh-data-contract
```

Úsalo en conversación, por ejemplo:

> Usa `contract_validate` para validar `./data/users.json` con `.dsh-data-contract/contract.json` y `contract_diff` para comparar `v1.json` y `v2.json`.

Desinstalar:

```bash
dsh plugin --profile <name> remove dsh-data-contract
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida clave |
| --- | --- | --- |
| `contract_validate` | Valida objetos o arreglos JSON según contrato | Entradas `data`/`dataPath` y `contract`/`contractPath` (por defecto `.dsh-data-contract/contract.json`); devuelve `findings` y resumen por categoría |
| `contract_diff` | Compara dos versiones de contrato | Entradas `a`/`aPath` y `b`/`bPath`; devuelve campos añadidos, eliminados y modificados |

## Reglas y límites

- **Restricciones soportadas**: `integer`, `number`, `string`, `boolean`, `required`, `min`/`max`, `pattern` y `enum`; un campo obligatorio ausente, `null` o vacío se informa como `missing`.
- **Ruta por defecto**: Lee `.dsh-data-contract/contract.json` por defecto y no escribe archivos de estado.
- **Alcance**: Solo valida campos de nivel superior; **no** admite contratos anidados, JSON Schema, coerción de tipos, unicidad, reglas entre campos ni reparación de datos; los campos desconocidos se ignoran.

## Compatibilidad y seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y permisos**: Solo host, sin estado, solo lectura y sin red; declara únicamente `tools:register`.
- **Más documentación**: Ver [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

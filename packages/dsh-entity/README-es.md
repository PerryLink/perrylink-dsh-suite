# dsh-entity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin ligero de resolución y fusión de entidades para DeepSeek Harness.** Normaliza nombres, correos, teléfonos y organizaciones, agrupa duplicados probables mediante coincidencia exacta y Jaccard ponderado, y fusiona cada clúster en una entidad canónica con alias. Plugin comunitario independiente; **no afiliado a DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-entity
# O instalar desde una carpeta local
dsh plugin --profile <name> add ./packages/dsh-entity
```

Úsalo en conversación, por ejemplo:

> Ejecuta `entity_resolve` en `.dsh-entity/records.json` (`threshold: 0.7`) y luego `entity_merge` para obtener entidades canónicas y alias.

Desinstalar:

```bash
dsh plugin --profile <name> remove dsh-entity
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida clave |
| --- | --- | --- |
| `entity_resolve` | Puntúa pares y agrupa registros duplicados | Entradas `records`/`recordsPath` (por defecto `.dsh-entity/records.json`) y `threshold` (`0.7`); devuelve `clusters` y enlaces coincidentes |
| `entity_merge` | Fusiona cada clúster en una entidad canónica | Entradas `clusters` y registros; devuelve entidades canónicas, alias e IDs sin coincidencia |

## Reglas de coincidencia y límites

- **Puntuación y enlace transitivo**: Correo exacto ≥ `0.95`, teléfono exacto `0.85`, nombre normalizado exacto `0.80`; de lo contrario, Jaccard ponderado en nombre (`0.7`), organización (`0.2`) y parte local del correo (`0.1`), fusionado transitivamente sobre el umbral.
- **Entrada por defecto**: Lee `.dsh-entity/records.json` (arreglo o `{ "records": [...] }`) y nunca edita los registros de origen.
- **Alcance**: Coincidencia léxica determinista únicamente — sin distancia de edición, pinyin/transliteración, apodos ni equivalencia de prefijos telefónicos; pensado para conjuntos pequeños y requiere revisar clústeres antes de fusionar.

## Compatibilidad y seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y permisos**: Solo host, sin estado, solo lectura y sin red; declara únicamente `tools:register`.
- **Más documentación**: Ver [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

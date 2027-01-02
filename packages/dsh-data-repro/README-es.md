# dsh-data-repro

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de manifiestos de reproducibilidad de datos y código para DeepSeek Harness.** Fija las entradas de un análisis con hashes SHA-256, metadatos del entorno y comandos en un manifiesto y detecta derivas: archivos faltantes, modificados o adicionales. Plugin comunitario independiente; **no afiliado a DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-data-repro
# O instalar desde una carpeta local
dsh plugin --profile <name> add ./packages/dsh-data-repro
```

Úsalo en conversación, por ejemplo:

> Usa `repro_pack` en `./analysis` para generar un manifiesto SHA-256 y `repro_check` antes de publicar para detectar archivos faltantes, cambiados o extra.

Desinstalar:

```bash
dsh plugin --profile <name> remove dsh-data-repro
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida clave |
| --- | --- | --- |
| `repro_pack` | Genera manifiesto con SHA-256 de directorio o archivos | Entradas `dir` (o lista `files`), ruta y reporte opcionales; escribe `{ files, env, commands }` con SHA-256 por archivo e informe Markdown opcional |
| `repro_check` | Compara manifiesto contra el directorio actual | Entrada `manifestPath` o `manifest` en línea; devuelve `missing`, `changed`, `extra` y un `ok` estricto |

## Manifiesto, estado y límites

- **Rutas y exclusiones**: Rutas relativas, ordenadas y con `/`; omite `.git`, `node_modules` y `.dsh-*`, deteniéndose en `maxFiles` (`5000`) con `truncated`.
- **Archivo de estado**: `.dsh-repro/manifest.json` por defecto (configurable por parámetro).
- **Alcance**: Verificación de integridad de entradas únicamente — **no** es una prueba completa de reproducibilidad; no captura paquetes del SO, contenedores, instantáneas de BD ni semillas aleatorias y nunca ejecuta comandos; `extra` es estricto.

## Compatibilidad y seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y permisos**: Solo host, sin red; declara `tools:register`, `fs:read` y `fs:write`.
- **Más documentación**: Ver [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

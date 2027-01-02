# dsh-workspace-index

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin ligero de índice local por subcadenas para DSH (DeepSeek Shell) que construye un índice JSON consultable a partir de entradas de archivo proporcionadas por el invocador y filtra por texto, etiqueta y extensión.

> **Aviso de independencia**: Proyecto comunitario independiente mantenido por PerryLink, sin afiliación con DeepSeek ni con el equipo oficial de DSH.

## Capacidades principales

- **Construir índice (`index_build`)**: Recibe `files` en línea o `filesPath` con `{ path, size?, tags?, text? }` (`size` usa por defecto la longitud en bytes UTF-8 de `text`, rutas duplicadas conservan la última entrada y las rutas se relativizan respecto a `root`) y escribe en `.dsh-workspace-index/index.json` o `indexPath`.
- **Consultar índice (`index_query`)**: Filtra un índice guardado o un objeto `index` en línea por `{ text, tag, ext, limit }`.

## Instalación y configuración

```bash
dsh plugin --profile <name> add dsh-workspace-index
# O desde un clon local del monorepo
dsh plugin --profile <name> add ./packages/dsh-workspace-index
```

Permisos: `tools:register`, `fs:read`, `fs:write`. Compatibilidad: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Ejemplo de uso

```json
{
  "tool": "index_build",
  "arguments": {
    "root": "/workspace/demo",
    "files": [
      { "path": "/workspace/demo/src/app.js", "tags": ["core"], "text": "export function run() {}" }
    ]
  }
}
```

Tras construirlo, consulte coincidencias con `index_query` (por ejemplo `{ "text": "export", "ext": ".js", "limit": 20 }`).

## Almacenamiento local y límites

- **Almacenamiento**: Por defecto `.dsh-workspace-index/index.json`, sustituible con `indexPath`.
- **Límites**: Índice de subcadenas, no motor de búsqueda de texto completo (sin lematización, tokenización, modelo de ranking ni filtrado de permisos); indexa únicamente el texto proporcionado por el invocador y nunca recorre el sistema de archivos, lee archivos, sigue enlaces simbólicos, excluye secretos ni vigila cambios; reconstruya tras modificar el espacio de trabajo (espacios grandes generan JSON extensos).

## Documentación y licencia

- Detalles técnicos: `docs/DETAIL.md`
- Material de catálogo: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licencia: Apache-2.0

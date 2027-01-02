# dsh-profile-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Exportación normalizada, importación con diferencias y validación de esquemas para perfiles de DSH. Complemento comunitario de terceros de PerryLink; no está afiliado al proyecto oficial de DSH.

- **Versión**: `0.1.3`
- **Compatibilidad**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`, `fs:read`, `fs:write`
- **Licencia**: Apache-2.0

## Por qué usar este complemento

Copiar manualmente archivos JSON de perfil de DSH entre equipos o entornos puede sobrescribir versiones fijadas o perder ajustes locales. `dsh-profile-migrate` normaliza perfiles a un esquema `version: 1`, clasifica los cambios antes de escribir y conserva las versiones en conflicto para revisión humana.

## Capacidades y herramientas

| Herramienta | Propósito | Entradas y salidas clave |
| --- | --- | --- |
| `profile_export` | Normaliza y valida una instantánea de perfil | Acepta `input` o `inputPath` y `outPath` opcional; genera `{ version: 1, plugins: [...], settings: {} }` y escribe `outPath` si se indica |
| `profile_import` | Compara un perfil exportado frente al actual y fusiona opcionalmente | Acepta `exported`/`exportPath` y `current`/`currentPath`; devuelve `added`, `removed`, `changed`, `conflict`, `unchanged`; solo escribe en `currentPath` cuando `dryRun: false` y se proporciona `currentPath` |
| `profile_check` | Valida la estructura del perfil | Acepta objeto o ruta; devuelve errores `{ path, message }` |

Semántica de diferencias: `changed` indica mismo nombre y versión con distinto `enabled` o `config`; `conflict` indica mismo nombre con dos versiones conocidas distintas (se mantiene la versión actual hasta resolución manual).

## Instalación y configuración

```bash
dsh plugin --profile <name> add dsh-profile-migrate
```

O instale desde el directorio local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-profile-migrate
```

## Inicio rápido y configuración

1. **Validar y exportar**: ejecute `profile_check` sobre el archivo origen y luego `profile_export` con `inputPath` y `outPath`.
2. **Previsualizar y fusionar**: ejecute `profile_import` con `exportPath` y `currentPath` (simulación por defecto), revise `added`, `changed` y `conflict`, y use `dryRun: false` solo al confirmar la escritura.

No requiere configuración global; solo lee o escribe las rutas indicadas por quien invoca.

## Límites, seguridad y documentación

- **Solo rutas indicadas explícitamente**: no accede al almacén activo de perfiles de DSH, no descarga complementos, no resuelve conflictos en `settings` ni revierte escrituras.
- **Protección de conflictos**: los conflictos de versión conservan siempre la versión actual.
- **Documentación adicional**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) y [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

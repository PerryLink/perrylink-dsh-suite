# dsh-plugin-sbom

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH para generación determinista de SBOM a nivel de archivo y verificación SHA-256 de directorios de plugins (versión `0.1.3`).

> Plugin independiente de terceros (mantenido por `perrylink`). No afiliado ni respaldado por el proyecto principal de DSH ni por plataformas de firma de cadena de suministro.

## Qué hace

`dsh-plugin-sbom` no fija rutas de estado (`outPath` lo elige quien llama) y registra dos herramientas:

- `sbom_generate`: calcula SHA-256 de cada archivo regular en `pluginDir` (excluyendo `node_modules`, `.git`, `.hg`, `.svn` y enlaces simbólicos), devuelve un `DSH-Plugin-SBOM` determinista sin marca temporal (`rootHash` y `components` ordenados) y opcionalmente lo guarda en `outPath`.
- `sbom_verify`: compara `pluginDir` con un `sbom` en línea o `sbomPath`, devolviendo `missing`, `changed`, `extra` y `verified` (ignora el propio archivo SBOM si está dentro de `pluginDir`).

## Instalación y requisitos

```bash
dsh plugin --profile <name> add dsh-plugin-sbom
```

O desde el monorepo mediante ruta local:

```bash
dsh plugin --profile <name> add ./packages/dsh-plugin-sbom
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Genera un SBOM determinista de un directorio de plugin con `sbom_generate`.
2. Detecta archivos faltantes, modificados o adicionales con `sbom_verify`.

## Límites

- SBOM únicamente a nivel de archivo y sin firma; no resuelve ni calcula hash de dependencias ni escanea vulnerabilidades.
- `sbom_verify` compara solo nombres y SHA-256 (detecta deriva accidental, no un atacante decidido); sin firmas, PKI, registro de transparencia ni interfaz gráfica.

## Documentación y licencia

- [Referencia detallada](docs/DETAIL.md) · [Resumen de mercado (EN)](docs/MARKET-en.md) · [Resumen de mercado (ZH)](docs/MARKET-zh.md) · [Guion de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: Apache-2.0 ([LICENSE](LICENSE))

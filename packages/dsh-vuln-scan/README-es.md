# dsh-vuln-scan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin de solo lectura y completamente sin conexión para DSH (DeepSeek Shell) que coteja listas de dependencias proporcionadas explícitamente contra una base local de avisos JSON y resume hallazgos por severidad.

> **Aviso de independencia**: Proyecto comunitario independiente mantenido por PerryLink, sin afiliación con DeepSeek ni con el equipo oficial de DSH.

## Capacidades principales

- **Escaneo sin conexión (`vuln_scan`)**: Compara `deps` en línea o `depsPath` contra `.dsh-vuln/advisories.json` (o `dbPath`) y devuelve hallazgos, conteos por severidad, severidad máxima y paquetes con más avisos.
- **Consultar base local (`vuln_db`)**: Lista avisos con filtro exacto por nombre de paquete y `limit`.
- **Entradas flexibles y comparadores simples**: Acepta `[{ name, version }]`, `["name@version"]`, `{ dependencies, devDependencies, optionalDependencies }` o un mapa simple nombre-versión; admite `*`, versión exacta y `<=`, `>=`, `<`, `>`, `=` por segmentos numéricos.

## Instalación y configuración

```bash
dsh plugin --profile <name> add dsh-vuln-scan
# O desde un clon local del monorepo
dsh plugin --profile <name> add ./packages/dsh-vuln-scan
```

Permisos: `tools:register`. Compatibilidad: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Ejemplo de uso

```json
{
  "tool": "vuln_scan",
  "arguments": {
    "depsPath": "package.json",
    "dbPath": ".dsh-vuln/advisories.json"
  }
}
```

Consulte primero las reglas locales con `vuln_db` y ejecute luego `vuln_scan` sin conexión.

## Entradas y límites

- **Base opcional de solo lectura**: Lee `.dsh-vuln/advisories.json` por defecto (si falta, se trata como base vacía con 0 hallazgos sin error) y no escribe nada en disco.
- **Límites**: Completamente sin conexión (nunca descarga fuentes OSV ni npm); no interpreta `~`, `^`, `||` ni rangos npm; no resuelve dependencias transitivas, lockfiles, peer deps ni alias, ni verifica exactitud de avisos; no sustituye a `npm audit` ni a OSV-Scanner.

## Documentación y licencia

- Detalles técnicos: `docs/DETAIL.md`
- Material de catálogo: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licencia: Apache-2.0

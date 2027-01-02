# dsh-sandbox-attest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Atestación de configuración de sandbox con JSON canónico, resúmenes SHA-256, hash de entorno y detección de deriva. Complemento comunitario de terceros de PerryLink; no está afiliado al proyecto oficial de DSH.

- **Versión**: `0.1.2`
- **Compatibilidad**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`, `fs:read`, `fs:write`
- **Licencia**: Apache-2.0

## Por qué usar este complemento

Al auditar sandboxes de agentes entre entornos, conviene registrar una instantánea determinista de la política declarada y detectar desviaciones sin guardar variables de entorno en claro. `dsh-sandbox-attest` normaliza la configuración, calcula su SHA-256 canónico y compara seis campos de nivel superior.

## Capacidades y herramientas

| Herramienta | Propósito | Entradas y salidas clave |
| --- | --- | --- |
| `sandbox_attest` | Genera una atestación normalizada y su resumen SHA-256 | Acepta `config` en línea o `configPath` y `outPath` opcional; devuelve `attestation`, JSON canónico, `hash` SHA-256 y advertencias; escribe `{ attestation, canonical, hash }` si se indica `outPath` |
| `sandbox_drift` | Compara una instantánea base con la actual | Acepta `baseline`/`baselinePath` y `current`/`currentPath` (atestación directa o sobre); devuelve campos modificados (`sandboxMode`, `network`, `filesystem`, `allowedTools`, `deniedTools`, `envHash`), valores antes/después y validez |

Normalización: `network` y `filesystem` admiten formas abreviadas y se normalizan a `mode` + listas ordenadas; `allowedTools` y `deniedTools` se deduplican y ordenan; `envHash` es `sha256(JSON canónico de config.env)` sin incluir nunca el `env` sin procesar.

## Instalación y configuración

```bash
dsh plugin --profile <name> add dsh-sandbox-attest
```

O instale desde el directorio local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-sandbox-attest
```

## Inicio rápido y configuración

1. **Generar atestación base**: invoque `sandbox_attest` con `config` (o `configPath`) y `outPath` opcional (por ejemplo `.dsh-sandbox-attest/attestation.json`).
2. **Detectar deriva**: invoque `sandbox_drift` con base y actual para revisar los campos cambiados.

No hay ruta fija en disco; solo escribe cuando se indica `outPath`.

## Límites, seguridad y documentación

- **Registro informativo, no aplicación real**: no inicia, inspecciona ni modifica un sandbox vivo y no lee el entorno real del proceso; una instantánea falsa producirá igualmente una atestación bien formada.
- **Límites de comparación y confianza**: compara solo seis campos superiores (sin diff anidado clave por clave) y no ofrece firma digital, PKI ni almacenamiento inmutable.
- **Documentación adicional**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) y [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

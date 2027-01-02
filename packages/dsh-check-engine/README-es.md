# dsh-check-engine

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Motor declarativo de paquetes de reglas para DeepSeek Harness.** Evalúa documentos de texto u objetos JSON mediante paquetes integrados (`tender`, `ehs`) o `*.json` personalizados, devolviendo hallazgos estructurados y salida opcional SARIF 2.1.0. Plugin comunitario independiente — **sin afiliación con DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-check-engine
# o instalar desde una copia local
dsh plugin --profile <name> add ./packages/dsh-check-engine
```

Ejecuta un paquete de reglas en la conversación:

> Llama a `check_packs` para listar los paquetes disponibles y luego ejecuta `check_run` con `tender` y `format: "sarif"` sobre el borrador de propuesta.

Desinstalar el plugin:

```bash
dsh plugin --profile <name> remove dsh-check-engine
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida principal |
| --- | --- | --- |
| `check_run` | Ejecutar paquete de reglas sobre texto o JSON | Acepta `packId` / `packPath`, `text` / `data`, opcional `format: "sarif"`; devuelve hallazgos o SARIF 2.1.0 |
| `check_packs` | Listar paquetes integrados y locales | Devuelve `tender`, `ehs` y paquetes `*.json` locales |

## Modos de regla y límites

- **Reglas de texto**: admite `required`, `forbidden` y `extract`.
- **Reglas de campo JSON**: admite `required`, `min`, `max`, `equals` y `pattern`.
- **Aviso de alcance**: los resultados son solo **avisos para revisión humana** — no sustituyen asesoría legal de licitaciones, validación EHS ni certificación formal.

## Compatibilidad y límites de seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y capacidades**: puro Host-only, sin estado y solo lectura, sin red, declara únicamente `tools:register`.
- **Más documentación**: consulta [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

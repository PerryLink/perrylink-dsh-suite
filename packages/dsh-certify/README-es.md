# dsh-certify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Tarjeta de puntuación estática de empaquetado de plugins para DeepSeek Harness.** Evalúa un directorio de plugin local mediante 7 comprobaciones ponderadas y devuelve puntuación 0–100, calificación (A≥90, B≥80, C≥70, D≥60, F<60) y hallazgos. Plugin comunitario independiente — **sin afiliación con DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-certify
# o instalar desde una copia local
dsh plugin --profile <name> add ./packages/dsh-certify
```

Evalúa un directorio local en la conversación:

> Usa `certify_plugin` en `./packages/dsh-8d` y muestra el desglose ponderado, la calificación y los hallazgos.

Desinstalar el plugin:

```bash
dsh plugin --profile <name> remove dsh-certify
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida principal |
| --- | --- | --- |
| `certify_plugin` | Evaluar el empaquetado estático de un plugin | Acepta `pluginDir`; devuelve puntuación 0–100, calificación (A–F), 7 comprobaciones y `findings` |

## Puntuación y límites

- **7 comprobaciones ponderadas (100 puntos)**: `package.json` (25), `README` (15), `LICENSE` (10), pruebas (15), icono (10), `locale` (10) y `cordis.patch.yml` (15).
- **Calificaciones**: A (≥90), B (≥80), C (≥70), D (≥60), F (<60).
- **Aviso de alcance**: solo **tarjeta estática de empaquetado** — no ejecuta código ni sigue enlaces simbólicos, y **no** sustituye una auditoría de seguridad.

## Compatibilidad y límites de seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y capacidades**: puro Host-only, sin estado y solo lectura, sin red, declara únicamente `tools:register`.
- **Más documentación**: consulta [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

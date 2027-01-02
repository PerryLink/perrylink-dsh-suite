# dsh-context-atlas

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de mapa de contexto para DeepSeek Harness.** Analiza una transcripción para informar el consumo de tokens por rol y sección Markdown, párrafos duplicados y eventos de compactación, devolviendo un informe de solo lectura con recomendaciones sin modificar el historial. Plugin comunitario independiente; **no afiliado a DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-context-atlas
# O instalar desde una carpeta local
dsh plugin --profile <name> add ./packages/dsh-context-atlas
```

Úsalo en conversación, por ejemplo:

> Ejecuta `context_atlas` en `./data/transcript.json` (`top: 10`) para ver tokens por rol y sección, duplicados y eventos de compactación.

Desinstalar:

```bash
dsh plugin --profile <name> remove dsh-context-atlas
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida clave |
| --- | --- | --- |
| `context_atlas` | Mapea uso de tokens, duplicados y compactaciones | Entrada `transcript` o `transcriptPath` y opcional `top` (`10`); devuelve `totalChars`, `totalTokens` (`ceil(chars / 4)`), `byRole`, `bySection`, `duplicates` (top 5), `compactionEvents` y al menos 3 `recommendations` |

## Reglas y límites

- **Entrada flexible**: `messages[].content` admite cadenas, números o arreglos de bloques; detecta eventos con `compact`, `summar`, `truncat`, `prune`, `compress` o `condens`.
- **Límites heurísticos**: Los tokens se estiman con `chars / 4` (no un tokenizador real), por lo que pueden variar en texto CJK o código; las secciones usan encabezados Markdown y los duplicados exigen coincidencias exactas de ≥40 caracteres normalizados.
- **Solo lectura**: Nunca compacta ni reescribe la transcripción.

## Compatibilidad y seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y permisos**: Solo host, sin estado, solo lectura y sin red; declara únicamente `tools:register`.
- **Más documentación**: Ver [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

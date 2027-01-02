# dsh-citation-graph

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Constructor local de redes de citas y detector de vacíos bibliográficos para DeepSeek Harness.** Genera grafos de citas con grados de entrada/salida y componentes conexas no dirigidas, y detecta obras `required` faltantes, referencias rotas, nodos aislados, registros sin año y brechas temporales. Plugin comunitario independiente — **sin afiliación con DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-citation-graph
# o instalar desde una copia local
dsh plugin --profile <name> add ./packages/dsh-citation-graph
```

Analiza un conjunto local de referencias en la conversación:

> Ejecuta `citation_graph` sobre `.dsh-citation-graph/refs.json` y luego `citation_gaps` para listar referencias rotas, obras aisladas y brechas de años.

Desinstalar el plugin:

```bash
dsh plugin --profile <name> remove dsh-citation-graph
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida principal |
| --- | --- | --- |
| `citation_graph` | Construir red local de citas y topología | Devuelve nodos, aristas, grados in/out, componentes conexas e IDs faltantes |
| `citation_gaps` | Detectar vacíos en trabajos relacionados | Señala `required` faltantes, referencias rotas, obras aisladas, sin fecha y brechas de años |

## Archivo de datos y límites

- **Conjunto local**: lee `.dsh-citation-graph/refs.json` por defecto.
- **Análisis offline determinista**: recorrido local de grafos y validación de conjuntos reproducibles.
- **Aviso de alcance**: no realiza descargas de DOI / arXiv / Crossref / OpenAlex, ni deduplicación ni PageRank.

## Compatibilidad y límites de seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y capacidades**: puro Host-only, sin red, declara únicamente `tools:register`.
- **Más documentación**: consulta [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

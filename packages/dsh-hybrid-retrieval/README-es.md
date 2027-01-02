# dsh-hybrid-retrieval

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Indexador y buscador léxico local para DSH con puntuación estilo BM25, indexación CJK de caracteres+bigramas, refuerzo 2× en títulos y filtrado por etiquetas.

> **Aviso de no afiliación**: `dsh-hybrid-retrieval` es un plugin comunitario mantenido de forma independiente por PerryLink y no cuenta con afiliación ni respaldo oficial del proyecto DSH.

## Capacidades principales

- **Construcción completa de índice (`retrieval_index`)**: genera y guarda un índice JSON desde `docsPath` o `docs` en línea (arreglo JSON, `{ "docs": [...] }`, objeto único o JSONL), devolviendo ruta, número de documentos, términos, longitud media y conteos de omitidos/duplicados.
- **Consulta léxica y explicación (`retrieval_query`)**: consulta un `indexPath` guardado o indexa `docsPath` en memoria; devuelve `total`, `limit` y resultados ordenados (`id`, `title`, `tags`, `score`, `snippet`, `matchedTerms`, `explain: true` opcional).
- **Puntuación estilo BM25 y CJK**: indexa secuencias CJK como caracteres individuales y bigramas adyacentes sin segmentador externo; los títulos ponderan 2×; el filtrado de etiquetas no distingue mayúsculas (`tagMode`: `any` por defecto o `all`).
- **Estado JSON plano**: almacena documentos normalizados y frecuencias en `.dsh-hybrid-retrieval/index.json` (JSON sin cifrar) junto a `.dsh-hybrid-retrieval/docs.json`.

## Instalación

```bash
dsh plugin --profile <name> add dsh-hybrid-retrieval
```

Desde la ruta local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-hybrid-retrieval
```

## Herramientas y archivos de estado

- **`retrieval_index`**: reconstruye el índice completo en cada invocación y escribe `.dsh-hybrid-retrieval/index.json`.
- **`retrieval_query`**: ejecuta consultas léxicas ordenadas; una consulta vacía no devuelve resultados y las puntuaciones solo son comparables dentro de la misma consulta.

## Requisitos y permisos

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Versión del paquete**: `0.1.2`
- **Permisos**: `tools:register`, `fs:read`, `fs:write`

## Límites y licencia

Solo búsqueda léxica: no incluye embeddings, vectores, lematización, sinónimos ni reranker; el índice guardado es JSON plano sin cifrar. Licencia Apache-2.0.

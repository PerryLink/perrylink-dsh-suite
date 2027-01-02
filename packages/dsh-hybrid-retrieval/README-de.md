# dsh-hybrid-retrieval

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Lokaler lexikalischer Indexer und Such-Plugin für DSH mit BM25-ähnlicher Bewertung, CJK-Zeichen+Bigramm-Indexierung, 2×-Titelgewichtung und Tag-Filterung.

> **Hinweis zur Unabhängigkeit**: `dsh-hybrid-retrieval` ist ein eigenständig von PerryLink gepflegtes Community-Plugin ohne offizielle Zugehörigkeit oder Billigung durch das DSH-Projekt.

## Kernfunktionen

- **Vollständiger Indexaufbau (`retrieval_index`)**: Erstellt und speichert einen JSON-Index aus `docsPath` oder Inline-`docs` (JSON-Array, `{ "docs": [...] }`, Einzelobjekt oder JSONL) und liefert Indexpfad, Dokumentanzahl, Begriffsanzahl, Durchschnittslänge sowie übersprungene/doppelte Einträge.
- **Lexikalische Suche & Erklärung (`retrieval_query`)**: Fragt einen gespeicherten `indexPath` ab oder indexiert `docsPath` im Speicher und liefert `total`, `limit` sowie sortierte Treffer (`id`, `title`, `tags`, `score`, `snippet`, `matchedTerms`, optional `explain: true`).
- **BM25-Bewertung & CJK-Unterstützung**: Indexiert CJK-Abschnitte als Einzelzeichen und angrenzende Bigramme ohne externen Segmentierer; Titel zählen 2×; Tag-Filter arbeiten unabhängig von Groß-/Kleinschreibung (`tagMode`: Standard `any` oder `all`).
- **Klartext-JSON-Zustand**: Speichert normalisierte Dokumente und Termhäufigkeiten unverschlüsselt in `.dsh-hybrid-retrieval/index.json` neben `.dsh-hybrid-retrieval/docs.json`.

## Installation

```bash
dsh plugin --profile <name> add dsh-hybrid-retrieval
```

Aus dem lokalen Monorepo-Pfad:

```bash
dsh plugin --profile <name> add ./packages/dsh-hybrid-retrieval
```

## Werkzeuge und Zustandsdateien

- **`retrieval_index`**: Führt bei jedem Aufruf einen vollständigen Neuaufbau durch und schreibt `.dsh-hybrid-retrieval/index.json`.
- **`retrieval_query`**: Führt eine sortierte lexikalische Abfrage aus; leere Abfragen liefern keine Treffer und Scores sind nur innerhalb derselben Abfrage vergleichbar.

## Voraussetzungen und Berechtigungen

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (getestet mit `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketversion**: `0.1.3`
- **Berechtigungen**: `tools:register`, `fs:read`, `fs:write`

## Grenzen und Lizenz

Rein lexikalische Suche ohne Embeddings, Vektoren, Stemming, Synonyme oder Reranker; der gespeicherte Index liegt als unverschlüsseltes JSON vor. Lizenz: Apache-2.0.

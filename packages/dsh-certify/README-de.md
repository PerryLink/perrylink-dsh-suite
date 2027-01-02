# dsh-certify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Statische Paketqualitäts-Scorecard für DeepSeek Harness Plugins.** Bewertet ein lokales Plugin-Verzeichnis anhand von 7 gewichteten Prüfungen und liefert 0–100 Punkte, Note (A≥90, B≥80, C≥70, D≥60, F<60) sowie Befunde. Unabhängiges Community-Plugin — **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-certify
# oder aus einem lokalen Checkout installieren
dsh plugin --profile <name> add ./packages/dsh-certify
```

Lokales Plugin-Verzeichnis bewerten:

> Nutze `certify_plugin` für `./packages/dsh-8d` und gib die gewichtete Aufschlüsselung, Note und Befunde aus.

Plugin entfernen:

```bash
dsh plugin --profile <name> remove dsh-certify
```

## Registrierte Tools

| Tool | Zweck | Zentrale Eingabe / Ausgabe |
| --- | --- | --- |
| `certify_plugin` | Statische Paketbewertung ausführen | Akzeptiert `pluginDir`; liefert 0–100 Score, Note (A–F), 7 Prüfungen und `findings` |

## Bewertung und Grenzen

- **7 gewichtete Prüfungen (100 Punkte)**: `package.json` (25), `README` (15), `LICENSE` (10), Tests (15), Icon (10), `locale` (10) und `cordis.patch.yml` (15).
- **Noten**: A (≥90), B (≥80), C (≥70), D (≥60), F (<60).
- **Hinweis**: rein statische **Paket-Scorecard** — führt keinen Code aus, folgt keinen Symlinks und ersetzt **kein** Sicherheitsaudit.

## Kompatibilität und Sicherheitsgrenzen

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Fähigkeiten**: reines Host-only, zustandslos lesend, kein Netzwerk, deklariert nur `tools:register`.
- **Weitere Doku**: siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).

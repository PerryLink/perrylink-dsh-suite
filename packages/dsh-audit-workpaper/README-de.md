# dsh-audit-workpaper

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Lokales Prüfungsarbeitspapier-Plugin für DeepSeek Harness.** Erfasst Konten, Stichproben, Nachweise und Schlussfolgerungen, prüft Vollständigkeit, Querverweise und Wesentlichkeitsabdeckung (`material` / `materiality`) und exportiert als Markdown oder CSV. Unabhängiges Community-Plugin — **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-audit-workpaper
# oder aus einem lokalen Checkout installieren
dsh plugin --profile <name> add ./packages/dsh-audit-workpaper
```

Arbeitspapier anlegen und prüfen:

> Nutze `workpaper_create` für ein Forderungs-Arbeitspapier mit Stichproben und Nachweisen, und prüfe Querverweise sowie Wesentlichkeitsabdeckung per `workpaper_check`.

Plugin entfernen:

```bash
dsh plugin --profile <name> remove dsh-audit-workpaper
```

## Registrierte Tools

| Tool | Zweck | Zentrale Eingabe / Ausgabe |
| --- | --- | --- |
| `workpaper_create` | Arbeitspapier anlegen oder speichern | Speichert Konten, Stichproben, Nachweise und Fazit lokal |
| `workpaper_check` | Vollständigkeit & Abdeckung prüfen | Prüft Pflichtfelder, Nachweis-Querverweise und `material` / `materiality`-Abdeckung |
| `workpaper_export` | Arbeitspapiere exportieren | Schreibt Markdown oder CSV nach `.dsh-audit-wp/exports/` |

## Speicherung und Grenzen

- **Lokale Speicherung**: Arbeitspapiere in `.dsh-audit-wp/workpapers.json`, Exporte unter `.dsh-audit-wp/exports/`.
- **Strukturierte Prüfung**: erkennt fehlende Angaben, offene Querverweise und unzureichende Wesentlichkeitsabdeckung.
- **Hinweis**: strukturierte Checkliste — **kein** formelles Prüfungsurteil; ungesperrter lokaler JSON-Speicher.

## Kompatibilität und Sicherheitsgrenzen

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Fähigkeiten**: reines Host-only, kein Netzwerk; deklariert `tools:register`, `fs:read` und `fs:write` für `.dsh-audit-wp/`.
- **Weitere Doku**: siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).

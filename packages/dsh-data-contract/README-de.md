# dsh-data-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin zur JSON-Datenvertragsprüfung und Versions-Diff-Analyse für DeepSeek Harness.** Prüft JSON-Objekte oder Objekt-Arrays gegen Feldregeln und vergleicht zwei Vertragsversionen vor dem Rollout. Unabhängiges Community-Plugin; **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-data-contract
# Oder aus einem lokalen Verzeichnis installieren
dsh plugin --profile <name> add ./packages/dsh-data-contract
```

Beispiel im Chat:

> Prüfe `./data/users.json` gegen `.dsh-data-contract/contract.json` mit `contract_validate` und vergleiche `v1.json` mit `v2.json` über `contract_diff`.

Deinstallieren:

```bash
dsh plugin --profile <name> remove dsh-data-contract
```

## Registrierte Tools

| Tool | Zweck | Wichtige Eingaben / Ausgaben |
| --- | --- | --- |
| `contract_validate` | Prüft JSON-Objekte/-Arrays gegen Feldregeln | Eingaben `data`/`dataPath` und `contract`/`contractPath` (Standard `.dsh-data-contract/contract.json`); liefert `findings` und Kategorie-Zusammenfassung |
| `contract_diff` | Vergleicht zwei Datenvertragsversionen | Eingaben `a`/`aPath` und `b`/`bPath`; liefert hinzugefügte, entfernte und geänderte Felder |

## Regeln und Grenzen

- **Unterstützte Regeln**: `integer`, `number`, `string`, `boolean`, `required`, `min`/`max`, `pattern` und `enum`; fehlende, `null`- oder leere Pflichtfelder werden als `missing` gemeldet.
- **Standardpfad**: Liest `.dsh-data-contract/contract.json` standardmäßig und schreibt keine Zustandsdateien.
- **Geltungsbereich**: Prüft nur Top-Level-Felder; keine verschachtelten Verträge, kein JSON Schema, keine Typumwandlung, Eindeutigkeit oder feldübergreifenden Regeln; unbekannte Felder werden ignoriert.

## Kompatibilität und Sicherheit

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (getestet auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Rechte**: Host-only, zustandslos, schreibgeschützt, kein Netzwerkzugriff; deklariert nur `tools:register`.
- **Weitere Doku**: Siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).

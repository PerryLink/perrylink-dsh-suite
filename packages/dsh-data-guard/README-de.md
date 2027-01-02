# dsh-data-guard

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Lokales Plugin zur Erkennung und Schwärzung sensibler Daten für DeepSeek Harness.** Scannt Texte lokal per Regex auf Telefonnummern, E-Mails, Ausweisnummern, Bankkarten und API-Keys und ersetzt Treffer vor dem Speichern oder Teilen durch `[REDACTED:TYPE]`. Unabhängiges Community-Plugin; **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-data-guard
# Oder aus einem lokalen Verzeichnis installieren
dsh plugin --profile <name> add ./packages/dsh-data-guard
```

Beispiel im Chat:

> Scanne `./notes/export.txt` mit `data_scan` auf sensible Daten und erzeuge den geschwärzten Text mit `data_redact`.

Deinstallieren:

```bash
dsh plugin --profile <name> remove dsh-data-guard
```

## Registrierte Tools

| Tool | Zweck | Wichtige Eingaben / Ausgaben |
| --- | --- | --- |
| `data_scan` | Erkennt sensible Kennungen im Text | Eingabe `text` oder `textPath`; liefert `{ type, severity, start, end, match }`, Zählung nach Typ/Schweregrad und höchste Stufe |
| `data_redact` | Ersetzt Treffer durch `[REDACTED:TYPE]` | Eingabe `text` oder `textPath`; liefert geschwärzten Text und Ersetzungsanzahl |

## Regeln, Konfiguration und Grenzen

- **Standardregeln**: `phone`, `email`, `id_card`, `api_key`, `bank_card` (`id_card`/`api_key` critical, `phone`/`bank_card` high, `email` medium); Überlappungen folgen der Regelreihenfolge (`id_card` vor `bank_card`).
- **Eigene Regeln**: Optional schreibgeschützt `.dsh-dataguard/rules.json` ersetzt das Standardpaket; `g`-Flag wird stets ergänzt (`i`/`m`/`s`/`u` bleiben), ungültige Regeln werden übersprungen; schreibt keine Dateien.
- **Geltungsbereich**: Heuristischer Regex-Schutz, kein Datenklassifizierungssystem. Keine Prüfziffern-/Luhn-Prüfung, kein Bild-/PDF-/Tabellen-Scan und kein automatisches Abfangen; Ergebnisse vor Compliance-Freigabe prüfen.

## Kompatibilität und Sicherheit

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (getestet auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Rechte**: Host-only, zustandslos, schreibgeschützt, kein Netzwerkzugriff; deklariert nur `tools:register`.
- **Weitere Doku**: Siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).

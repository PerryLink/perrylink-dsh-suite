# dsh-clinical-trial

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**GCP-/CTMS-Dokumenten-Vorprüfungs-Plugin für DeepSeek Harness.** Prüft vor der manuellen Durchsicht die Vollständigkeit von Studiendokumenten, Einwilligungen, Datumslogik, AE-Protokollen, Monitoring-Fristen und offenen Abweichungen. Unabhängiges Community-Plugin; **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-clinical-trial
# Oder aus einem lokalen Verzeichnis installieren
dsh plugin --profile <name> add ./packages/dsh-clinical-trial
```

Beispiel im Chat:

> Prüfe `./data/trial.json` mit `trial_check` auf GCP-Dokumente und AE-Logs und fasse die Vollständigkeit mit `trial_summary` zusammen.

Deinstallieren:

```bash
dsh plugin --profile <name> remove dsh-clinical-trial
```

## Registrierte Tools

| Tool | Zweck | Wichtige Eingaben / Ausgaben |
| --- | --- | --- |
| `trial_check` | Prüft GCP-/CTMS-Checkliste, Daten, Einwilligung und AE-Logs | Eingabe `trial` oder `trialPath`; meldet fehlende `protocol`/`icf`/`consent`/`aeLog`/`monitoring`/`deviation`, `signed: false`/`approved: false`, ungültige/zukünftige Daten, Einwilligung vor ICF-Version, unvollständige AE/SAE-Meldungen, überfälliges Monitoring und offene Abweichungen |
| `trial_summary` | Fasst die Dokumentenvollständigkeit zusammen | Eingabe `trial` oder `trialPath`; liefert vorhandene/fehlende Anzahl, Vollständigkeitsquote, fehlende Dokumente und Schweregrad-Zählung |

## Regeln und Grenzen

- **Checkliste & Datumslogik**: Prüft alle sechs Dokumentengruppen, Signatur-/Freigabe-Flags, Versions-/Freigabe-/Visitenfolge, Einwilligung vs. ICF-Datum sowie AE-/SAE-Zeitfolge.
- **Nur Pfadpräsenz**: Verlinkte Dateipfade werden nur auf Vorhandensein geprüft; externe Dateien werden nie geöffnet.
- **Geltungsbereich**: Nur Checklisten-Vorprüfung — **kein** GCP-Konformitätsurteil und keine medizinische Beratung.

## Kompatibilität und Sicherheit

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (getestet auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Rechte**: Host-only, zustandslos, schreibgeschützt, kein Netzwerkzugriff; deklariert nur `tools:register`.
- **Weitere Doku**: Siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).

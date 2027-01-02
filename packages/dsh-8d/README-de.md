# dsh-8d

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Vollständigkeitsprüfer für 8D- / CAPA-Berichte für DeepSeek Harness.** Prüft die Disziplinen D1–D8 samt Kernelementen und liefert Status pro Schritt, `findings`, `summary`-Score (0–100) sowie `ready`. Unabhängiges Community-Plugin — **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-8d
# oder aus einem lokalen Checkout installieren
dsh plugin --profile <name> add ./packages/dsh-8d
```

Prüfung im Gespräch starten:

> Nutze `eightd_check`, um zu prüfen, ob `./reports/8d-2026-04.md` alle D1–D8-Schritte abdeckt, und liste fehlende Elemente auf.

Plugin entfernen:

```bash
dsh plugin --profile <name> remove dsh-8d
```

## Registrierte Tools

| Tool | Zweck | Zentrale Eingabe / Ausgabe |
| --- | --- | --- |
| `eightd_check` | 8D- / CAPA-Bericht auf Vollständigkeit prüfen | Akzeptiert `input` / `inputPath` / `text` / `textPath`; liefert D1–D8-Status, `findings`, `summary` (0–100) und `ready` |
| `eightd_template` | Standard-8D- / CAPA-Vorlage erzeugen | Liefert ein strukturiertes Gerüst mit allen Pflichtabschnitten D1–D8 |

## Regeln und Geltungsbereich

- **D1–D8-Abdeckung**: prüft D1 (Team), D2 (Problembeschreibung), D3 (Sofortmaßnahmen), D4 (Ursachenanalyse), D5 (Abstellmaßnahmen), D6 (Umsetzung & Wirksamkeit), D7 (Vorbeugung) und D8 (Abschluss).
- **Deterministisches Schlüsselwort-Matching**: reproduzierbare Offline-Vorprüfung vor der Einreichung.
- **Hinweis**: nur Vollständigkeits-Vorprüfung — **kein** Qualitätsaudit-Urteil, keine IATF-16949-Zertifizierung und kein reguliertes Medizinprodukte-CAPA-Formular.

## Kompatibilität und Sicherheitsgrenzen

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Fähigkeiten**: reines Host-only, zustandslos, kein Netzwerkzugriff, deklariert nur `tools:register`.
- **Weitere Doku**: siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).

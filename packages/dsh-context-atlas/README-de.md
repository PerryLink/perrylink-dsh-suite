# dsh-context-atlas

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Kontext-Zusammensetzungs-Plugin für DeepSeek Harness.** Analysiert ein Transkript nach Token-Verteilung pro Rolle und Markdown-Abschnitt, doppelten Absätzen sowie erfassten Kompaktierungsereignissen und liefert einen schreibgeschützten Bericht samt Kürzungsempfehlungen. Unabhängiges Community-Plugin; **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-context-atlas
# Oder aus einem lokalen Verzeichnis installieren
dsh plugin --profile <name> add ./packages/dsh-context-atlas
```

Beispiel im Chat:

> Analysiere `./data/transcript.json` (`top: 10`) mit `context_atlas` auf Tokens nach Rolle/Abschnitt, Duplikate und Kompaktierungen.

Deinstallieren:

```bash
dsh plugin --profile <name> remove dsh-context-atlas
```

## Registrierte Tools

| Tool | Zweck | Wichtige Eingaben / Ausgaben |
| --- | --- | --- |
| `context_atlas` | Kartiert Token-Nutzung, Duplikate und Kompaktierungen | Eingabe `transcript` oder `transcriptPath`, optional `top` (`10`); liefert `totalChars`, `totalTokens` (`ceil(chars / 4)`), `byRole`, `bySection`, `duplicates` (Top 5), `compactionEvents` und mindestens 3 `recommendations` |

## Regeln und Grenzen

- **Flexible Eingabe**: `messages[].content` akzeptiert Strings, Zahlen oder Block-Arrays; erkennt Events mit `compact`, `summar`, `truncat`, `prune`, `compress` oder `condens`.
- **Heuristik-Grenzen**: Token-Werte nutzen `chars / 4` (keinen Modell-Tokenizer) und können bei CJK oder Code deutlich abweichen; Abschnitte basieren auf Markdown-Überschriften, Duplikate auf exakten Wiederholungen ab 40 normalisierten Zeichen.
- **Schreibgeschützt**: Kompaktierte oder umgeschriebene Transkripte werden nie erzeugt.

## Kompatibilität und Sicherheit

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (getestet auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Rechte**: Host-only, zustandslos, schreibgeschützt, kein Netzwerkzugriff; deklariert nur `tools:register`.
- **Weitere Doku**: Siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).

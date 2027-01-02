# dsh-entity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Leichtgewichtiges Entity-Resolution- und Deduplizierungs-Plugin für DeepSeek Harness.** Normalisiert Namen, E-Mails, Telefonnummern und Organisationen, gruppiert wahrscheinliche Duplikate per gewichtetem Token-Jaccard und führt jeden Cluster zu einer kanonischen Entität mit Aliasen zusammen. Unabhängiges Community-Plugin; **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-entity
# Oder aus einem lokalen Verzeichnis installieren
dsh plugin --profile <name> add ./packages/dsh-entity
```

Beispiel im Chat:

> Gruppiere Duplikate in `.dsh-entity/records.json` (`threshold: 0.7`) mit `entity_resolve` und erzeuge kanonische Entitäten mit `entity_merge`.

Deinstallieren:

```bash
dsh plugin --profile <name> remove dsh-entity
```

## Registrierte Tools

| Tool | Zweck | Wichtige Eingaben / Ausgaben |
| --- | --- | --- |
| `entity_resolve` | Paarweises Scoring und Duplikat-Clustering | Eingaben `records`/`recordsPath` (Standard `.dsh-entity/records.json`), optional `threshold` (`0.7`); liefert `clusters` und Links |
| `entity_merge` | Führt jeden Cluster zu einer kanonischen Entität zusammen | Eingaben `clusters` und Datensätze; liefert kanonische Entitäten, Aliase und unzugeordnete IDs |

## Abgleichregeln und Grenzen

- **Scoring & Transitivität**: Exakte E-Mail ≥ `0.95`, exakte Telefonnummer `0.85`, normalisierter Name `0.80`; sonst gewichteter Token-Jaccard für Name (`0.7`), Organisation (`0.2`) und E-Mail-Lokalteil (`0.1`), transitiv ab Schwellenwert zusammengeführt.
- **Standardeingabe**: Liest `.dsh-entity/records.json` (Array oder `{ "records": [...] }`) und verändert Quelldaten nie.
- **Geltungsbereich**: Nur deterministischer lexikalischer Abgleich — keine Edit-Distanz, Pinyin/Transliteration, Spitznamen oder Landesvorwahl-Äquivalenz; für kleine Datensätze gedacht, Cluster vor dem Mergen prüfen.

## Kompatibilität und Sicherheit

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (getestet auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Rechte**: Host-only, zustandslos, schreibgeschützt, kein Netzwerkzugriff; deklariert nur `tools:register`.
- **Weitere Doku**: Siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).

# dsh-audit-stream

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Hash-verketteter JSONL-Audit-Stream für DeepSeek Harness.** Führt ein Append-only-SHA-256-Protokoll mit Integritätsprüfung, Tail-Abruf sowie JSONL- oder einfachem CEF-Export. Unabhängiges Community-Plugin — **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-audit-stream
# oder aus einem lokalen Checkout installieren
dsh plugin --profile <name> add ./packages/dsh-audit-stream
```

Ereignis anhängen und prüfen:

> Nutze `audit_append` für eine Deployment-Freigabe und anschließend `audit_tail`, um die letzten 5 Einträge samt Hash-Kettenprüfung auszugeben.

Plugin entfernen:

```bash
dsh plugin --profile <name> remove dsh-audit-stream
```

## Registrierte Tools

| Tool | Zweck | Zentrale Eingabe / Ausgabe |
| --- | --- | --- |
| `audit_append` | SHA-256-verketteten Eintrag anhängen | Schreibt Ereignis verknüpft mit `prevHash` (64 Nullen als Genesis) |
| `audit_tail` | Letzte Einträge lesen und Kette prüfen | Liefert die letzten N Einträge und Integritätsstatus |
| `audit_export` | Audit-Stream exportieren | Exportiert als JSONL oder einfaches CEF |

## Speicherung und Grenzen

- **Standardpfad**: `.dsh-audit/stream.jsonl` (überschreibbar über `streamPath`).
- **Manipulationserkennung**: jede Zeile verknüpft ihren SHA-256-Hash mit dem Vorgänger, sodass nachträgliche Änderungen auffallen.
- **Hinweis**: **tamper-evident**, nicht manipulationssicher — keine Signatur, kein Remote-Anchoring, kein File-Locking; das Abschneiden am Dateiende bleibt lokal allein unerkannt.

## Kompatibilität und Sicherheitsgrenzen

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Fähigkeiten**: reines Host-only, kein Netzwerk; deklariert `tools:register`, `fs:read` und `fs:write` für `.dsh-audit/`.
- **Weitere Doku**: siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).

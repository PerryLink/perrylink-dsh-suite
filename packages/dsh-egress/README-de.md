# dsh-egress

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin für Domain- und HTTP-Methoden-Egress-Richtlinien mit JSONL-Audit für DeepSeek Harness.** Prüft URL und HTTP-Methode gegen die Workspace-Richtlinie (`allow | deny | ask`) und protokolliert Entscheidungen lokal in JSONL. Ein Richtlinien-Entscheidungswerkzeug, kein Netzwerk-Proxy. Unabhängiges Community-Plugin; **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-egress
# Oder aus einem lokalen Verzeichnis installieren
dsh plugin --profile <name> add ./packages/dsh-egress
```

Beispiel im Chat:

> Prüfe URL und Methode gegen `.dsh-egress/policy.json` mit `egress_check` und fasse aktuelle Entscheidungen mit `egress_audit` zusammen.

Deinstallieren:

```bash
dsh plugin --profile <name> remove dsh-egress
```

## Registrierte Tools

| Tool | Zweck | Wichtige Eingaben / Ausgaben |
| --- | --- | --- |
| `egress_check` | Prüft `{ url, method }` gegen die Richtlinie | Eingaben `{ url, method }`, optional `dryRun`; liefert `allow`/`deny`/`ask`, Regel-IDs und schreibt Audit-Eintrag außer bei `dryRun` |
| `egress_audit` | Fasst das lokale Egress-Audit zusammen | Liest `.dsh-egress/audit.jsonl`; liefert Zählungen je Aktion, Top-Hosts, Methoden und letzte Entscheidungen |

## Richtlinie, Zustand und Grenzen

- **Vorrang**: `deny` > `ask` > `allow` > `default`; `*.example.org` gilt für `example.org` und jede Subdomain.
- **Zustandsdateien**: `.dsh-egress/policy.json` und `.dsh-egress/audit.jsonl`.
- **Geltungsbereich**: Fängt **keinen** Shell-Subprozess-Traffic, kein DNS und keine Modellanbieter-Anfragen ab; Durchsetzung erfordert den Aufruf von `egress_check` vor dem Abruf.

## Kompatibilität und Sicherheit

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (getestet auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Rechte**: Host-only, kein Netzwerkzugriff; deklariert `tools:register`, `fs:read` und `fs:write`.
- **Weitere Doku**: Siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).

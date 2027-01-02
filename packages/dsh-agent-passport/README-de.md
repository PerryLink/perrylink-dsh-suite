# dsh-agent-passport

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Agenten-Identitätsregister und Autorisierungs-Audit-Plugin für DeepSeek Harness.** Registriert Scopes, Tool-Allowlists (`*` und Platzhalter wie `db_*`) sowie Ablaufzeiten pro Agent und protokolliert jede Prüfung im JSONL-Audit-Log. Unabhängiges Community-Plugin — **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-agent-passport
# oder aus einem lokalen Checkout installieren
dsh plugin --profile <name> add ./packages/dsh-agent-passport
```

Identität binden und prüfen:

> Nutze `identity_bind`, um `analyst-bot` mit Read-only-Scope und `db_*`-Allowlist zu registrieren, und prüfe `db_query` per `identity_check`.

Plugin entfernen:

```bash
dsh plugin --profile <name> remove dsh-agent-passport
```

## Registrierte Tools

| Tool | Zweck | Zentrale Eingabe / Ausgabe |
| --- | --- | --- |
| `identity_bind` | Agenten-Identität anlegen oder aktualisieren | Bindet Agenten-ID, Scopes, Allowlist (`*`, `db_*`) und Ablaufzeit |
| `identity_check` | Tool-Autorisierung prüfen | Liefert `allow` / `deny` / `expired` und hängt Audit-Eintrag an |
| `identity_list` | Registrierte Identitäten auflisten | Liefert registrierte Agenten und Statusübersicht |

## Zustandsdateien und Grenzen

- **Lokale Speicherung**: Register in `.dsh-identity/registry.json`, Audit-Log in `.dsh-identity/audit.jsonl`.
- **Platzhalter**: unterstützt `*` sowie Präfix-/Suffix-Muster (`db_*`); abgelaufene Einträge ergeben automatisch `expired`.
- **Hinweis**: rein **beratende** Prüfung — keine Verschlüsselung, Signatur oder Hash-Kette; vertraut der lokalen Systemuhr.

## Kompatibilität und Sicherheitsgrenzen

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Fähigkeiten**: reines Host-only, kein Netzwerk; deklariert `tools:register`, `fs:read` und `fs:write` für `.dsh-identity/`.
- **Weitere Doku**: siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).

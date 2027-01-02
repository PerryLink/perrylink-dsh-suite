# dsh-tenant

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Logisches Mandanten-Richtlinien- und Audit-Plugin für DSH (DeepSeek Shell) zur Verwaltung von Mandanten-Agenten-Bindungen, Prüfung der Workspace-Pfadgrenzen und Auswertung von Audit-Nutzungsdaten.

> **Unabhängigkeitshinweis**: Unabhängiges Community-Projekt von PerryLink, nicht verbunden mit DeepSeek oder dem offiziellen DSH-Team.

## Kernfunktionen

- **Agenten binden (`tenant_bind`)**: Bindet `{ tenantId, agentId }` in `.dsh-tenant/registry.json` und hängt einen Audit-Eintrag an; idempotent für dasselbe Paar und lehnt anderweitig gebundene Agenten, unbekannte Mandanten oder volle `maxAgents`-Kontingente ab.
- **Zugriff prüfen (`tenant_check`)**: Bewertet `{ tenantId, agentId, resource }` und liefert `allow` oder `deny` samt Code und Begründung nach Prüfung von Mandant, Bindung und `workspaceRoot`-Zugehörigkeit; protokolliert im Audit, sofern nicht `dryRun: true`.
- **Mandanten und Nutzung auflisten (`tenant_list`)**: Zeigt Tarif, Workspace-Wurzel, Grenzen (`maxAgents`, `maxTokensPerDay`, `0` = unbegrenzt), gebundene Agenten sowie aggregierte Nutzung aus `.dsh-tenant/audit.jsonl` (`maxAgents` wird beim Binden erzwungen, `maxTokensPerDay` nur berichtet).

## Installation und Konfiguration

```bash
dsh plugin --profile <name> add dsh-tenant
# Oder aus einem lokalen Monorepo-Klon
dsh plugin --profile <name> add ./packages/dsh-tenant
```

Berechtigungen: `tools:register`, `fs:read`, `fs:write`. Kompatibilität: DSH `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Anwendungsbeispiele

```json
{
  "tool": "tenant_check",
  "arguments": {
    "tenantId": "acme",
    "agentId": "agent-1",
    "resource": "/srv/tenants/acme/reports/q1.json",
    "dryRun": false
  }
}
```

Binden Sie Agenten mit `tenant_bind`, prüfen Sie Zugriffe mit `tenant_check` und werten Sie Quoten über `tenant_list` aus.

## Lokaler Speicher und Grenzen

- **Speicher**: Standardmäßig `.dsh-tenant/registry.json` und `.dsh-tenant/audit.jsonl`, überschreibbar über `registryPath` und `auditPath`.
- **Grenzen**: Rein logische Richtlinienschicht; legt keine OS-Benutzer an und erzwingt keine OS-/Dateisystemrechte; `agentId` ist selbst angegeben und unauthentifiziert; Pfadprüfung normalisiert Zeichenketten ohne Symlinks oder Windows-Kurznamen aufzulösen und unterscheidet Groß-/Kleinschreibung; kein prozessübergreifendes Locking.

## Dokumentation und Lizenz

- Technische Details: `docs/DETAIL.md`
- Marktunterlagen: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Lizenz: Apache-2.0

# dsh-workflow-pack

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Schreibgeschütztes Planungs- und Validierungs-Plugin für Workflow-Vorlagen in DSH (DeepSeek Shell), das mitgelieferte oder eigene JSON-Vorlagen auflistet, geschichtete topologische Pläne erstellt und Abhängigkeitszyklen sowie ungültige Schritte erkennt.

> **Unabhängigkeitshinweis**: Unabhängiges Community-Projekt von PerryLink, nicht verbunden mit DeepSeek oder dem offiziellen DSH-Team.

## Kernfunktionen

- **Vorlagen auflisten (`workflow_pack_list`)**: Listet Vorlagen aus dem schreibgeschützten Paketverzeichnis `templates/` oder einem eigenen `templatesDir` samt Schrittzahl und Gültigkeit.
- **Schichtpläne erstellen (`workflow_plan`)**: Lädt `{ id, name, steps: [{ id, title, dependsOn, inputs }] }` per `templateId`, `templatePath` oder Inline-`template`, gruppiert unabhängige Schritte in parallele Schichten und gibt geordnete Schichten, Gesamtreihenfolge, Zyklen und blockierte Schritte zurück.
- **Struktur prüfen (`workflow_validate`)**: Meldet doppelte Schritt-IDs, unbekannte Abhängigkeiten und Zyklen; ungültige Vorlagen werden nur gemeldet und niemals ausgeführt.

## Installation und Konfiguration

```bash
dsh plugin --profile <name> add dsh-workflow-pack
# Oder aus einem lokalen Monorepo-Klon
dsh plugin --profile <name> add ./packages/dsh-workflow-pack
```

Berechtigungen: `tools:register`. Kompatibilität: DSH `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Anwendungsbeispiele

```json
{
  "tool": "workflow_plan",
  "arguments": {
    "templateId": "release-check"
  }
}
```

Prüfen Sie verfügbare Vorlagen mit `workflow_pack_list`, validieren Sie eigene Entwürfe mit `workflow_validate` und erzeugen Sie Schichtpläne per `workflow_plan`.

## Vorlagen und Grenzen

- **Schreibgeschützte Vorlagen**: Mitgelieferte JSON-Vorlagen liegen schreibgeschützt in `templates/`; das Plugin schreibt nichts auf die Festplatte.
- **Grenzen**: Statisches Planungs- und Prüfwerkzeug, keine Ausführungs-Engine; führt keine Schritte aus, plant keine Jobs, wiederholt keine Fehlschläge, erzwingt keine Compliance, repariert keine Zyklen und schätzt weder Dauer, Kosten noch Ressourcenkonflikte.

## Dokumentation und Lizenz

- Technische Details: `docs/DETAIL.md`
- Marktunterlagen: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Lizenz: Apache-2.0

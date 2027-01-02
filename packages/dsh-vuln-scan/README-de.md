# dsh-vuln-scan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Vollständig offline arbeitendes, schreibgeschütztes Plugin für DSH (DeepSeek Shell), das explizit übergebene Abhängigkeitslisten gegen eine lokale JSON-Hinweisdatenbank abgleicht und Treffer nach Schweregrad zusammenfasst.

> **Unabhängigkeitshinweis**: Unabhängiges Community-Projekt von PerryLink, nicht verbunden mit DeepSeek oder dem offiziellen DSH-Team.

## Kernfunktionen

- **Offline-Abgleich (`vuln_scan`)**: Prüft Inline-`deps` oder `depsPath` gegen `.dsh-vuln/advisories.json` (oder `dbPath`) und liefert Treffer, Schweregrad-Zählungen, höchsten Schweregrad sowie Pakete mit den meisten Hinweisen.
- **Hinweisdatenbank prüfen (`vuln_db`)**: Listet lokale Hinweise optional nach exaktem Paketnamen und `limit`.
- **Flexible Eingaben und einfache Vergleiche**: Akzeptiert `[{ name, version }]`, `["name@version"]`, `{ dependencies, devDependencies, optionalDependencies }` oder einfache Name-Version-Maps; unterstützt `*`, exakte Versionen sowie `<=`, `>=`, `<`, `>`, `=` (numerischer Segmentvergleich).

## Installation und Konfiguration

```bash
dsh plugin --profile <name> add dsh-vuln-scan
# Oder aus einem lokalen Monorepo-Klon
dsh plugin --profile <name> add ./packages/dsh-vuln-scan
```

Berechtigungen: `tools:register`. Kompatibilität: DSH `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Anwendungsbeispiele

```json
{
  "tool": "vuln_scan",
  "arguments": {
    "depsPath": "package.json",
    "dbPath": ".dsh-vuln/advisories.json"
  }
}
```

Prüfen Sie lokale Regeln zunächst mit `vuln_db` und führen Sie anschließend `vuln_scan` offline aus.

## Eingaben und Grenzen

- **Schreibgeschützte optionale DB**: Liest standardmäßig `.dsh-vuln/advisories.json` (fehlt die Datei, gilt sie ohne Fehler als leere DB mit 0 Treffern) und schreibt nichts auf die Festplatte.
- **Grenzen**: Komplett offline (lädt niemals OSV-/npm-Feeds); interpretiert weder `~`, `^`, `||` noch npm-Bereichssätze; löst keine transitiven Abhängigkeiten, Lockfiles, Peer-Deps oder Aliase auf und prüft nicht die Richtigkeit der Hinweise; kein Ersatz für `npm audit` oder OSV-Scanner.

## Dokumentation und Lizenz

- Technische Details: `docs/DETAIL.md`
- Marktunterlagen: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Lizenz: Apache-2.0

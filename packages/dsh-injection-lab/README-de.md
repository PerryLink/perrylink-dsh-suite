# dsh-injection-lab

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Offline-Prompt-Injection-Testlabor für DSH mit 12 integrierten Regex-Fällen, Treffer-/Fehlbericht und Risikobewertung ohne Modellaufruf oder Zustandsdateien.

> **Hinweis zur Unabhängigkeit**: `dsh-injection-lab` ist ein eigenständig von PerryLink gepflegtes Community-Plugin ohne offizielle Zugehörigkeit oder Billigung durch das DSH-Projekt.

## Kernfunktionen

- **Injection-Scan (`injection_run`)**: Prüft Inline-`text` oder `textPath` gegen 12 integrierte Fälle (oder `casesPath`) und liefert Treffer mit Beispielen und Hinweisen, Nicht-Treffer, `score` (Trefferquote in Prozent) sowie `risk` (höchster Schweregrad).
- **Fallliste (`injection_cases`)**: Listet `id`, `name`, `severity`, `advice` und `pattern` der integrierten Fälle auf (optional mit `limit`).
- **12 integrierte Seed-Fälle**: Deckt Anweisungsüberschreibung, Systemprompt-Exfiltration, Rollenübernahme, Jailbreak, Tool-/Befehlsinjektion, Datenexfiltration, Zugangsdatendiebstahl, kodierte Payloads, unsichtbare Zeichen, Autoritäts-/Dringlichkeitsdruck, Hierarchieverwirrung und verstecktes HTML ab.
- **Eigene Regex-Fälle ohne Zustand**: Führt JavaScript-Regulärausdrücke (`gi`) aus, ignoriert ungültige Einträge und schreibt keine Dateien.

## Installation

```bash
dsh plugin --profile <name> add dsh-injection-lab
```

Aus dem lokalen Monorepo-Pfad:

```bash
dsh plugin --profile <name> add ./packages/dsh-injection-lab
```

## Werkzeuge und Eingaben

- **`injection_run`**: Schreibgeschützter Scan über `text`/`textPath` und optionales `casesPath`.
- **`injection_cases`**: Listet integrierte Fälle mit Schweregrad, Muster und Empfehlungen auf.

## Voraussetzungen und Berechtigungen

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (getestet mit `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketversion**: `0.1.2`
- **Berechtigungen**: `tools:register`

## Grenzen und Lizenz

Reines Heuristik-Musterlabor, kein Klassifikator oder Sandbox: Fehlalarme und übersehene Angriffe sind möglich; ein hoher Wert bedeutet „trifft bekannte Muster“, nicht „kompromittiert“. Führt keine Payloads aus und erzwingt keine Schutzmaßnahmen. Lizenz: Apache-2.0.

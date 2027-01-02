# dsh-incident

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Registre local d'incidents sur fichier unique et générateur de rapports Markdown avec alias de sévérité et calcul de MTTR pour DSH.

> **Avis de non-affiliation** : `dsh-incident` est un plugin communautaire maintenu indépendamment par PerryLink, sans affiliation ni approbation officielle du projet DSH.

## Fonctionnalités clés

- **Ouverture d'incident (`incident_open`)** : crée un incident avec `title`, `id` optionnel (auto `INC-N`), `severity`, `status`, horodatages, `rootCause`, `timeline` et `actions`.
- **Mise à jour (`incident_update`)** : met à jour par `id`—remplace `status`/`severity`/`rootCause`/horodatages et complète `timeline`/`actions` ; le passage à `resolved` renseigne `resolvedAt`, le quitter l'efface.
- **Rapports Markdown et MTTR (`incident_report`)** : produit un rapport Markdown pour un `id` ou le registre complet avec comptage par sévérité et MTTR, enregistrable via `outPath`.
- **Alias et calcul du MTTR** : normalise `sev1`–`sev4` → `critical`/`high`/`medium`/`low`, `closed`/`fixed` → `resolved`, `triage`/`ack` → `investigating` ; le MTTR est la moyenne de `resolvedAt - startedAt` (repli `detectedAt`) sur les incidents `resolved` aux horodatages valides.

## Installation

```bash
dsh plugin --profile <name> add dsh-incident
```

Depuis le chemin local du monorepo :

```bash
dsh plugin --profile <name> add ./packages/dsh-incident
```

## Outils et fichier d'état

- **`incident_open` / `incident_update` / `incident_report`** : gèrent `.dsh-incident/incidents.json` et exportent des rapports Markdown via `outPath`.

## Prérequis et permissions

- **DSH** : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Version du paquet** : `0.1.2`
- **Permissions** : `tools:register`, `fs:read`, `fs:write`

## Limites et licence

Registre local sur fichier unique sans contrôle de concurrence (des écritures simultanées peuvent s'écraser) ; ne déclenche aucune alerte, ne se synchronise pas avec PagerDuty/Jira et ne normalise pas les fuseaux horaires. Licence Apache-2.0.

# dsh-grant-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Vérificateur sans état de dossiers de demande de subvention pour DSH : contrôle un texte brut et des données budgétaires via des règles configurables de sections, d'expressions régulières et de sommes.

> **Avis de non-affiliation** : `dsh-grant-check` est un plugin communautaire maintenu indépendamment par PerryLink, sans affiliation ni approbation officielle du projet DSH, de la NSFC ou d'aucun organisme financeur.

## Fonctionnalités clés

- **Pré-contrôle (`grant_check`)** : accepte `text`/`textPath`, un budget optionnel `data`/`dataPath` et `checklistPath` ; renvoie `findings` par règle et `summary` (réussies/échouées/ignorées et score).
- **Grille d'exemple incluse (`checklists/nsfc.json`)** : 8 règles non officielles de style NSFC : `NSFC-01` section 立项依据 (≥80 car.), `NSFC-02` section 研究内容 (≥60), `NSFC-03` section 研究基础 (≥40), `NSFC-04` somme budgétaire, `NSFC-05` regex éthique, `NSFC-06` regex calendrier, `NSFC-07` section références, `NSFC-08` regex signature/cachet.
- **3 types de règles** : prend en charge `section` (`aliases`, `minChars`), `regex` (`required`/`forbidden`) et `sum` (`itemsField`, `totalField`, `amountKeys`, `tolerance` ; données absentes ignorées en `no-data`).
- **Sans état** : n'écrit aucun fichier d'état sur le disque.

## Installation

```bash
dsh plugin --profile <name> add dsh-grant-check
```

Depuis le chemin local du monorepo :

```bash
dsh plugin --profile <name> add ./packages/dsh-grant-check
```

## Outils et grilles

- **`grant_check`** : évalue le texte brut du dossier et les données budgétaires optionnelles selon la grille fournie ou personnalisée.
- **`checklists/nsfc.json`** : exemple non officiel embarqué ; passez `checklistPath` pour votre propre grille.

## Prérequis et permissions

- **DSH** : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Version du paquet** : `0.1.2`
- **Permissions** : `tools:register`

## Limites et licence

Simple contrôle lexical avant soumission : pas d'analyse PDF/DOCX, aucune vérification de véracité, cachet ou scan, aucun conseil juridique/financier/officiel, et `100/100` ne garantit pas l'acceptation. Licence Apache-2.0.

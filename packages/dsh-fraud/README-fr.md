# dsh-fraud

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Analyseur heuristique local et sans état d'anomalies de transactions pour DSH, doté de 6 détecteurs intégrés et d'un validateur de règles.

> **Avis de non-affiliation** : `dsh-fraud` est un plugin communautaire maintenu indépendamment par PerryLink, sans affiliation ni approbation officielle du projet DSH.

## Fonctionnalités clés

- **Analyse heuristique (`fraud_scan`)** : accepte `txns` ou `txnsPath` et éventuellement `rules`/`rulesPath` ; renvoie `findings`, un score de triage `score` (0–100), `summary` et la source des règles actives. Les lignes à `amount` non numérique sont ignorées dans `summary.skipped`.
- **6 détecteurs intégrés** : facture en double (même `invoiceId` ou même fournisseur+montant+date), montant rond (entier `>= roundMinAmount`), week-end/jour férié (sam./dim. ou `holidays` `YYYY-MM-DD`), fractionnement (`>= splitMinCount` paiements sous `splitWindowDays`, chacun `< splitThreshold`, total `>= splitThreshold`), fournisseur=employé (correspondance alphanumérique normalisée) et dépassement de seuil (`abs(amount) > overThreshold`, `0` désactive).
- **Inspection et validation (`fraud_rules`)** : `action: "list"` (par défaut) affiche les règles effectives ; `action: "validate"` vérifie un objet de règles et retourne `errors` et `warnings`.
- **Score de triage pondéré** : `critical: 30`, `high: 15`, `medium: 8`, `low: 3`, `info: 0`, plafonné à `100` (aide au triage, pas une probabilité).

## Installation

```bash
dsh plugin --profile <name> add dsh-fraud
```

Depuis le chemin local du monorepo :

```bash
dsh plugin --profile <name> add ./packages/dsh-fraud
```

## Outils et source des règles

- **`fraud_scan`** : n'écrit aucun état ; lit `.dsh-fraud/rules.json` s'il existe, sinon utilise les valeurs par défaut intégrées.
- **`fraud_rules`** : liste les règles en vigueur ou valide des règles personnalisées.

## Prérequis et permissions

- **DSH** : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Version du paquet** : `0.1.2`
- **Permissions** : `tools:register`

## Limites et licence

Heuristiques uniquement : les alertes ne prouvent pas une fraude et ne doivent jamais fonder à elles seules un blocage de paiement ou une action disciplinaire ou juridique. Licence Apache-2.0.

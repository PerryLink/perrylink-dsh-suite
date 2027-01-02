# dsh-tax-reconcile

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin en lecture seule de rapprochement fiscal tripartite pour DSH (DeepSeek Shell) croisant factures, déclarations fiscales et grand livre par numéro de facture (`no`) afin de repérer les omissions et écarts de montant ou de taxe.

> **Avis d'indépendance** : Projet communautaire indépendant maintenu par PerryLink, non affilié à DeepSeek ni à l'équipe officielle de DSH.

## Fonctionnalités principales

- **Rapprochement tripartite (`tax_reconcile`)** : Accepte des tableaux en ligne (`invoices`, `filings`, `ledger`) ou des chemins (`invoicesPath`, `filingsPath`, `ledgerPath`), avec sortie `format: "json" | "csv"`.
- **Rapport d'écarts** : Lit `{ no, date, amount, tax }`, rapproche par `no` en prenant les factures comme référence et retourne `matched`, `missingInFiling`, `missingInLedger`, `amountDiffs` et `taxDiffs` (écarts signés, tolérance par défaut `0.01`).
- **Orphelins et qualité des données** : Compte `orphanFilings`, `orphanLedger`, les enregistrements invalides et les numéros de facture en double.

## Installation et configuration

```bash
dsh plugin --profile <name> add dsh-tax-reconcile
# Ou depuis un clone local du monorepo
dsh plugin --profile <name> add ./packages/dsh-tax-reconcile
```

Autorisations : `tools:register`. Compatibilité : DSH `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Exemples d'utilisation

```json
{
  "tool": "tax_reconcile",
  "arguments": {
    "invoicesPath": ".dsh-tax/invoices.json",
    "filingsPath": ".dsh-tax/filings.json",
    "ledgerPath": ".dsh-tax/ledger.json",
    "format": "json"
  }
}
```

Il est également possible de transmettre des tableaux en ligne ou de demander `format: "csv"` pour une revue tabulaire.

## Entrées et limites

- **Chemins par défaut en lecture seule** : Lit `.dsh-tax/invoices.json`, `.dsh-tax/filings.json` et `.dsh-tax/ledger.json` (tableau brut ou objet avec clé/`records` ; fichier absent traité comme tableau vide) sans rien écrire sur disque.
- **Limites** : Rapprochement uniquement sur `no` (`date` conservé sans comparaison) ; les orphelins sont comptés mais non listés individuellement ; les doublons conservent le premier enregistrement ; nombres simples uniquement sans conversion de devises, règle d'arrondi, calcul de taux ni import PDF/Office ; outil d'aide à la revue et non conseil fiscal.

## Documentation et licence

- Détails techniques : `docs/DETAIL.md`
- Fiches marché : `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licence : Apache-2.0

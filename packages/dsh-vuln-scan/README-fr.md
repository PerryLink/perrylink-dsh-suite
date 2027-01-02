# dsh-vuln-scan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin hors ligne en lecture seule pour DSH (DeepSeek Shell) comparant des listes explicites de dépendances à une base locale d'avis JSON et synthétisant les résultats par gravité.

> **Avis d'indépendance** : Projet communautaire indépendant maintenu par PerryLink, non affilié à DeepSeek ni à l'équipe officielle de DSH.

## Fonctionnalités principales

- **Analyse hors ligne (`vuln_scan`)** : Compare `deps` en ligne ou `depsPath` à `.dsh-vuln/advisories.json` (ou `dbPath`) et renvoie les résultats, comptages par gravité, gravité maximale et paquets les plus touchés.
- **Consultation de la base (`vuln_db`)** : Liste les avis locaux avec filtre exact sur le nom de paquet et `limit`.
- **Entrées flexibles et comparateurs simples** : Accepte `[{ name, version }]`, `["name@version"]`, `{ dependencies, devDependencies, optionalDependencies }` ou une table nom-version ; gère `*`, version exacte et `<=`, `>=`, `<`, `>`, `=` par segments numériques.

## Installation et configuration

```bash
dsh plugin --profile <name> add dsh-vuln-scan
# Ou depuis un clone local du monorepo
dsh plugin --profile <name> add ./packages/dsh-vuln-scan
```

Autorisations : `tools:register`. Compatibilité : DSH `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Exemples d'utilisation

```json
{
  "tool": "vuln_scan",
  "arguments": {
    "depsPath": "package.json",
    "dbPath": ".dsh-vuln/advisories.json"
  }
}
```

Inspectez les règles locales avec `vuln_db`, puis lancez `vuln_scan` pour la correspondance hors ligne.

## Entrées et limites

- **Base optionnelle en lecture seule** : Lit `.dsh-vuln/advisories.json` par défaut (fichier absent traité comme base vide avec 0 résultat sans erreur) sans rien écrire sur disque.
- **Limites** : Entièrement hors ligne (aucun téléchargement OSV/npm) ; n'interprète ni `~`, `^`, `||`, ni plages npm ; ne résout ni dépendances transitives, ni lockfiles, ni peer deps, ni alias, et ne vérifie pas l'exactitude des avis ; ne remplace pas `npm audit` ni OSV-Scanner.

## Documentation et licence

- Détails techniques : `docs/DETAIL.md`
- Fiches marché : `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licence : Apache-2.0

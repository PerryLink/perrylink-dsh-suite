# dsh-compliance-evidence

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de preuves de conformité pour DeepSeek Harness.** Parcourt les journaux locaux `*.jsonl`, les associe aux contrôles SOC 2, ISO 27001 et MLPS, puis génère un dossier haché SHA-256 et un rapport d'écarts. Plugin communautaire indépendant ; **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-compliance-evidence
# Ou installer depuis un dossier local
dsh plugin --profile <name> add ./packages/dsh-compliance-evidence
```

Exemple en conversation :

> Utilise `evidence_collect` sur `./audit-logs` pour créer un pack SHA-256, puis `evidence_gaps` pour lister les contrôles couverts, partiels et manquants.

Désinstaller :

```bash
dsh plugin --profile <name> remove dsh-compliance-evidence
```

## Outils enregistrés

| Outil | Rôle | Entrées / Sorties clés |
| --- | --- | --- |
| `evidence_collect` | Scanne `*.jsonl` et assemble un pack SHA-256 | Entrées `evidenceDir`, optionnels `controlsPath` et `outputPath` ; mappe `type`/`action`/`evidenceType`/`types` sur 8 contrôles initiaux (SOC 2 / ISO 27001 / MLPS) ; renvoie `items` (SHA-256 par ligne), `sha256` du pack, compteurs, `gaps` et `markdown` |
| `evidence_gaps` | Analyse les écarts de couverture des contrôles | Entrées `evidencePath` et optionnel `controlsPath` ; renvoie les contrôles couverts, partiels et manquants |

## Règles, état et limites

- **Contrôles et écriture** : Chemin suggéré pour vos contrôles : `.dsh-compliance-evidence/controls.json`. Aucun fichier écrit sans `outputPath`.
- **Contrôles d'exemple** : Inclut 8 contrôles de départ exigeant tous les `evidenceTypes` ; remplacez-les par votre référentiel interne.
- **Périmètre** : Organisateur local de preuves uniquement — **ne constitue pas** une certification ou un avis d'audit ; pas de signature numérique, TSA ni rétention.

## Compatibilité et sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et permissions** : Host-only, aucun appel réseau ; déclare `tools:register`, `fs:read` et `fs:write`.
- **Documentation** : Voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).

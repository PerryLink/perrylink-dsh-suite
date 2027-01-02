# dsh-sandbox-attest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Attestation de configuration de sandbox avec JSON canonique, empreintes SHA-256, hachage d'environnement et détection de dérive. Plugin communautaire tiers de PerryLink ; non affilié au projet officiel DSH.

- **Version** : `0.1.3`
- **Compatibilité** : DSH `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacités** : `tools:register`, `fs:read`, `fs:write`
- **Licence** : Apache-2.0

## Pourquoi ce plugin

Lors de l'audit de sandboxes d'agents sur plusieurs environnements, il est utile d'enregistrer un instantané déterministe de la politique déclarée et de repérer les dérives sans stocker de variables d'environnement en clair. `dsh-sandbox-attest` normalise la configuration, calcule son empreinte SHA-256 canonique et compare six champs de premier niveau.

## Capacités et outils

| Outil | Objectif | Entrées et sorties clés |
| --- | --- | --- |
| `sandbox_attest` | Produit une attestation normalisée et son empreinte SHA-256 | Accepte `config` en ligne ou `configPath` et `outPath` optionnel ; retourne `attestation`, JSON canonique, `hash` SHA-256 et avertissements ; écrit `{ attestation, canonical, hash }` si `outPath` est fourni |
| `sandbox_drift` | Compare un instantané de référence et l'instantané courant | Accepte `baseline`/`baselinePath` et `current`/`currentPath` (attestation brute ou enveloppe) ; retourne les champs modifiés (`sandboxMode`, `network`, `filesystem`, `allowedTools`, `deniedTools`, `envHash`), valeurs avant/après et validité |

Normalisation : `network` et `filesystem` acceptent des formes abrégées et sont normalisés en `mode` + listes triées ; `allowedTools` et `deniedTools` sont dédupliqués et triés ; `envHash` vaut `sha256(JSON canonique de config.env)` sans jamais stocker le `env` brut.

## Installation et configuration

```bash
dsh plugin --profile <name> add dsh-sandbox-attest
```

Ou installez depuis le répertoire local du monorepo :

```bash
dsh plugin --profile <name> add ./packages/dsh-sandbox-attest
```

## Démarrage rapide et configuration

1. **Créer une attestation de référence** : appelez `sandbox_attest` avec `config` (ou `configPath`) et un `outPath` optionnel (par exemple `.dsh-sandbox-attest/attestation.json`).
2. **Détecter la dérive** : appelez `sandbox_drift` avec la référence et l'instantané courant pour examiner les champs modifiés.

Aucun chemin n'est figé ; l'écriture n'a lieu que si `outPath` est fourni.

## Limites, sécurité et documentation

- **Suivi déclaratif, non contraignant** : ne démarre, n'inspecte ni ne modifie un sandbox actif et ne lit pas l'environnement réel du processus ; un instantané erroné produit tout de même une attestation valide en forme.
- **Limites de comparaison et de confiance** : compare uniquement six champs racines (sans diff imbriqué clé par clé) et n'inclut ni signature numérique, ni PKI, ni stockage infalsifiable.
- **Documentation complémentaire** : voir [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) et [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

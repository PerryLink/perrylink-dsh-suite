# dsh-mcp-broker

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de registre local consultatif de baux (leases) MCP pour émettre, révoquer et lister des accès temporaires (version `0.1.3`).

> Plugin tiers indépendant (maintenu par `perrylink`). Non affilié ni approuvé par le projet principal DSH ni par un fournisseur de gestionnaire de secrets.

## Fonctionnalités

`dsh-mcp-broker` gère un registre local `.dsh-mcp/leases.json` et expose trois outils (et exporte la fonction pure `validateLease(broker, { id, server?, scopes? })` depuis `lib/logic.js`) :

- `mcp_broker_issue` : ajoute `{ server, scopes, ttlSeconds?, id? }` ; TTL par défaut `900s` borné à `1–86400s`, déduplique `scopes` et `*` couvre tout scope.
- `mcp_broker_revoke` : marque le bail comme `revoked` (idempotent).
- `mcp_broker_list` : liste les baux avec statut effectif `active | revoked | expired`, filtres `server`/`status` et compteurs ; `expiresAt` absent ou invalide vaut `expired` et tout statut inconnu échoue en mode fermé (`revoked`).

## Installation et prérequis

```bash
dsh plugin --profile <name> add dsh-mcp-broker
```

Ou depuis le monorepo par chemin local :

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-broker
```

- DSH : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- Node.js : `^24.22.3 || >=26.13.1`
- Capacités : `tools:register`, `fs:read`, `fs:write`

## Démarrage rapide

1. Émettez un bail local avec `mcp_broker_issue`.
2. Consultez les baux actifs, expirés et révoqués via `mcp_broker_list`.
3. Révoquez de manière idempotente via `mcp_broker_revoke`.

## Limites

- Registre local purement consultatif ; aucune connexion à Vault, 1Password ou un coffre de secrets.
- Ne génère ni ne stocke de jetons/identifiants, sans signature cryptographique, détection d'altération, révocation centrale ni filtrage du trafic MCP.

## Documentation et licence

- [Référence détaillée](docs/DETAIL.md) · [Présentation marché (EN)](docs/MARKET-en.md) · [Présentation marché (ZH)](docs/MARKET-zh.md) · [Scénario de captures](docs/SCREENSHOT-STORYBOARD.md)
- Licence : Apache-2.0 ([LICENSE](LICENSE))

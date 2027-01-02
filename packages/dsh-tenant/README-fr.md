# dsh-tenant

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin logique de politique multi-locataire et d'audit pour DSH (DeepSeek Shell) gérant les liaisons locataire-agent, le contrôle de confinement de chemin d'espace de travail et la synthèse d'audit.

> **Avis d'indépendance** : Projet communautaire indépendant maintenu par PerryLink, non affilié à DeepSeek ni à l'équipe officielle de DSH.

## Fonctionnalités principales

- **Lier un agent (`tenant_bind`)** : Associe `{ tenantId, agentId }` dans `.dsh-tenant/registry.json` et journalise l'audit ; idempotent pour la même paire et refuse un agent lié ailleurs, un locataire inexistant ou la limite `maxAgents` atteinte.
- **Vérifier l'accès (`tenant_check`)** : Évalue `{ tenantId, agentId, resource }` et retourne `allow` ou `deny` avec code et motif après contrôle du locataire, de la liaison et du confinement dans `workspaceRoot` ; journalise sauf si `dryRun: true`.
- **Lister locataires et usage (`tenant_list`)** : Affiche offre, racine d'espace de travail, limites (`maxAgents`, `maxTokensPerDay`, `0` = illimité), nombre d'agents liés et usage agrégé depuis `.dsh-tenant/audit.jsonl` (`maxAgents` appliqué lors de la liaison ; `maxTokensPerDay` informatif uniquement).

## Installation et configuration

```bash
dsh plugin --profile <name> add dsh-tenant
# Ou depuis un clone local du monorepo
dsh plugin --profile <name> add ./packages/dsh-tenant
```

Autorisations : `tools:register`, `fs:read`, `fs:write`. Compatibilité : DSH `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Exemples d'utilisation

```json
{
  "tool": "tenant_check",
  "arguments": {
    "tenantId": "acme",
    "agentId": "agent-1",
    "resource": "/srv/tenants/acme/reports/q1.json",
    "dryRun": false
  }
}
```

Effectuez la liaison via `tenant_bind`, contrôlez l'accès via `tenant_check` puis consultez l'état global via `tenant_list`.

## Stockage local et limites

- **Stockage** : Lit et écrit `.dsh-tenant/registry.json` et `.dsh-tenant/audit.jsonl` par défaut (surchargeables via `registryPath` / `auditPath`).
- **Limites** : Couche de politique logique uniquement ; ne crée pas d'utilisateurs OS et n'applique aucune permission système ou fichier ; `agentId` est auto-déclaré sans authentification ; la vérification de chemin normalise les chaînes sans résoudre les liens symboliques ni les noms courts Windows et reste sensible à la casse ; aucun verrou inter-processus.

## Documentation et licence

- Détails techniques : `docs/DETAIL.md`
- Fiches marché : `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licence : Apache-2.0

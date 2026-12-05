# Publishing

This repository publishes with **npm OIDC trusted publishing** from GitHub Actions. Do not use a long-lived npm token for direct publishing.

## One-time setup

1. Push this repository to GitHub.
2. For each package on npmjs.com: **Package → Settings → Trusted publishing → GitHub Actions**:
   - Organization/user: `PerryLink`
   - Repository: the repository you pushed
   - Workflow filename: `publish.yml`
   - Environment: blank
3. If npm requires a package to exist before configuring a trusted publisher, publish one `0.0.1` placeholder with a fresh granular token that has publish rights, then switch to OIDC.

## Publish one package

Run **Actions → publish → Run workflow**, choose the package directory. The workflow runs:

```sh
npm publish --provenance --access public
```

with `permissions.id-token: write`. Do not set `NODE_AUTH_TOKEN`.

## Before publishing

```sh
npm run sync
npm run check
npm test
DSH_TOOLS_ENTRY=/path/to/@deepseek-ai/dsh-tools npm run smoke
```

Also run `npm pack --dry-run` in the package and confirm `LICENSE`, `locale`, `icon.svg`, `docs/DETAIL.md`, `cordis.patch.yml`, and `lib/` are included.

## Name reservations

If you are not publishing immediately, reserve the names you care about with `0.0.1` placeholders. Start with `dsh-egress`, `dsh-check-engine`, `dsh-run-trace`, `dsh-data-contract`, and `dsh-claim-review`.

## Scope

`@perrylink/dsh-mcp-gateway` is scoped; all other packages are unscoped. Use `--access public` for both.

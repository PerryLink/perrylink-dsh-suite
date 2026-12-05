# Publishing

Publishing is **tag-driven** and uses npm **OIDC trusted publishing** from GitHub Actions. A long-lived npm token is used only for the first publish of a package, because npm cannot configure a trusted publisher for a package that does not exist yet.

## First publish (bootstrap)

For each package in the first wave (or a single package):

```sh
cd packages/<package>
npm publish --access public --registry=https://registry.npmjs.org --ignore-scripts
```

This creates the package and its first version. The local npm default registry is a mirror; always pass `--registry=https://registry.npmjs.org`.

Then configure the trusted publisher on npmjs.com:

- Organization/user: `PerryLink`
- Repository: `perrylink-dsh-suite`
- Workflow filename: `release.yml`
- Environment: `npm-publish`

Or use `npm trust` after the package exists:

```sh
npm trust github <package> \
  --file release.yml \
  --repo PerryLink/perrylink-dsh-suite \
  --env npm-publish \
  --allow-publish -y
```

`npm trust` requires a 2FA confirmation. A trust configuration that is not used by a publish within about two days can expire; create it when the next release is ready.

## Tag releases

| Tag | Effect |
|---|---|
| `v0.1.0` | Publish every package at `0.1.0` (all 59 must match) |
| `dsh-egress@0.1.0` | Publish one package |
| `@perrylink/dsh-mcp-gateway@0.1.0` | Publish the scoped package |

The `release` workflow validates the tag against every selected package, then runs a matrix publish with `npm publish --provenance --access public --ignore-scripts` and `permissions: id-token: write`, under the `npm-publish` environment.

A manual run is available: **Actions → release → Run workflow**, with one package name or directory.

## Order

Do not publish all 59 at once. See [`RELEASES.md`](RELEASES.md): 5 → 8 → 15 → 31 over about six weeks. First wave: `dsh-egress`, `dsh-check-engine`, `dsh-run-trace`, `dsh-data-contract`, `dsh-plugin-sbom`.

## Before publishing

```sh
npm run verify
npm run index
npm run check
```

`npm run check` validates metadata and the index. CI runs check, test on Node 22/24, and `npm pack --workspaces --dry-run`.

## Scope

`@perrylink/dsh-mcp-gateway` is scoped; the other 58 packages are unscoped `dsh-*`. Both publish with `--access public`.

## What provenance does and does not prove

`--provenance` binds a published tarball to this repository, commit, and workflow. It does not audit the code or prove the absence of malicious behavior. Keep 2FA on the npm account and review dependency/action changes.

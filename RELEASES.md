# Releases

## Version train

All packages share one version. `v0.1.0` means all 59 packages at `0.1.0`; `v0.2.0` means all 59 at `0.2.0`. This keeps one support matrix, one tag, and one release note. A single package can be re-published with a `<package>@<version>` tag.

## Tags

| Tag | Effect |
|---|---|
| `v0.1.0` | Publish every package whose `package.json` is `0.1.0` |
| `dsh-egress@0.1.0` | Publish only `dsh-egress` |
| `@perrylink/dsh-mcp-gateway@0.1.0` | Publish only the scoped gateway |

The release workflow validates that the tag version matches every selected package before it starts publishing.

## First publish (bootstrap)

npm does not allow a trusted publisher to be configured for a package that does not exist. For every package, the first version must be published with a temporary credential:

1. Publish a placeholder once, from the package directory:

```sh
npm publish --access public --registry=https://registry.npmjs.org
```

2. Configure the trusted publisher on npmjs.com (or with `npm trust`), then publish the real version through the GitHub Actions `release` workflow.

The local npm default registry is a mirror; always pass `--registry=https://registry.npmjs.org` for publish commands.

## Waves

Do not publish all 59 at once.

| Wave | Count | Packages |
|---|---:|---|
| 0 | 5 | `dsh-egress`, `dsh-check-engine`, `dsh-run-trace`, `dsh-data-contract`, `dsh-plugin-sbom` |
| 1 | 8 | audit/identity/review/cost/context/workspace/certify/mcp-policy |
| 2 | 15 | data/privacy/security horizontal packages |
| 3 | 31 | vertical/regulated packages |

After all packages exist, configure trusted publishing for the remaining packages (npm allows batching with `npm trust`), then use `v0.2.0` to switch fully to OIDC.

## Verify

```sh
npm run verify
npm run index
npm run check
```

`npm run check` includes metadata and index validation. `ci.yml` runs check, test (Node 22/24), and `npm pack --workspaces --dry-run`.

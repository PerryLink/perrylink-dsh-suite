# Suite status

Independent community project — **not affiliated with DeepSeek**.

## Verification

| Check | Result |
|---|---|
| Packages | **59** |
| Tools | **129** |
| Tests | **598 / 598** |
| `npm run check` | 59 packages, 129 tools — manifests, patch, locale, icon, README, DETAIL, LICENSE |
| `npm run smoke` | 129 tools registered with the real `@deepseek-ai/dsh-tools` `defineTool` |
| `npm pack --dry-run` | all packages pack (11–13 files each) |
| Host | DSH `>=0.2.3-0 <0.3.0`, Node `^22.19.0 || >=24.0.0` |

## What is implemented

Each package is a Host-only bundle with:

- `index.js` — `defineTool` registration and file I/O;
- `lib/logic.js` — pure logic, testable with `node --test` without DSH;
- `cordis.patch.yml` — one Loader row;
- `locale/en.json`, `locale/zh.json` — title and description;
- `icon.svg`, `README.md`, `docs/DETAIL.md`, `LICENSE`.

## What is not implemented

- No Web UI; every package is tool-first.
- No transparent network proxy; `dsh-egress` is a policy decision + audit tool.
- No live MES/EMR/ERP/HR integrations; the relevant packages are offline validators.
- No signing/remote anchoring for audit data; `dsh-audit-stream` is a hash-chained JSONL.
- No legal, medical, tax, insurance, audit, or compliance conclusions; rules and checklists are prompts for human review.

## Publish status

**Not published to npm.** Local npm authentication is unavailable (401); the intended path is GitHub Actions **OIDC trusted publishing**. See [`PUBLISH.md`](PUBLISH.md).

## Security

See [`SECURITY.md`](SECURITY.md). Packages that write local state default to `.dsh-*/` paths; no package makes outbound network requests.

## License

Apache-2.0.

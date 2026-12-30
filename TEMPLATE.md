# Package template (read this first)

Every package is a **Host-only DSH bundle** with no build step and no runtime dependencies beyond packages shipped with DSH.

## Layout

```
packages/<dir>/
  package.json
  cordis.patch.yml
  index.js              # DSH Host plugin; imports defineTool
  lib/logic.js          # pure logic; NO @deepseek-ai imports
  lib/util.js           # synced from _shared/util.js; do not edit by hand
  test/logic.test.js    # node:test; imports ../lib/logic.js only
  locale/en.json
  locale/zh.json
  icon.svg
  README.md
  docs/DETAIL.md
  LICENSE               # synced from _shared/LICENSE
```

Reference implementations: `packages/dsh-egress` and `packages/dsh-check-engine`.

## package.json

```json
{
  "name": "<npm-name>",
  "version": "0.1.0",
  "description": "<one sentence>",
  "type": "module",
  "main": "./index.js",
  "exports": {
    ".": "./index.js",
    "./locale/*.json": "./locale/*.json",
    "./icon": "./icon.svg",
    "./package.json": "./package.json"
  },
  "files": ["index.js", "lib", "cordis.patch.yml", "locale/*.json", "docs", "icon.svg", "README.md", "LICENSE"],
  "dsh": {
    "manifestVersion": 1,
    "bundle": { "patch": "./cordis.patch.yml" },
    "capabilities": []
  },
  "engines": { "dsh": ">=0.2.3-0 <0.3.0", "node": "^22.19.0 || >=24.0.0" },
  "license": "Apache-2.0",
  "keywords": ["dsh-plugin", "deepseek-harness", "<domain>"]
}
```

Use the exact npm package name in `name`; keep the package directory name matching it.

## cordis.patch.yml

```yaml
- insert:
    - id: <npm-name>
      name: <npm-name>
      config: {}
```

## index.js

```js
import { defineTool } from '@deepseek-ai/dsh-tools'
import { readJson, writeJson, appendJsonl, readJsonl, resolveMaybe } from './lib/util.js'
import { pureFunction } from './lib/logic.js'

export const name = '<npm-name>'
export const inject = ['tools']

const DEFAULT_STATE = '.dsh-<short>/state.json'

export function apply(ctx) {
  if (ctx.fiber?.isDisposed || ctx.fiber?.signal?.aborted) return
  ctx.effect(() => ctx.tools.register(defineTool({
    name: '<unique_tool_name>',
    description: '<what it does and returns; <=180 chars; do not describe internals>',
    isConcurrencySafe: () => true, // set only for pure/read-only tools; never async
    parameters: {
      path: { type: 'string', description: 'State file; defaults to .dsh-<short>/state.json.' },
      limit: { type: 'integer', description: 'Max records; defaults to 20.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          items: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                summary: { type: 'string', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{ type: 'text', text: `<short summary: ${value.total} items>` }],
    },
    async execute(args) {
      const file = resolveMaybe(process.cwd(), args?.path ?? DEFAULT_STATE)
      // read/write with util helpers (use withScopedAbort for combined signals)
      return { total: 0, items: [] }
    },
    presentCall: (args) => ({ card: 'generic', title: '<human title>', kind: 'other', rawInput: args }),
  })), `${name}: <unique_tool_name>`)
}
```

Rules:

- `parameters` and `output.schema` are **field maps** (not full JSON Schema). Put `required: true` on required fields. `defineTool` converts them.
- `execute` returns plain JSON. Do not return `ContentBlock`s; `output.render` does that.
- Use only Node built-ins plus `./lib/util.js` and `./lib/logic.js` inside `execute`.
- Tool names must be unique across the suite; use a domain prefix (`trace_`, `evidence_`, `identity_`, `review_`, `audit_`, `atlas_`, `cost_`, `grant_`, `obligation_`, `tax_`, `mcp_`, `certify_`).
- Put every tunable path in a parameter; do not hardcode user paths.

## lib/logic.js

- Pure functions only. No `@deepseek-ai/*` imports, no `process.cwd()`.
- Export small functions with explicit inputs/outputs so tests are deterministic.
- Handle malformed input defensively; do not throw for expected bad data.

## tests

- Use `node:test` and `node:assert/strict`.
- Import `../lib/logic.js` only.
- Cover the happy path, one malformed input, and one edge case per function.
- 6–10 tests per package is enough.

## locale

`locale/en.json`:

```json
{ "meta": { "title": "<Title Case>", "description": "<one sentence>" } }
```

`locale/zh.json` with the same keys in Chinese.

## icon.svg

A 64×64 SVG with `role="img"` and `aria-label`; simple geometric shapes; no external references.

## README.md

Required sections: title, `Independent community plugin ... Not affiliated with DeepSeek.`, what it does, tools, state files, install, limitation, test command.

## docs/DETAIL.md

Short: implemented, not implemented, files.

## After creating a package

From `04-build/dsh-suite-2026-12-05/`:

```sh
node scripts/sync-shared.mjs
node --check packages/<dir>/index.js
node --test packages/<dir>/test/*.test.js
```

Do not run `npm install`, `npm publish`, `git`, `dsh plugin add`, or any profile change.

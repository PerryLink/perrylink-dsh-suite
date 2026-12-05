# DSH plugin index

This directory holds the generated index for the suite. The canonical file is [`../index.json`](../index.json).

## Add it in DSH

1. Open **Plugins → Experimental plugins → Custom plugin indexes**.
2. Choose **Add index source**.
3. Paste:

```
https://raw.githubusercontent.com/PerryLink/perrylink-dsh-suite/main/index.json
```

4. Open **Discover**, pick a plugin, and confirm its source.

The index lists 59 plugins as **git sources** at a pinned commit, each under `packages/<name>`. Icons are inlined as `data:` URLs, so no separate icon requests are needed.

## Regenerate

```sh
npm run index
npm run check
```

`npm run check` validates that every package appears exactly once, every `source.path` exists, every `source.commit` is a 40-hex SHA, and every `homepage` deep-links to its package directory.

## After npm publishing

Once packages are on npm, switch each version's `source` from `git` to `{ "type": "npm" }` in `scripts/gen-index.mjs`; the rest of the entry stays the same. Until then, the git source lets users install without npm.

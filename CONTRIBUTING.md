# Contributing

## Development

```sh
npm run sync
npm run check
npm test
DSH_TOOLS_ENTRY=/path/to/@deepseek-ai/dsh-tools npm run smoke
```

## Adding a package

Use `TEMPLATE.md`. Every package needs `package.json`, `cordis.patch.yml`, `index.js`, `lib/logic.js`, `test/logic.test.js`, `locale/en.json`, `locale/zh.json`, `icon.svg`, `README.md`, `docs/DETAIL.md`, and `LICENSE`.

## Rules

- Host-only; no build step.
- Pure logic in `lib/logic.js`; no DSH imports there.
- Tool names are unique and prefixed by domain.
- README states "not affiliated with DeepSeek" and a limitation.
- Do not commit secrets, session logs, or customer data.

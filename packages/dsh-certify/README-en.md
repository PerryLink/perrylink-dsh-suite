# dsh-certify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Static plugin packaging scorecard for DeepSeek Harness.** Evaluates a local plugin directory across 7 weighted checks and returns a 0–100 score, letter grade (A≥90, B≥80, C≥70, D≥60, F<60), and findings. Independent community plugin — **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-certify
# or install from a local checkout
dsh plugin --profile <name> add ./packages/dsh-certify
```

Score a local plugin directory in conversation:

> Use `certify_plugin` on `./packages/dsh-8d` and report the weighted breakdown, grade, and findings.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-certify
```

## Registered Tools

| Tool | Purpose | Core Input / Output |
| --- | --- | --- |
| `certify_plugin` | Run static packaging scorecard on a plugin | Accepts `pluginDir`; returns 0–100 score, grade (A–F), 7 weighted checks, and `findings` |

## Scoring & Boundaries

- **7 weighted checks (100 points)**: `package.json` (25), `README` (15), `LICENSE` (10), tests (15), icon (10), `locale` (10), and `cordis.patch.yml` (15).
- **Grades**: A (≥90), B (≥80), C (≥70), D (≥60), F (<60).
- **Scope notice**: static **packaging scorecard** only — executes no code, skips symlink traversal, and is **not** a security audit or malware scan.

## Compatibility & Security Boundaries

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & capabilities**: pure Host-only, stateless read-only, zero network calls, declares only `tools:register`.
- **Further docs**: see [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).

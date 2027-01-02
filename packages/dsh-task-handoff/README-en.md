# dsh-task-handoff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

A local structured task handoff plugin for DSH (DeepSeek Shell) that records goals, completed items, pending work, related files, and key decisions when passing tasks between agents, sessions, or shift collaborators.

> **Independence Notice**: An independent community project maintained by PerryLink, not affiliated with DeepSeek or the official DSH team.

## Core Capabilities

- **Create Handoffs (`handoff_create`)**: Creates a structured record `{ id, task, from, to, context: { goal, done, pending, files, decisions }, createdAt, status: "pending" }` and appends it to the local store.
- **Accept Handoffs (`handoff_accept`)**: Marks a handoff as accepted with `acceptedAt` and `acceptedBy`; repeated acceptance calls remain idempotent.
- **Filter & Review (`handoff_list`)**: Lists handoffs newest first with optional `status`, `to`, `from`, or keyword `q` filters, rendering readable Markdown summaries.

## Installation & Setup

```bash
dsh plugin --profile <name> add dsh-task-handoff
# Or from a local monorepo clone
dsh plugin --profile <name> add ./packages/dsh-task-handoff
```

Permissions: `tools:register`, `fs:read`, `fs:write`. Compatibility: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Usage Example

```json
{
  "tool": "handoff_create",
  "arguments": {
    "task": "Complete pre-release regression checks",
    "from": "agent-build",
    "to": "agent-qa",
    "context": {
      "goal": "Verify all core test suites pass",
      "done": ["Updated dependency manifest"],
      "pending": ["Run smoke test cases"],
      "files": ["package.json", "test/smoke.test.js"],
      "decisions": ["Keep major version unchanged"]
    }
  }
}
```

The receiving agent can query `handoff_list` (filtering by `to: "agent-qa"` and `status: "pending"`), review the context, and call `handoff_accept` to record ownership.

## Local Storage & Boundaries

- **Storage**: Persists to `.dsh-handoff/handoffs.json` (`{ "version": 1, "handoffs": [] }`) by default, overridable via the `path` argument.
- **Boundaries**: Functions as a local coordination ledger rather than a message bus; it does not notify receivers, enforce reading, or sync across machines; plain JSON storage has no file locking, so concurrent writers can overwrite each other.

## Documentation & License

- Technical details: `docs/DETAIL.md`
- Market assets: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- License: Apache-2.0

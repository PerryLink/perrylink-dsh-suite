# dsh-permission-migrate

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Reads the `permissions` block of a Claude Code settings file and converts its `allow`, `deny`, and `ask` rules into DSH-style objects:

```json
{ "action": "allow", "tool": "Bash", "pattern": "npm run test:*", "raw": "Bash(npm run test:*)" }
```

It also validates converted rules for empty fields and contradictory or duplicate `tool(pattern)` entries. The migration is static: it writes no settings and changes no profile.

## Tools

- `permission_migrate` — migrate inline `settings` or a `settingsPath` file into rules, with per-action counts, warnings, and `format: "json" | "yaml"` content.
- `permission_validate` — validate inline `rules`, a `rulesPath` file, or a settings object/file to migrate first. Returns `valid`, error/warning counts, and indexed issues.

## Rule mapping

| Claude Code rule | DSH-style rule |
| --- | --- |
| `Bash(npm run test:*)` | `{ action: "allow", tool: "Bash", pattern: "npm run test:*" }` |
| `Read(./src/**)` | `{ action: "allow", tool: "Read", pattern: "./src/**" }` |
| `WebFetch` | `{ action: "ask", tool: "WebFetch", pattern: "*" }` |

The action comes from the source group (`allow`, `deny`, or `ask`). Tool names and pattern text are preserved; Claude Code's `:*` prefix shorthand is not rewritten into a DSH glob because the two syntaxes differ. Review the output before applying it to a real DSH permission configuration.

`permission_validate` reports:

- errors: unknown action, empty tool, empty pattern, non-object rule, same `tool(pattern)` with different actions;
- warnings: missing `raw` provenance, duplicate identical rules.

## State files

None. The plugin only reads the settings or rules file you name and writes nothing.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-permission-migrate
```

## Limitation

This is a syntax translator, not an enforcement layer. It does not apply rules, verify that a tool exists in the target DSH profile, or migrate Claude Code hooks, sandbox, environment, model, or MCP settings. It ignores tool-specific semantics beyond the `Tool(pattern)` shape, and it cannot know whether an imported allow rule is safe for your workspace. Conflict detection is limited to identical `tool(pattern)` pairs; broader allow/deny overlaps are not modeled.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).

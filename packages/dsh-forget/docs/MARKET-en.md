# dsh-forget Market Overview (English)

## Positioning

A local data-retention and forgetting-rule executor for DSH workspaces: preview per-record `delete`, `redact`, or `keep` outcomes via read-only `forget_plan`, then apply safely with `forget_apply` (defaulting to `dryRun: true` and refusing to overwrite source files).

## Key Highlights

- **Dry-run first, source-safe output**: `forget_plan` is strictly read-only; `forget_apply` defaults to `dryRun: true` and writes only to `.dsh-forget/records.applied.json` (or a distinct `outputPath`) when `dryRun: false`.
- **First-match rules with exemptions**: Rules evaluate top-down so `keep` rules can exempt specific types or age ranges; supports string/array/omitted `match.type` and `olderThanDays` (`>=` against `now`).
- **Metadata-preserving redaction**: `redact` keeps `id`, `type`, timestamp, `tags`, and `tenant`, replaces remaining fields with `[REDACTED]`, and records `redactedFields`.

## Scope & Boundaries

- Ideal for previewing and executing retention cleanup or field redaction on local JSON / JSONL exports and logs.
- Acts solely as a local record transformer—not secure erasure across backups, snapshots, or external logs.

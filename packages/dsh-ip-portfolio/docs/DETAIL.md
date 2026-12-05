# IP portfolio — detail

`dsh-ip-portfolio` keeps a local list of IP assets and turns it into actionable checks and reports. All rules run offline on the JSON file.

## Implemented

- `addAsset`: trims fields, validates type and status, derives an id, suffixes duplicate ids, defaults status to `active`, and never mutates the input.
- `checkPortfolio`: missing-field checks (id, type, title, owner, jurisdiction, filing date), unknown type/status, invalid dates, grant-before-filing and renewal-before-grant order, expired assets, renewal-window warnings, missing renewal dates for active patents/trademarks, and expired-status mismatch.
- `reportPortfolio`: Markdown table with a findings section, or RFC 4180-style CSV with quoted fields, both deterministic for a given `asOf`.
- Configurable `asOf`, `windowDays` (0–3650), and output path.

## Not implemented

- No registry search or official-data synchronization.
- No document attachments, docketing rules, or jurisdiction-specific fee schedules.
- No automatic renewal filing, notifications, or UI.
- Findings are portfolio hygiene prompts, not legal advice.

## Files

- `index.js` — Host tools `ip_add`, `ip_check`, `ip_report`.
- `lib/logic.js` — pure normalization, checks, and report rendering.
- `lib/util.js` — shared JSON helpers (synced from `_shared/util.js`).
- `test/logic.test.js` — pure-logic tests.
- `locale/en.json`, `locale/zh.json`, `icon.svg`, `README.md`, `cordis.patch.yml`.

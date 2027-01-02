# Screenshot Storyboard — dsh-agent-passport

## Shot 1: Bind Agent Passport
- Call `identity_bind` to register `analyst-bot` with read-only scope, `db_*` allowlist, and expiry timestamp.

## Shot 2: Allow / Deny / Expired Check
- Run `identity_check` on `db_query` (`allow`) and `shell_exec` (`deny`), showing the appended `.dsh-identity/audit.jsonl` record.

## Shot 3: Registry Overview
- Run `identity_list` to display active vs. expired agents in one structured table.

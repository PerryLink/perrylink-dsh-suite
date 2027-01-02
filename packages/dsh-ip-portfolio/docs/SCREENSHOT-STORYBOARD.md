# dsh-ip-portfolio Screenshot Storyboard

1. **Frame 1 — Register an IP Asset (`ip_add`)**
   - Show adding a `patent` and a `trademark` entry with `jurisdiction`, `filingDate`, `renewalDate`, and default `active` status, highlighting auto-generated `id` and `.dsh-ip/portfolio.json` persistence.
2. **Frame 2 — Renewal & Consistency Audit (`ip_check`)**
   - Show `ip_check` flagging an upcoming renewal within the configured window, one expired entry, and one date-order issue.
3. **Frame 3 — Portfolio Export (`ip_report`)**
   - Show `ip_report` outputting a clean Markdown summary table and writing a CSV snapshot via `outPath`.

# dsh-clinical-trial

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A document checklist pre-check for clinical trial files. Given a trial document set, it reports which GCP/CTMS documents are missing, which consent/AE/deviation details are incomplete, and which dates are invalid, in the future, or in the wrong order.

## Tools

- `trial_check` — full pre-check: missing documents, incomplete items, date logic, adverse-event log sanity, and open deviations.
- `trial_summary` — compact completeness summary: present/missing counts, completeness percentage, missing documents, and severity counts.

## Document set

Pass `trial` inline or a JSON file through `trialPath`:

```json
{
  "trialId": "T-001",
  "docs": {
    "protocol": { "path": "protocol.pdf", "versionDate": "2025-01-01", "approvedAt": "2025-01-10" },
    "icf": { "summary": "ICF v2, IRB approved", "versionDate": "2025-01-15" },
    "consent": { "signed": true, "signedAt": "2025-02-01" },
    "aeLog": { "events": [{ "term": "Rash", "date": "2025-02-10", "serious": false }] },
    "monitoring": { "lastVisitAt": "2025-03-01", "nextVisitAt": "2025-06-01" },
    "deviation": { "items": [{ "status": "closed" }] }
  }
}
```

Each document may also be `true`, `false`, a path/summary string, or an object. The doc keys can sit at the top level or under `docs`.

Checks include: required documents, explicit `signed: false` / `approved: false`, consent without a signing date, invalid and future dates, version/approval and visit order, consent signed before the ICF version date, AE events without a term/date, serious AEs without a reporting date, reports dated before the event, overdue monitoring visits, and open deviations.

## State files

None. `trial_check` and `trial_summary` read inline data or the file given in `trialPath`; nothing is written.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-clinical-trial
```

## Test

```sh
node --test test/*.test.js
```

## Limitation

**This is a document checklist pre-check, not a GCP compliance conclusion.** It does not read document contents, verify signatures or IRB/ethics approvals, assess protocol quality, or replace a monitor, auditor, or regulator. Paths are only checked for presence, never opened; a passing result only means the listed JSON metadata had no critical/high checklist findings.

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).

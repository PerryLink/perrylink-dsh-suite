# dsh-claim-review

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A deterministic pre-review checklist for medical and insurance claims. Given one claim and optional rules, it reports missing documents, amount problems, impossible or late dates, and a diagnosis that does not match the stated patterns. A second tool summarizes a batch of claims for a quick workload and exposure view.

## Tools

- `claim_check` — check one claim from `claim` (inline object) or `claimPath` (JSON file). Optional `rules` / `rulesPath`. Returns `claimId`, `ok`, `findings`, and a severity `summary`.
- `claim_summary` — summarize `claims` (inline array) or `claimsPath` (JSON array): count, total/average amount, amount by type, duplicate ids, missing documents/dates/diagnoses, and date range.

## Claim format

```json
{
  "id": "C-001",
  "type": "medical",
  "amount": 3200.5,
  "documents": [
    "invoice",
    { "type": "diagnosis", "name": "diagnosis report" },
    { "code": "ID" }
  ],
  "diagnosis": "J06.9 acute upper respiratory infection",
  "dates": { "service": "2026-11-01", "submitted": "2026-11-05" }
}
```

Document matching is case-insensitive and looks at each document's `type`, `name`, and `code` (a plain string is both type and name). Dates accept `YYYY-MM-DD` or an ISO date-time; only the calendar day is used.

## Rules format

```json
{
  "requiredDocuments": ["invoice", "diagnosis"],
  "allowedTypes": ["medical", "dental"],
  "requireDiagnosis": true,
  "diagnosisPatterns": ["^J06", "acute"],
  "diagnosisWhitelist": [],
  "minAmount": 0,
  "maxAmount": 5000,
  "maxSubmissionLagDays": 30
}
```

- `requiredDocuments` — every entry must appear among the claim's document type/name/code values.
- `allowedTypes` — empty means any type; otherwise the claim type must match one entry.
- `diagnosisPatterns` — case-insensitive regular expressions; at least one must match. An invalid pattern becomes a `rule-error` finding instead of throwing.
- `diagnosisWhitelist` — case-insensitive exact values. Both patterns and whitelist apply when both are set.
- `maxAmount: 0` and `maxSubmissionLagDays: 0` mean "no limit".

`ok` is `false` when any critical, high, or medium finding exists; low and info findings are advisory.

## State files

This plugin writes no state. It only reads the claim, claims array, and optional rules JSON files that you pass by path.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-claim-review
```

## Limitation

This is a checklist, not an adjudication. It does not read the content of attached documents, cannot verify that a diagnosis is correct for the service, does not detect altered invoices or duplicate claims (use `dsh-fraud`), and does not apply any payer's real policy. Date and amount rules are only as good as the JSON you supply. Findings are not medical, insurance, legal, or payment advice.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).

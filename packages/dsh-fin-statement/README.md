# dsh-fin-statement

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A deterministic reviewer for a small financial-statement object. It checks the two basic articulation identities, computes the three most requested ratios, and lists simple anomaly signals. Useful as a pre-flight check before an accountant or analyst reads the numbers.

## Tools

- `statement_check` — takes `statement` or `statementPath` and optional `tolerance`; returns `ok`, `findings`, severity `summary`, normalized `totals`, per-check `checks`, and `anomalies`.
- `statement_ratios` — takes `statement` or `statementPath`; returns `totals` and `{ debtRatio, netMargin, expenseRatio }`.

## Statement format

Each field may be a number, a numeric string, or an array of line items:

```json
{
  "assets": [
    { "name": "cash", "amount": 60000 },
    { "name": "receivables", "value": "40000" }
  ],
  "liabilities": 40000,
  "equity": 60000,
  "revenue": 80000,
  "expenses": 50000,
  "netIncome": 30000
}
```

Line items are summed using the first present `amount`, `value`, `balance`, or `total`. An item without a numeric amount makes the whole field unusable (`invalid-field`) rather than being silently skipped.

## Checks

- **Balance** — `assets = liabilities + equity`.
- **Net income** — `netIncome = revenue - expenses`.
- A difference within `tolerance` (default `0.01`) passes.
- Missing fields are `missing-field`; unusable fields are `invalid-field`. Both are high severity, and neither invents a mismatch.

## Ratios

- `debtRatio` = liabilities / assets
- `netMargin` = net income / revenue
- `expenseRatio` = expenses / revenue

When net income is missing it is derived from revenue - expenses. A zero (or missing) denominator yields `null`, not `Infinity` or `NaN`. Ratios are returned as fractions (`0.4` = 40%).

## Anomaly codes

`negative-equity`, `negative-value`, `no-assets-with-liabilities`, `zero-revenue`, `net-loss`, plus the identity findings above.

## State files

This plugin writes no state. It only reads the statement JSON file that you pass by path.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-fin-statement
```

## Limitation

This is arithmetic, not accounting. It assumes a single period and one currency, does not map a chart of accounts, does not handle consolidation, cash-flow or equity roll-forward, and does not apply GAAP/IFRS presentation rules. Line-item arrays are summed blindly — duplicates or sign conventions are your responsibility. A `balanced` result only means the two identities hold for the numbers supplied; it is not an audit, a tax opinion, or investment advice.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).

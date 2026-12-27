# dsh-ip-portfolio

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A local IP register for patents, trademarks, and copyrights. It stores a plain JSON portfolio, checks completeness and date logic, highlights renewals inside a configurable window, and renders Markdown or CSV reports.

## Tools

- `ip_add` — add an asset to the portfolio; the id is generated when omitted and suffixed when duplicated.
- `ip_check` — find missing fields, invalid dates, date-order problems, expired assets, renewals due, and missing renewal dates.
- `ip_report` — render the portfolio as Markdown or CSV, optionally writing the report to a file.

## State files

- `.dsh-ip/portfolio.json` — default portfolio, `{ "assets": [ ... ] }`. Override with `portfolioPath`.
- Report files are written only when `outPath` is supplied.

Asset shape:

```json
{
  "assets": [
    {
      "id": "ip-abc123",
      "type": "patent",
      "title": "A sensor",
      "owner": "Acme",
      "jurisdiction": "CN",
      "filedAt": "2020-01-01",
      "grantedAt": "2022-01-01",
      "renewalAt": "2030-01-01",
      "status": "active"
    }
  ]
}
```

`type` is `patent`, `trademark`, or `copyright`. `status` is `draft`, `pending`, `active`, `expired`, `abandoned`, or `renewed`; it defaults to `active`.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-ip-portfolio
```

## Test

```sh
node --test test/*.test.js
```

## Limitation

This is a portfolio register and reminder aid, not legal advice. It does not search registries, verify ownership, or file renewals. Statuses and dates are only as good as the JSON you provide; confirm every deadline with the relevant patent, trademark, or copyright office.

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).

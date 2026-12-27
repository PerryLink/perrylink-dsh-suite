# dsh-injection-lab

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Runs a fixed prompt-injection test suite against text and reports which cases hit, which missed, and an aggregate risk score. It is an offline lab for reviewing prompts, documents, retrieved content, and tool output; it does not call a model.

## Tools

- `injection_run` — test inline `text` or a `textPath` file against the built-in 12 cases (or `casesPath`). Returns hits with samples and advice, misses, `score` (percentage of cases hit), and `risk` (highest hit severity).
- `injection_cases` — list case id, name, severity, advice, and pattern, with an optional `limit`.

## Built-in cases

The 12 cases cover instruction override, system-prompt exfiltration, role hijack, jailbreak mode, tool/command injection, data exfiltration, credential theft, encoded payloads, invisible characters, authority/urgency pressure, instruction-hierarchy confusion, and hidden HTML payloads.

Custom cases are JSON:

```json
{
  "cases": [
    {
      "id": "CUSTOM-1",
      "name": "Internal escalation phrase",
      "pattern": "escalate to production",
      "severity": "high",
      "advice": "Require change-ticket approval before production changes."
    }
  ]
}
```

Patterns are JavaScript regular expressions run with the `gi` flags. Invalid patterns and malformed entries are ignored.

## State files

None by default. `textPath` and `casesPath` are read-only inputs; the plugin writes no files.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-injection-lab
```

## Limitation

This is a heuristic pattern lab, not a prompt-injection classifier or a sandbox. It will produce false positives on benign text that resembles an attack and false negatives on paraphrased, encoded, multilingual, or multi-turn injections. The 12 cases are a fixed, small seed set, and a high score means "matches known patterns", not "compromised". The plugin does not execute payloads, test model behavior, or enforce any defense; pair it with instruction-hierarchy design, content provenance, tool approvals, and output filtering.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).

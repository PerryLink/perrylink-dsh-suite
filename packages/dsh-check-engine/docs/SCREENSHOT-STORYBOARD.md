# Screenshot Storyboard — dsh-check-engine

## Shot 1: List Rule Packs
- Run `check_packs` to show built-in `tender` and `ehs` packs plus custom `*.json` packs.

## Shot 2: Run Document Check
- Call `check_run` with `packId: "tender"` on a draft bid and display `required`/`forbidden`/`extract` findings.

## Shot 3: SARIF 2.1.0 Output
- Re-run `check_run` with `format: "sarif"` for CI/code-scanning ingestion.

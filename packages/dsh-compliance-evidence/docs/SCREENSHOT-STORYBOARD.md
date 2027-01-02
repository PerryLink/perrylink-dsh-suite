# dsh-compliance-evidence Screenshot Storyboard

1. **Install & Activation**: Run `dsh plugin --profile <name> add dsh-compliance-evidence` and confirm `evidence_collect` and `evidence_gaps` are registered.
2. **Collect Hashed Evidence Pack**: Run `evidence_collect` on a sample `./audit-logs` folder showing per-record SHA-256 hashes, pack `sha256`, and Markdown summary.
3. **Inspect Control Gaps**: Run `evidence_gaps` to view covered, partial, and missing SOC 2 / ISO 27001 / MLPS controls.

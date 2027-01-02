# dsh-data-repro Screenshot Storyboard

1. **Install & Activation**: Run `dsh plugin --profile <name> add dsh-data-repro` and verify `repro_pack` and `repro_check` are registered.
2. **Pin Input Manifest**: Run `repro_pack` on `./analysis` showing sorted relative paths, per-file SHA-256 hashes, and `.dsh-repro/manifest.json`.
3. **Detect Drift**: Run `repro_check` after modifying a file to display `missing`, `changed`, `extra`, and `ok: false`.

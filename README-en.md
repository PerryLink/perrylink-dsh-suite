# PerryLink DSH Suite

[简体中文](README.md) · [English](README-en.md)

**59 Host-only plugins for DeepSeek Harness.** Local-first, Apache-2.0, no build step. Independent community project — **not affiliated with DeepSeek**.

[![ci](https://github.com/PerryLink/perrylink-dsh-suite/actions/workflows/ci.yml/badge.svg)](https://github.com/PerryLink/perrylink-dsh-suite/actions/workflows/ci.yml)

| Check | Result |
|---|---|
| Packages | **59** |
| Tools | **129** |
| Tests | **598 / 598** |
| Host | DSH `>=0.3.0-rc.4 <0.5.0-0` (verified for `0.4.0-rc.1`), Node `^22.19.0 || >=24.0.0` |

## Start here

Add the suite index in DSH:

1. **Plugins → Experimental plugins → Custom plugin indexes**
2. **Add index source**:
   `https://raw.githubusercontent.com/PerryLink/perrylink-dsh-suite/main/index.json`
3. Open **Discover**, pick a plugin, and confirm its source.

The index lists all 59 plugins as git sources pinned to a commit, so you can install before npm publishing. Alternatively, install one package from a checkout:

```sh
dsh plugin --profile <profile> add ./packages/dsh-egress
```

## What is here

Each package is a Host-only bundle: `index.js` registers tools with `defineTool`, `lib/logic.js` is pure and testable, and `cordis.patch.yml` inserts the plugin row. No package needs a build step or a runtime dependency beyond packages shipped with DSH.

### Batch 1 — trust, ops, release

| Package | Tools | Tests |
|---|---|---:|
| `dsh-egress` | `egress_check`, `egress_audit` | 7 |
| `dsh-check-engine` | `check_run`, `check_packs` | 8 |
| `dsh-run-trace` | `trace_summarize`, `trace_failures` | 8 |
| `dsh-compliance-evidence` | `evidence_collect`, `evidence_gaps` | 8 |
| `@perrylink/dsh-agent-identity` | `identity_bind`, `identity_check`, `identity_list` | 8 |
| `dsh-review-inbox` | `review_enqueue`, `review_list`, `review_decide` | 8 |
| `dsh-audit-stream` | `audit_append`, `audit_tail`, `audit_export` | 9 |
| `dsh-context-atlas` | `context_atlas` | 8 |
| `dsh-cost-router` | `route_model`, `cost_record` | 9 |
| `dsh-grant-check` | `grant_check` | 8 |
| `dsh-contract-obligation` | `obligation_extract`, `obligation_ledger` | 8 |
| `dsh-tax-reconcile` | `tax_reconcile` | 8 |
| `@perrylink/dsh-mcp-gateway` | `mcp_registry`, `mcp_check` | 11 |
| `dsh-certify` | `certify_plugin` | 8 |

### Batch 2 — security, platform, vertical

| Package | Tools | Tests |
|---|---|---:|
| `dsh-run-diff` | `diff_runs` | 9 |
| `dsh-incident` | `incident_open`, `incident_update`, `incident_report` | 12 |
| `dsh-run-alert` | `alert_check`, `alert_rules` | 10 |
| `dsh-vuln-scan` | `vuln_scan`, `vuln_db` | 10 |
| `dsh-permission-migrate` | `permission_migrate`, `permission_validate` | 12 |
| `dsh-data-guard` | `data_scan`, `data_redact` | 11 |
| `dsh-injection-lab` | `injection_run`, `injection_cases` | 11 |
| `dsh-tenant` | `tenant_bind`, `tenant_check`, `tenant_list` | 11 |
| `dsh-forget` | `forget_plan`, `forget_apply` | 9 |
| `dsh-hybrid-retrieval` | `retrieval_index`, `retrieval_query` | 9 |
| `dsh-run-replay` | `replay_plan`, `replay_diff` | 10 |
| `dsh-privacy` | `privacy_assess`, `privacy_checklist` | 9 |
| `dsh-8d` | `eightd_check`, `eightd_template` | 9 |
| `dsh-sanctions` | `sanctions_screen`, `sanctions_list` | 11 |
| `dsh-litigation-timeline` | `timeline_extract`, `timeline_gaps`, `timeline_export` | 11 |

### Batch 3 — data, audit, regulated work

| Package | Tools | Tests |
|---|---|---:|
| `dsh-data-contract` | `contract_validate`, `contract_diff` | 10 |
| `dsh-etl` | `etl_plan`, `etl_run`, `etl_lineage` | 11 |
| `dsh-entity` | `entity_resolve`, `entity_merge` | 11 |
| `dsh-citation-graph` | `citation_graph`, `citation_gaps` | 8 |
| `dsh-data-repro` | `repro_pack`, `repro_check` | 9 |
| `dsh-lab-notebook` | `lab_add`, `lab_query`, `lab_export` | 10 |
| `dsh-scheduler-plus` | `job_add`, `job_list`, `job_run` | 12 |
| `dsh-audit-workpaper` | `workpaper_create`, `workpaper_check`, `workpaper_export` | 11 |
| `dsh-claim-review` | `claim_check`, `claim_summary` | 10 |
| `dsh-clinical-pathway` | `pathway_check`, `pathway_variance` | 10 |
| `dsh-fin-statement` | `statement_check`, `statement_ratios` | 11 |
| `dsh-fraud` | `fraud_scan`, `fraud_rules` | 12 |
| `dsh-mes-connector` | `mes_map`, `mes_validate` | 9 |
| `dsh-predictive-maintenance` | `maintenance_score`, `maintenance_plan` | 8 |
| `dsh-permit-to-work` | `permit_check`, `permit_approve` | 10 |

### Batch 4 — workflows, security, migration, vertical

| Package | Tools | Tests |
|---|---|---:|
| `dsh-workflow-pack` | `workflow_pack_list`, `workflow_plan`, `workflow_validate` | 12 |
| `dsh-approval-rules` | `approval_evaluate`, `approval_rules` | 11 |
| `dsh-race` | `race_plan`, `race_score` | 11 |
| `@perrylink/dsh-multi-model` | `vote_collect`, `vote_tally` | 11 |
| `dsh-sandbox-attest` | `sandbox_attest`, `sandbox_drift` | 13 |
| `dsh-mcp-broker` | `mcp_broker_issue`, `mcp_broker_revoke`, `mcp_broker_list` | 14 |
| `dsh-mcp-tool-policy` | `mcp_policy_check`, `mcp_policy_rules` | 14 |
| `dsh-plugin-sbom` | `sbom_generate`, `sbom_verify` | 13 |
| `dsh-profile-migrate` | `profile_export`, `profile_import`, `profile_check` | 12 |
| `dsh-task-handoff` | `handoff_create`, `handoff_accept`, `handoff_list` | 10 |
| `dsh-workspace-index` | `index_build`, `index_query` | 11 |
| `dsh-legal-hold` | `hold_create`, `hold_check`, `hold_release` | 12 |
| `dsh-ip-portfolio` | `ip_add`, `ip_check`, `ip_report` | 10 |
| `dsh-clinical-trial` | `trial_check`, `trial_summary` | 10 |
| `dsh-grading` | `grade_submission`, `grade_rubric` | 12 |

## Verify

```sh
npm ci --ignore-scripts
npm run check
npm test
npm run index
DSH_TOOLS_ENTRY=/path/to/@deepseek-ai/dsh-tools npm run smoke
```

`npm run check` validates package manifests, tool names, metadata, and the 59-entry index. `npm run smoke` is optional outside a DSH checkout; it compiles every tool with the real `defineTool`. CI runs check, test on Node 22/24, and `npm pack --workspaces --dry-run`.

## Install one package

```sh
dsh plugin --profile <profile> add ./packages/dsh-egress
```

Or use **Plugins → Add plugin** and select the package directory.

## Publish

See [`PUBLISH.md`](PUBLISH.md) and [`RELEASES.md`](RELEASES.md). Publishing is tag-driven (`v0.1.0` for the whole suite, `dsh-egress@0.1.0` for one package) and uses npm OIDC trusted publishing. The first publish of each package needs a one-time bootstrap because npm cannot configure a trusted publisher for a package that does not exist yet.

## License

Apache-2.0. See [`LICENSE`](LICENSE).

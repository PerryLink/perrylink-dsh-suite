# perrylink-dsh-suite

[![npm version](https://img.shields.io/npm/v/perrylink-dsh-suite?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/perrylink-dsh-suite) [![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#sicherheitsgrenzen-und-kompatibilität) [![dshfind downloads](https://dshfind.com/api/badge/PerryLink/perrylink-dsh-suite?metric=downloads)](https://dshfind.com/plugins/PerryLink/perrylink-dsh-suite?ref=badge)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**PerryLink Enterprise Host-only Plugin-Monorepo — 59 eigenständig veröffentlichte DeepSeek Harness Plugins (129 Tools, 598 Unit-Tests) für Sicherheits-Governance, Compliance-Audits, Data Engineering, Forschung, Gesundheitswesen, Finanzen und Multi-Agent-Workflows.**

<!-- automd:compat -->
> **Kompatibilität**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (alle 59 Pakete angepasst an den PTC-Standardmodus `0.4.1-alpha.1`: striktes `output.schema` und schreibgeschütztes `isConcurrencySafe`) · Node.js `^24.22.3 || >=26.13.1` · Lizenz `Apache-2.0` · Zuletzt geprüft `dsh-v0.4.1-alpha.1` (2026-12-29)
<!-- /automd:compat -->

> Unabhängige Community-Plugin-Suite, gepflegt von PerryLink (**nicht mit DeepSeek verbunden**). Dieses Repository ist ein Monorepo mit 59 eigenständigen Paketen; installieren Sie nur die jeweils benötigten Teilpakete.

## Schnellstart

1. Wählen Sie ein eigenständiges Plugin aus der Tabelle unten und installieren Sie es in Ihrem DSH-Profil (Beispiel `dsh-egress`):

```bash
dsh plugin --profile <name> add dsh-egress
```

Oder installieren Sie ein einzelnes Teilpaket aus einem lokalen Checkout:

```bash
dsh plugin --profile <name> add ./packages/dsh-egress
```

2. Prüfen Sie, ob das Plugin eingebunden ist:

```bash
# macOS / Linux
dsh --profile <name> --dump-config | grep -A4 'dsh-egress'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-egress' -Context 0,4
```

3. Rufen Sie die Tools direkt im Gespräch auf oder kombinieren Sie mehrere schreibgeschützte Tools parallel im Standard-PTC-Modus (`run_code`) von `0.4.1-alpha.1`:

> Nutze `egress_check`, um die Ausgeh-Domain-Richtlinie im aktuellen Workspace zu prüfen und eine strukturierte Risikoliste auszugeben.

4. Einzelnes Plugin entfernen:

```bash
dsh plugin --profile <name> remove dsh-egress
```

### Über den DSH Desktop Market installieren

Alle PerryLink-Plugins lassen sich im integrierten DSH Desktop Market durchsuchen: **Market → Sources → Add source → einfügen** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ auswählen**. Alternativ können Sie unter **Plugins → Experimental plugins → Custom plugin indexes** den benutzerdefinierten Index `https://raw.githubusercontent.com/PerryLink/perrylink-dsh-suite/main/index.json` hinzufügen. Die Installation erfordert weiterhin die npm-Identitätsprüfung des Markets und Ihre Bestätigung.

## 59 eigenständige Plugins und Tools

Jedes Teilpaket liegt unter `packages/<name>`, nutzt eine reine Host-only-Architektur ohne Build-Schritt und ohne externe Laufzeitabhängigkeiten außerhalb von DSH und bietet strukturierte Ausgaben sowie Concurrency-Safety-Flags für `0.4.1-alpha.1`:

| Paket | Registrierte Tools | Unit-Tests |
| --- | --- | ---: |
| `dsh-egress` | `egress_check`, `egress_audit` | 7 |
| `dsh-check-engine` | `check_run`, `check_packs` | 8 |
| `dsh-run-trace` | `trace_summarize`, `trace_failures` | 8 |
| `dsh-compliance-evidence` | `evidence_collect`, `evidence_gaps` | 8 |
| `dsh-agent-passport` | `identity_bind`, `identity_check`, `identity_list` | 8 |
| `dsh-review-inbox` | `review_enqueue`, `review_list`, `review_decide` | 8 |
| `dsh-audit-stream` | `audit_append`, `audit_tail`, `audit_export` | 9 |
| `dsh-context-atlas` | `context_atlas` | 8 |
| `dsh-cost-router` | `route_model`, `cost_record` | 9 |
| `dsh-grant-check` | `grant_check` | 8 |
| `dsh-contract-obligation` | `obligation_extract`, `obligation_ledger` | 8 |
| `dsh-tax-reconcile` | `tax_reconcile` | 8 |
| `dsh-mcp-gateway` | `mcp_registry`, `mcp_check` | 11 |
| `dsh-certify` | `certify_plugin` | 8 |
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
| `dsh-pia-review` | `privacy_assess`, `privacy_checklist` | 9 |
| `dsh-8d` | `eightd_check`, `eightd_template` | 9 |
| `dsh-sanctions` | `sanctions_screen`, `sanctions_list` | 11 |
| `dsh-litigation-timeline` | `timeline_extract`, `timeline_gaps`, `timeline_export` | 11 |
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
| `dsh-workflow-pack` | `workflow_pack_list`, `workflow_plan`, `workflow_validate` | 12 |
| `dsh-approval-rules` | `approval_evaluate`, `approval_rules` | 11 |
| `dsh-race` | `race_plan`, `race_score` | 11 |
| `dsh-llm-jury` | `vote_collect`, `vote_tally` | 11 |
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

## Sicherheitsgrenzen und Kompatibilität

- **Local-first & reines Host-only**: Alle Plugins laufen lokal im Workspace, senden keine unaufgeforderten Netzwerkabfragen und benötigen keine Drittanbieter-Laufzeitabhängigkeiten außerhalb von DSH.
- **Explizite Fähigkeiten**: Schreibgeschützte Analyse-Plugins deklarieren nur `tools:register`; zustandsbehaftete Plugins deklarieren `fs:read` und `fs:write` und speichern in eigenen versteckten Verzeichnissen.
- **Kompatibilitätsmatrix**: Erfordert DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verifiziert im Standard-PTC-Modus `0.4.1-alpha.1`) sowie Node.js `^24.22.3 || >=26.13.1`.
- **Unabhängigkeit & Umfang**: Unabhängiges Community-Projekt, nicht mit DeepSeek verbunden. Compliance-, Medizin-, Audit- und Rechts-Plugins liefern deterministische Vorprüf-Checklisten und ersetzen keine zugelassene Fachberatung.

## Entwicklung, Prüfung und Lizenz

```bash
pnpm install
pnpm run check
pnpm test
pnpm run index
```

- `pnpm run check`: prüft alle 59 Manifeste, eindeutige Tool-Namen, Metadaten-Sync, `index.json` und das mehrsprachige README-Sync-Gate.
- `pnpm test`: führt alle 598 `node:test`-Unit-Tests der Suite aus.
- Veröffentlichungs- und Release-Hinweise: siehe [`PUBLISH.md`](PUBLISH.md) und [`RELEASES.md`](RELEASES.md).
- Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).

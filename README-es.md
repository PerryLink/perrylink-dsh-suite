# perrylink-dsh-suite

[![npm version](https://img.shields.io/npm/v/perrylink-dsh-suite?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/perrylink-dsh-suite) [![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#límites-de-seguridad-y-compatibilidad) [![dshfind downloads](https://dshfind.com/api/badge/PerryLink/perrylink-dsh-suite?metric=downloads)](https://dshfind.com/plugins/PerryLink/perrylink-dsh-suite?ref=badge)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Suite empresarial Host-only de PerryLink en monorepo — 59 plugins independientes de DeepSeek Harness (129 herramientas, 598 pruebas unitarias) para gobernanza de seguridad, auditoría de cumplimiento, ingeniería de datos, investigación, salud, finanzas y flujos multiagente.**

<!-- automd:compat -->
> **Compatibilidad**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (los 59 paquetes adaptados al modo predeterminado PTC `0.4.1-alpha.1`: `output.schema` estricto y `isConcurrencySafe` de solo lectura) · Node.js `^24.22.3 || >=26.13.1` · Licencia `Apache-2.0` · Última verificación `dsh-v0.4.1-alpha.1` (2026-12-29)
<!-- /automd:compat -->

> Suite comunitaria independiente mantenida por PerryLink (**sin afiliación con DeepSeek**). Este repositorio es un monorepo de 59 paquetes independientes; instala únicamente los subpaquetes que necesites.

## Inicio rápido

1. Elige un plugin independiente de la tabla inferior e instálalo en tu perfil de DSH (ejemplo con `dsh-egress`):

```bash
dsh plugin --profile <name> add dsh-egress
```

O instala un subpaquete desde una copia local:

```bash
dsh plugin --profile <name> add ./packages/dsh-egress
```

2. Verifica que el plugin está montado:

```bash
# macOS / Linux
dsh --profile <name> --dump-config | grep -A4 'dsh-egress'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-egress' -Context 0,4
```

3. Invoca las herramientas directamente en la conversación o encadena varias herramientas de solo lectura en paralelo bajo el modo PTC (`run_code`) predeterminado de `0.4.1-alpha.1`:

> Usa `egress_check` para revisar la política de dominios salientes del espacio de trabajo actual y devolver una lista estructurada de riesgos.

4. Desinstalar un plugin individual:

```bash
dsh plugin --profile <name> remove dsh-egress
```

### Instalar desde DSH Desktop Market

Todos los plugins de PerryLink pueden explorarse en el mercado integrado de DSH Desktop: **Market → Sources → Add source → pegar** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ seleccionar**. También puedes añadir el índice personalizado en **Plugins → Experimental plugins → Custom plugin indexes**: `https://raw.githubusercontent.com/PerryLink/perrylink-dsh-suite/main/index.json`. La instalación sigue requiriendo la verificación de identidad npm del mercado y tu confirmación.

## 59 plugins independientes y herramientas

Cada subpaquete reside en `packages/<name>`, sigue una arquitectura pura Host-only sin paso de compilación ni dependencias externas fuera de DSH, e incluye salidas estructuradas y marcadores de seguridad concurrente para `0.4.1-alpha.1`:

| Paquete | Herramientas registradas | Pruebas |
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

## Límites de seguridad y compatibilidad

- **Local-first y Host-only puro**: todos los plugins se ejecutan localmente en el espacio de trabajo, sin llamadas salientes no solicitadas ni dependencias de ejecución externas a DSH.
- **Capacidades explícitas**: los plugins de solo lectura declaran únicamente `tools:register`; los plugins con estado local declaran `fs:read` y `fs:write` y guardan sus archivos en directorios ocultos dedicados.
- **Matriz de compatibilidad**: requiere DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en modo PTC predeterminado `0.4.1-alpha.1`) y Node.js `^24.22.3 || >=26.13.1`.
- **No afiliación y alcance**: proyecto comunitario independiente, sin afiliación con DeepSeek. Los plugins de cumplimiento, salud, auditoría y legal ofrecen listas de verificación deterministas y no sustituyen el criterio profesional habilitado.

## Desarrollo, verificación y licencia

```bash
pnpm install
pnpm run check
pnpm test
pnpm run index
```

- `pnpm run check`: valida los 59 manifiestos, unicidad de herramientas, sincronización de metadatos, `index.json` y la puerta de sincronización de README multilingüe.
- `pnpm test`: ejecuta las 598 pruebas unitarias `node:test` de toda la suite.
- Notas de publicación y versiones en [`PUBLISH.md`](PUBLISH.md) y [`RELEASES.md`](RELEASES.md).
- Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

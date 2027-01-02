# perrylink-dsh-suite

[![npm version](https://img.shields.io/npm/v/perrylink-dsh-suite?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/perrylink-dsh-suite) [![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#安全邊界與相容性) [![dshfind downloads](https://dshfind.com/api/badge/PerryLink/perrylink-dsh-suite?metric=downloads)](https://dshfind.com/plugins/PerryLink/perrylink-dsh-suite?ref=badge)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**PerryLink 企業級 Host-only 外掛單倉套件——收錄 59 個獨立發布的 DeepSeek Harness 外掛（129 個工具、598 項單元測試），涵蓋安全治理、合規稽核、資料工程、科研、醫療、財務與多代理協作。**

<!-- automd:compat -->
> **相容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（全倉 59 套件已適配 `0.4.1-alpha.1` PTC 預設模式：嚴格 `output.schema` 與唯讀 `isConcurrencySafe`）· Node.js `^24.22.3 || >=26.13.1` · 授權條款 `Apache-2.0` · 最近核驗 `dsh-v0.4.1-alpha.1`（2026-12-29）
<!-- /automd:compat -->

> 社群外掛套件，由 PerryLink 維護（與 DeepSeek 官方無關）。本儲存庫是 59 個獨立外掛套件的 monorepo，請依需求安裝所需的單一子套件。

## 快速上手

1. 從下方清單挑選需要的獨立外掛套件安裝至 DSH profile（範例以 `dsh-egress` 為例）：

```bash
dsh plugin --profile <name> add dsh-egress
```

或從本機檢出目錄安裝單一子套件：

```bash
dsh plugin --profile <name> add ./packages/dsh-egress
```

2. 確認目標外掛已掛載：

```bash
# macOS / Linux
dsh --profile <name> --dump-config | grep -A4 'dsh-egress'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-egress' -Context 0,4
```

3. 在對話中直接觸發對應工具，或在 `0.4.1-alpha.1` 預設 PTC（`run_code`）模式下並行呼叫多個唯讀工具組合編排，例如：

> 使用 `egress_check` 檢查目前工作區的外發網域策略，並輸出結構化風險清單。

4. 移除單一外掛：

```bash
dsh plugin --profile <name> remove dsh-egress
```

### 從 DSH Desktop 市場安裝

所有 PerryLink 外掛均可在 DSH Desktop 內建市場中瀏覽：**市場 → 來源 → 新增來源 → 貼上** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 選取**。亦可在 **Plugins → Experimental plugins → Custom plugin indexes** 中加入自訂索引 `https://raw.githubusercontent.com/PerryLink/perrylink-dsh-suite/main/index.json`。安裝仍需通過市場的 npm 身分驗證與你的確認。

## 59 個獨立外掛與工具清單

每個子套件均位於 `packages/<name>`，採用純 Host-only 架構，零建置步驟、無外部執行期相依套件，已在 `0.4.1-alpha.1` 中補齊可機讀結構化回傳與並行安全標記：

| 外掛套件名 | 註冊工具 | 單元測試數 |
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

## 安全邊界與相容性

- **本機優先與純 Host-only**：所有外掛預設僅於本機工作區執行，不主動發起外網請求，不依賴除 DSH 內建套件外的第三方執行期相依套件。
- **能力宣告透明**：唯讀分析類外掛僅宣告 `tools:register`；需持久化本機狀態檔案的外掛明確宣告 `fs:read` 與 `fs:write`，並將資料寫入各自的隱藏目錄。
- **相容性矩陣**：宿主需求 DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（全倉已核驗 `0.4.1-alpha.1` PTC 預設模式），Node.js `^24.22.3 || >=26.13.1`。
- **邊界聲明**：本套件為獨立社群專案，與 DeepSeek 官方無關；合規、醫療、稽核與法務類外掛僅提供結構化預審清單與確定性輔助，不取代專業執業意見。

## 開發、校驗與授權條款

```bash
pnpm install
pnpm run check
pnpm test
pnpm run index
```

- `pnpm run check`：依序校驗 59 個外掛套件清單、工具名唯一性、中繼資料同步、`index.json` 以及多語 README 同步門禁。
- `pnpm test`：執行全倉 598 項 `node:test` 單元測試。
- 發布說明與版本紀錄詳見 [`PUBLISH.md`](PUBLISH.md) 與 [`RELEASES.md`](RELEASES.md)。
- 授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

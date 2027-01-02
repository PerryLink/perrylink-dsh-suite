# perrylink-dsh-suite

[![npm version](https://img.shields.io/npm/v/perrylink-dsh-suite?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/perrylink-dsh-suite) [![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#安全边界与兼容性) [![dshfind downloads](https://dshfind.com/api/badge/PerryLink/perrylink-dsh-suite?metric=downloads)](https://dshfind.com/plugins/PerryLink/perrylink-dsh-suite?ref=badge)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**PerryLink 企业级 Host-only 插件单仓套件——收录 59 个独立发布的 DeepSeek Harness 插件（129 个工具、598 项单测），覆盖安全治理、合规审计、数据工程、科研、医疗、财务与多代理协作。**

<!-- automd:compat -->
> **兼容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（全仓 59 包已适配 `0.4.1-alpha.1` PTC 默认模式：严格 `output.schema` 与只读 `isConcurrencySafe`）· Node.js `^24.22.3 || >=26.13.1` · 协议 `Apache-2.0` · 最近核验 `dsh-v0.4.1-alpha.1`（2026-12-29）
<!-- /automd:compat -->

> 社区插件套件，由 PerryLink 维护（与 DeepSeek 官方无关）。本仓库是 59 个独立插件包的 monorepo，请按需安装所需的单个子包。

## 快速上手

1. 从下方清单挑选需要的独立插件包安装到 DSH profile（示例以 `dsh-egress` 为例）：

```bash
dsh plugin --profile <name> add dsh-egress
```

或从本地检出目录安装单个子包：

```bash
dsh plugin --profile <name> add ./packages/dsh-egress
```

2. 确认目标插件已挂载：

```bash
# macOS / Linux
dsh --profile <name> --dump-config | grep -A4 'dsh-egress'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-egress' -Context 0,4
```

3. 在对话中直接触发对应工具，或在 `0.4.1-alpha.1` 默认 PTC（`run_code`）模式下并行调用多个只读工具组合编排，例如：

> 使用 `egress_check` 检查当前工作区的外发域名策略，并输出结构化风险清单。

4. 卸载单个插件：

```bash
dsh plugin --profile <name> remove dsh-egress
```

### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。也可在 **Plugins → Experimental plugins → Custom plugin indexes** 中添加自定义索引 `https://raw.githubusercontent.com/PerryLink/perrylink-dsh-suite/main/index.json`。安装仍需通过市场的 npm 身份校验与你的确认。

## 59 个独立插件与工具清单

每个子包均位于 `packages/<name>`，采用纯 Host-only 架构，零构建步骤、无外部运行时依赖，已在 `0.4.1-alpha.1` 中补充可机读结构化返回与并发安全标记：

| 插件包名 | 注册工具 | 单测数 |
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

## 安全边界与兼容性

- **本地优先与纯 Host-only**：所有插件默认仅在本地工作区运行，不主动发起外网请求，不依赖除 DSH 内置包外的第三方运行时依赖。
- **能力声明透明**：只读分析类插件仅声明 `tools:register`；需要持久化本地状态文件的插件显式声明 `fs:read` 与 `fs:write` 并将数据写入各自的隐藏目录。
- **兼容性矩阵**：宿主要求 DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（全仓已核验 `0.4.1-alpha.1` PTC 默认模式），Node.js `^24.22.3 || >=26.13.1`。
- **边界声明**：本套件为独立社区项目，与 DeepSeek 官方无关；合规、医疗、审计与法务类插件仅提供结构化预审清单与确定性辅助，不替代专业执业意见。

## 开发、校验与许可证

```bash
pnpm install
pnpm run check
pnpm test
pnpm run index
```

- `pnpm run check`：依次校验 59 个插件包清单、工具名唯一性、元数据同步、`index.json` 以及多语 README 同步门禁。
- `pnpm test`：运行全仓 598 项 `node:test` 单元测试。
- 发布说明与版本记录详见 [`PUBLISH.md`](PUBLISH.md) 与 [`RELEASES.md`](RELEASES.md)。
- 许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

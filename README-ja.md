# perrylink-dsh-suite

[![npm version](https://img.shields.io/npm/v/perrylink-dsh-suite?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/perrylink-dsh-suite) [![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#セキュリティ境界と互換性) [![dshfind downloads](https://dshfind.com/api/badge/PerryLink/perrylink-dsh-suite?metric=downloads)](https://dshfind.com/plugins/PerryLink/perrylink-dsh-suite?ref=badge)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**PerryLink エンタープライズ向け Host-only プラグイン・モノレポスイート — 独立公開される 59 の DeepSeek Harness プラグイン（129 ツール、598 単体テスト）を収録し、セキュリティ統制、コンプライアンス監査、データ基盤、研究、医療、財務、マルチエージェント協調をカバーします。**

<!-- automd:compat -->
> **互換性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（全 59 パッケージが `0.4.1-alpha.1` PTC デフォルトモード対応：厳格な `output.schema` と読み取り専用 `isConcurrencySafe`）· Node.js `^24.22.3 || >=26.13.1` · ライセンス `Apache-2.0` · 最終検証 `dsh-v0.4.1-alpha.1`（2026-12-29）
<!-- /automd:compat -->

> PerryLink が保守する独立コミュニティ・プラグインスイートです（**DeepSeek 公式とは無関係**）。本リポジトリは 59 の独立プラグインを収めたモノレポであり、必要な個別パッケージのみをインストールしてください。

## クイックスタート

1. 下表から必要な独立プラグインを選び、DSH プロファイルへインストールします（例：`dsh-egress`）：

```bash
dsh plugin --profile <name> add dsh-egress
```

ローカルのチェックアウトから個別サブパッケージを追加することもできます：

```bash
dsh plugin --profile <name> add ./packages/dsh-egress
```

2. プラグインの読み込みを確認します：

```bash
# macOS / Linux
dsh --profile <name> --dump-config | grep -A4 'dsh-egress'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-egress' -Context 0,4
```

3. 会話から直接ツールを呼び出すか、`0.4.1-alpha.1` のデフォルト PTC（`run_code`）モードで複数の読み取り専用ツールを並列連携させます：

> `egress_check` を使って現在のワークスペースの外部通信ドメインポリシーを検査し、構造化リスク一覧を出力してください。

4. 個別プラグインのアンインストール：

```bash
dsh plugin --profile <name> remove dsh-egress
```

### DSH Desktop マーケットからインストール

すべての PerryLink プラグインは DSH Desktop 内蔵マーケットから閲覧できます：**マーケット → ソース → ソースを追加 → 貼り付け** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 選択**。また **Plugins → Experimental plugins → Custom plugin indexes** からカスタムインデックス `https://raw.githubusercontent.com/PerryLink/perrylink-dsh-suite/main/index.json` を登録することも可能です。インストール時はマーケットの npm 本人確認とユーザー承認が必要です。

## 59 の独立プラグインとツール一覧

各サブパッケージは `packages/<name>` に配置された純粋な Host-only 構成で、ビルド不要・DSH 以外の外部ランタイム依存なし、`0.4.1-alpha.1` 向けの構造化出力と並列安全フラグを備えています：

| パッケージ名 | 登録ツール | 単体テスト数 |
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

## セキュリティ境界と互換性

- **ローカル優先・純 Host-only**：すべてのプラグインはローカルワークスペース内で完結し、外部ネットワーク通信を行わず、DSH 同梱以外のランタイム依存を持ちません。
- **明示的な権限宣言**：読み取り専用分析プラグインは `tools:register` のみを宣言し、状態を永続化するプラグインは `fs:read` と `fs:write` を明示して専用の隠しディレクトリに保存します。
- **互換性マトリクス**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード検証済み）および Node.js `^24.22.3 || >=26.13.1` が必要です。
- **非提携と適用範囲**：DeepSeek 公式とは無関係の独立コミュニティプロジェクトです。コンプライアンス、医療、監査、法務系プラグインは決定論的な事前チェックリストであり、有資格者の専門判断を代替しません。

## 開発・検証・ライセンス

```bash
pnpm install
pnpm run check
pnpm test
pnpm run index
```

- `pnpm run check`：59 パッケージのマニフェスト、ツール名の一意性、メタデータ同期、`index.json`、および多言語 README 同期ゲートを検証します。
- `pnpm test`：スイート全体で 598 件の `node:test` 単体テストを実行します。
- 公開手順とリリース履歴は [`PUBLISH.md`](PUBLISH.md) と [`RELEASES.md`](RELEASES.md) を参照してください。
- ライセンス：Apache-2.0（[`LICENSE`](LICENSE) を参照）。

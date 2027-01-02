# perrylink-dsh-suite

[![npm version](https://img.shields.io/npm/v/perrylink-dsh-suite?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/perrylink-dsh-suite) [![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#보안-경계-및-호환성) [![dshfind downloads](https://dshfind.com/api/badge/PerryLink/perrylink-dsh-suite?metric=downloads)](https://dshfind.com/plugins/PerryLink/perrylink-dsh-suite?ref=badge)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**PerryLink 엔터프라이즈 Host-only 플러그인 모노레포 스위트 — 독립 배포되는 59개의 DeepSeek Harness 플러그인(도구 129개, 단위 테스트 598건)으로 보안 거버넌스, 컴플라이언스 감사, 데이터 엔지니어링, 연구, 의료, 재무 및 멀티 에이전트 협업을 지원합니다.**

<!-- automd:compat -->
> **호환성**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(전 59개 패키지 `0.4.1-alpha.1` PTC 기본 모드 적용: 엄격한 `output.schema` 및 읽기 전용 `isConcurrencySafe`) · Node.js `^24.22.3 || >=26.13.1` · 라이선스 `Apache-2.0` · 최근 검증 `dsh-v0.4.1-alpha.1`(2026-12-29)
<!-- /automd:compat -->

> PerryLink가 유지보수하는 독립 커뮤니티 플러그인 스위트입니다(**DeepSeek 공식과 무관**). 이 저장소는 59개 독립 플러그인 패키지의 모노레포이며 필요한 개별 패키지만 설치해 사용하세요.

## 빠른 시작

1. 아래 목록에서 필요한 독립 플러그인을 선택해 DSH 프로파일에 설치합니다(예: `dsh-egress`):

```bash
dsh plugin --profile <name> add dsh-egress
```

또는 로컬 체크아웃 디렉터리에서 개별 하위 패키지를 설치할 수 있습니다:

```bash
dsh plugin --profile <name> add ./packages/dsh-egress
```

2. 플러그인 마운트 상태를 확인합니다:

```bash
# macOS / Linux
dsh --profile <name> --dump-config | grep -A4 'dsh-egress'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-egress' -Context 0,4
```

3. 대화에서 도구를 직접 호출하거나 `0.4.1-alpha.1` 기본 PTC(`run_code`) 모드에서 여러 읽기 전용 도구를 병렬 조합합니다:

> `egress_check`를 사용해 현재 워크스페이스의 외부 도메인 정책을 검사하고 구조화된 위험 목록을 출력해 주세요.

4. 개별 플러그인 제거:

```bash
dsh plugin --profile <name> remove dsh-egress
```

### DSH Desktop 마켓에서 설치

모든 PerryLink 플러그인은 DSH Desktop 내장 마켓에서 탐색할 수 있습니다: **마켓 → 소스 → 소스 추가 → 붙여넣기** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 선택**. 또한 **Plugins → Experimental plugins → Custom plugin indexes**에서 커스텀 인덱스 `https://raw.githubusercontent.com/PerryLink/perrylink-dsh-suite/main/index.json`를 추가할 수 있습니다. 설치 시 마켓의 npm 신원 검증과 사용자 승인이 필요합니다.

## 59개 독립 플러그인 및 도구 목록

각 하위 패키지는 `packages/<name>`에 위치하며 순수 Host-only 구조(빌드 단계 없음, DSH 외 런타임 의존성 없음)로 `0.4.1-alpha.1` 구조화 출력과 동시성 안전 플래그를 제공합니다:

| 패키지명 | 등록 도구 | 단위 테스트 |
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

## 보안 경계 및 호환성

- **로컬 우선 · 순수 Host-only**: 모든 플러그인은 로컬 워크스페이스에서 동작하며 외부 네트워크 요청을 보내지 않고 DSH 내장 외 런타임 의존성이 없습니다.
- **투명한 권한 선언**: 읽기 전용 분석 플러그인은 `tools:register`만 선언하며, 로컬 상태를 저장하는 플러그인은 `fs:read`와 `fs:write`를 명시하고 전용 숨김 디렉터리에 기록합니다.
- **호환성 매트릭스**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 검증) 및 Node.js `^24.22.3 || >=26.13.1`이 필요합니다.
- **비제휴 및 범위 고지**: DeepSeek 공식과 무관한 독립 커뮤니티 프로젝트입니다. 컴플라이언스·의료·감사·법무 플러그인은 결정론적 사전 점검 도구일 뿐 전문 자격자의 판단을 대체하지 않습니다.

## 개발, 검증 및 라이선스

```bash
pnpm install
pnpm run check
pnpm test
pnpm run index
```

- `pnpm run check`: 59개 패키지 매니페스트, 도구명 고유성, 메타데이터 동기화, `index.json` 및 다국어 README 동기화 게이트를 검증합니다.
- `pnpm test`: 전체 스위트의 598개 `node:test` 단위 테스트를 실행합니다.
- 배포 및 릴리스 안내는 [`PUBLISH.md`](PUBLISH.md)와 [`RELEASES.md`](RELEASES.md)를 참고하세요.
- 라이선스: Apache-2.0([`LICENSE`](LICENSE) 참고).

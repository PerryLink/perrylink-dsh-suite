# perrylink-dsh-suite

[![npm version](https://img.shields.io/npm/v/perrylink-dsh-suite?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/perrylink-dsh-suite) [![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#границы-безопасности-и-совместимость) [![dshfind downloads](https://dshfind.com/api/badge/PerryLink/perrylink-dsh-suite?metric=downloads)](https://dshfind.com/plugins/PerryLink/perrylink-dsh-suite?ref=badge)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Корпоративный Host-only монорепозиторий плагинов PerryLink — 59 независимо публикуемых плагинов для DeepSeek Harness (129 инструментов, 598 модульных тестов) для управления безопасностью, комплаенс-аудита, инженерии данных, исследований, медицины, финансов и мультиагентных сценариев.**

<!-- automd:compat -->
> **Совместимость**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (все 59 пакетов адаптированы к режиму PTC по умолчанию `0.4.1-alpha.1`: строгая `output.schema` и `isConcurrencySafe` только для чтения) · Node.js `^24.22.3 || >=26.13.1` · Лицензия `Apache-2.0` · Последняя проверка `dsh-v0.4.1-alpha.1` (2026-12-29)
<!-- /automd:compat -->

> Независимый пакет сообщества, поддерживаемый PerryLink (**не связан с DeepSeek**). Этот репозиторий является монорепозиторием из 59 отдельных пакетов; устанавливайте только нужные подпакеты.

## Быстрый старт

1. Выберите нужный отдельный плагин из таблицы ниже и установите его в профиль DSH (на примере `dsh-egress`):

```bash
dsh plugin --profile <name> add dsh-egress
```

Или установите отдельный подпакет из локальной копии:

```bash
dsh plugin --profile <name> add ./packages/dsh-egress
```

2. Проверьте подключение плагина:

```bash
# macOS / Linux
dsh --profile <name> --dump-config | grep -A4 'dsh-egress'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-egress' -Context 0,4
```

3. Вызывайте инструменты напрямую в диалоге или объединяйте несколько инструментов только для чтения параллельно в режиме PTC (`run_code`) по умолчанию в `0.4.1-alpha.1`:

> Используй `egress_check` для проверки политики исходящих доменов в текущей рабочей области и выведи структурированный список рисков.

4. Удаление отдельного плагина:

```bash
dsh plugin --profile <name> remove dsh-egress
```

### Установка через DSH Desktop Market

Все плагины PerryLink доступны во встроенном магазине DSH Desktop: **Market → Sources → Add source → вставить** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ выбрать**. Также можно добавить пользовательский индекс в **Plugins → Experimental plugins → Custom plugin indexes**: `https://raw.githubusercontent.com/PerryLink/perrylink-dsh-suite/main/index.json`. Установка по-прежнему требует проверки npm-идентичности и вашего подтверждения.

## 59 независимых плагинов и инструментов

Каждый подпакет расположен в `packages/<name>`, построен по чистой Host-only архитектуре без шага сборки и внешних runtime-зависимостей за пределами DSH, и поддерживает структурированные ответы и флаги конкурентной безопасности для `0.4.1-alpha.1`:

| Пакет | Зарегистрированные инструменты | Тесты |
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

## Границы безопасности и совместимость

- **Локальность и чистый Host-only**: все плагины выполняются локально в рабочей области, не делают несанкционированных сетевых запросов и не имеют внешних runtime-зависимостей вне DSH.
- **Явные права**: плагины только для чтения объявляют лишь `tools:register`; плагины с локальным хранилищем явно объявляют `fs:read` и `fs:write` и сохраняют данные в выделенных скрытых каталогах.
- **Матрица совместимости**: требуется DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (проверено в режиме PTC по умолчанию `0.4.1-alpha.1`) и Node.js `^24.22.3 || >=26.13.1`.
- **Независимость и область применения**: независимый проект сообщества, не связанный с DeepSeek. Плагины комплаенса, медицины, аудита и права предоставляют детерминированные чек-листы и не заменяют лицензированную профессиональную оценку.

## Разработка, проверка и лицензия

```bash
pnpm install
pnpm run check
pnpm test
pnpm run index
```

- `pnpm run check`: проверяет все 59 манифестов, уникальность имен инструментов, синхронизацию метаданных, `index.json` и шлюз синхронизации многоязычных README.
- `pnpm test`: запускает все 598 модульных тестов `node:test`.
- Инструкции по публикации и релизам: см. [`PUBLISH.md`](PUBLISH.md) и [`RELEASES.md`](RELEASES.md).
- Лицензия: Apache-2.0. См. [`LICENSE`](LICENSE).

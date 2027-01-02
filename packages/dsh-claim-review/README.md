# dsh-claim-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 医疗与保险理赔预审插件。** 按确定性规则核查理赔单的必备材料、理赔类型、金额边界、日期逻辑与诊断匹配，并支持批量汇总统计。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-claim-review
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-claim-review
```

在对话中预审理赔单，例如：

> 使用 `claim_check` 核查 `./claims/claim-001.json` 的必备材料、金额区间与诊断编码，再用 `claim_summary` 汇总整批理赔通过率。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-claim-review
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `claim_check` | 单笔理赔预审检查 | 输入 `claim` / `claimPath` 与可选 `rules` / `rulesPath`；存在 `critical` / `high` / `medium` 项时返回 `ok: false` |
| `claim_summary` | 批量理赔汇总统计 | 输入 `claims` / `claimsPath`；输出批次通过率、严重级别分布与异常汇总 |

## 核查规则与边界

- **可配置规则字段**：支持 `requiredDocuments`、`allowedTypes`、`requireDiagnosis`、`diagnosisPatterns`、`diagnosisWhitelist`、`minAmount`、`maxAmount` 与 `maxSubmissionLagDays`。
- **分级判定**：发现 `critical`、`high` 或 `medium` 级别差异时自动标记 `ok: false`。
- **范围声明**：仅作确定性**预审清单**，**不构成**保险理赔裁决或医疗审核结论；若需检测重复理赔或疑似篡改，请配合 `dsh-fraud` 使用。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无状态只读、无外部网络请求，仅声明 `tools:register` 能力。
- **详细文档**：更多规则配置与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

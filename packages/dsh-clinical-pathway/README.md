# dsh-clinical-pathway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 临床路径核查插件。** 对比标准临床路径与实际执行记录，核查完成度、步骤顺序与天数偏差，并为未填变异原因的项自动留出占位。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-clinical-pathway
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-clinical-pathway
```

在对话中触发核查，例如：

> 使用 `pathway_check` 核查 `./data/pathway.json` 与 `./data/actual.json` 的步骤完成度与顺序偏差，并用 `pathway_variance` 计算天数变异。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-clinical-pathway
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `pathway_check` | 核查路径完成度、缺失与顺序冲突 | 输入 `pathway`/`pathwayPath` 与 `actual`/`actualPath`；输出已完成、缺失、可选缺失、计划外项、`orderIssues`、延期步骤、完成率与 `ok` |
| `pathway_variance` | 统计相对预期天数的变异与原因占位 | 输入 `pathway`/`pathwayPath`、`actual`/`actualPath` 与可选 `toleranceDays`（默认 `0`）；输出 `on-time`/`delayed`/`early`、`reasonPlaceholder`、`unexplained`、`totalDeviationDays` 与 `totalDelayDays` |

## 核查规则与边界

- **就绪判定逻辑**：`pathway_check` 在出现必填项缺失、步骤顺序冲突或未知 `stepId` 时返回 `ok: false`；单纯延期不会将 `ok` 置为 `false`。
- **天数与变异原因**：`pathway_variance` 以第 0 天为起点计算各步预期天数；缺省变异原因时自动填充 `reasonPlaceholder: "<variance reason not recorded>"` 并计入 `unexplained`，同时区分带符号偏差总天数（`totalDeviationDays`）与正延迟总天数（`totalDelayDays`）。
- **范围声明**：仅用于行政层面的路径记录核查，**不构成**临床判断或医疗建议；不支持分支路径、班次日历或 EHR 系统对接。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无状态只读、无外部网络请求，仅声明 `tools:register` 能力。
- **详细文档**：更多参数与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

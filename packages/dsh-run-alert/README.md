# dsh-run-alert

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向运行指标快照的只读单次阈值告警评估与规则校验插件。PerryLink 社区第三方插件，与 DSH 官方无隶属关系。

- **版本**：`0.1.3`
- **兼容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **权限**：`tools:register`
- **许可证**：Apache-2.0

## 为什么需要这个插件

在批量运行或 CI 检查结束后，团队常常需要根据失败率、成本、耗时或 Token 用量判断是否触及告警红线，同时希望在规则配置有语法或字段缺陷时能立即发现。`dsh-run-alert` 从本地 `.dsh-alert/rules.json` 只读加载规则，对传入的 `metrics` 执行单时间点滑动均值评估，并清晰区分已触发、未触发（附原因）与无效规则。

## 核心能力与工具

| 工具 | 用途 | 关键输入与输出 |
| --- | --- | --- |
| `alert_check` | 依据规则集评估单次运行指标快照 | 接收 `metrics`（支持标量、数组、`{ values }` 或 `{ samples }`）及可选规则路径；返回 `triggered`、`untriggered`（含未触发原因）、`invalid`（跳过的不合法规则，非致命）与 `summary` |
| `alert_rules` | 列出或校验规则文件 | 接收 `action: "list"` 或 `"validate"`；返回解析后的规则列表或结构校验结果 |

支持规则字段：`metric`（`failureRate` 0–1、`cost`、`durationMs`、`tokens`）、`op`（`>`、`<`、`>=`）、有限数值 `threshold`、正整数 `window`（默认 `1`，对最近 `window` 个数值样本求均值；标量恒为 `samples: 1`）。无效规则会附原因跳过而不中断其余规则评估。

## 安装与启用

```bash
dsh plugin --profile <name> add dsh-run-alert
```

或从本地 monorepo 目录安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-run-alert
```

## 快速上手与配置

1. **校验规则文件**：在项目根目录准备 `.dsh-alert/rules.json`，调用 `alert_rules`（`action: "validate"` 或 `"list"`）确认规则有效。
2. **执行告警评估**：调用 `alert_check` 并传入当次运行的 `metrics` 快照，查看 `triggered`、`untriggered`、`invalid` 与 `summary`。

本插件仅以只读方式读取 `.dsh-alert/rules.json`（文件缺失或非法 JSON 时报错并给出解析路径），不写入任何磁盘状态。

## 边界、安全与文档

- **仅限单时间点评估**：无历史状态存储、无冷却（cooldown）、无去重（dedup）、无迟滞（hysteresis），不支持最大值或分位数（max/percentile）规则。
- **不发送外部通知**：不对接 Slack、邮件或 Webhook，仅返回结构化评估结果供上游流程决策。
- **更多文档**：详见 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 与 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

# dsh-run-trace

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 Agent 运行轨迹的只读汇总与失败原因分类插件。PerryLink 社区第三方插件，与 DSH 官方无隶属关系。

- **版本**：`0.1.2`
- **兼容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **权限**：`tools:register`
- **许可证**：Apache-2.0

## 为什么需要这个插件

排查长轨迹 Agent 运行问题时，人工逐行翻看 JSONL 很难快速看清耗时瓶颈、Token 消耗与失败分布。`dsh-run-trace` 以纯只读方式解析轨迹文件或内联事件，一键输出总览指标、最慢的 5 个工具以及按关键字归类的失败清单。

## 核心能力与工具

| 工具 | 用途 | 关键输入与输出 |
| --- | --- | --- |
| `trace_summarize` | 汇总轨迹耗时、Token、工具调用与状态分布 | 接收 `tracePath` 或内联 `events` 及可选 `limit`（仅保留最近 N 条事件）；返回 `total`、`durationMs`、`tokensIn`、`tokensOut`、`toolCalls`、`failures`、`byStatus` 与前 5 个 `slowestTools` |
| `trace_failures` | 提取失败事件并按类别统计 | 接收 `tracePath` 或内联 `events` 及可选 `limit`（默认 `20`）；为每条失败标注 `category`（`timeout`/`permission`/`tool`/`model`/`context`/`unknown`）并返回 `byCategory` 计数 |

支持 JSON 数组、`{ events }`、单事件对象或 JSONL；无法解析的条目记入 `malformed` 并跳过，不中断整体分析。

## 安装与启用

```bash
dsh plugin --profile <name> add dsh-run-trace
```

或从本地 monorepo 目录安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-run-trace
```

## 快速上手与配置

1. **汇总运行全貌**：将轨迹放在 `.dsh-run-trace/trace.jsonl`（或传入 `tracePath`/`events`），调用 `trace_summarize` 查看总耗时、Token 与 `slowestTools`。
2. **定位失败归类**：调用 `trace_failures` 按 `timeout`/`permission`/`tool`/`model`/`context`/`unknown` 快速分诊。

默认只读路径为 `.dsh-run-trace/trace.jsonl`（可通过 `tracePath` 或内联 `events` 覆盖），不写入任何磁盘文件。

## 边界、安全与文档

- **关键字分诊提示**：失败分类基于关键字匹配，仅用于初步分诊而非根因分析。
- **纯只读分析**：插件自身不采集轨迹、不关联父子 Span、不读取厂商账单；Token 统计精度取决于轨迹事件本身。
- **更多文档**：详见 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 与 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

# dsh-run-diff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向两次运行记录的只读聚合差异对比插件，快速量化步数、Token、耗时、工具调用与失败变化。PerryLink 社区第三方插件，与 DSH 官方无隶属关系。

- **版本**：`0.1.2`
- **兼容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **权限**：`tools:register`
- **许可证**：Apache-2.0

## 为什么需要这个插件

升级提示词、切换模型或调整工具链后，人工翻看两份运行日志很难一眼看出步数、Token 消耗、耗时以及工具与失败分布到底变了多少。`dsh-run-diff` 以只读方式对比两次运行（支持内联数组、`{ events }`、JSON 或 JSONL），直接输出聚合增量与按绝对变化排序的 `topChanges`。

## 核心能力与工具

| 工具 | 用途 | 关键输入与输出 |
| --- | --- | --- |
| `diff_runs` | 对比两次运行的聚合统计、工具分布与失败变化 | 接收 `a`/`aPath` 与 `b`/`bPath`（默认读取 `.dsh-run-diff/a.json` 与 `.dsh-run-diff/b.json`）；返回 `steps`、`tokensIn`、`tokensOut`、`durationMs` 差值，`tools.{added,removed,changed,unchanged}`、`failures.{added,removed,changed}` 以及按绝对变化量排序的 `topChanges` |

容错规则：JSONL 中无法解析的行会统计到 `malformed` 而不会中断比对；负数或非数字指标按 `0` 处理。

## 安装与启用

```bash
dsh plugin --profile <name> add dsh-run-diff
```

或从本地 monorepo 目录安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-run-diff
```

## 快速上手与配置

1. **使用默认文件对比**：将基线与新运行轨迹放入 `.dsh-run-diff/a.json` 与 `.dsh-run-diff/b.json`，直接调用 `diff_runs`。
2. **自定义路径或内联事件**：通过 `a`/`aPath` 与 `b`/`bPath` 传入 JSON、JSONL、事件数组或 `{ events }`，查看核心指标增量、`tools`/`failures` 变更及 `topChanges`。

本插件纯只读运行，无需全局配置，也不向磁盘写入任何状态。

## 边界、安全与文档

- **仅聚合统计对比**：不会重跑或恢复轨迹，不按事件 ID 逐条配对，不对齐时间戳，不对比提示词/输出文本，不按单个工具归因 Token，也不自动下达“是否回归”的裁决。
- **零写入安全**：仅读取指定输入文件，不修改原轨迹也不生成额外状态文件。
- **更多文档**：详见 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 与 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

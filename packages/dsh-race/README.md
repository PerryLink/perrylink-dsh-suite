# dsh-race

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向多模型对比赛（Model Race）的只读运行规划与加权量表评分插件。PerryLink 社区第三方插件，与 DSH 官方无隶属关系。

- **版本**：`0.1.2`
- **兼容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **权限**：`tools:register`
- **许可证**：Apache-2.0

## 为什么需要这个插件

在做多模型横向评测前，团队需要先算清“模型 × 提示词”的组合规模与预估抽象成本，跑完后再按统一加权量表决出胜者与分差。`dsh-race` 将赛程展开与加权计分独立为确定性、只读的本地工具，避免把预算规划与模型调用耦合在一起。

## 核心能力与工具

| 工具 | 用途 | 关键输入与输出 |
| --- | --- | --- |
| `race_plan` | 将竞赛配置展开为模型 × 提示词运行矩阵并估算成本 | 接收内联 `race` 或自定义 `path`（默认读取 `.dsh-race/races.json`）；省略 `prompts` 时回退使用 `task` 文本；返回每次运行成本、预估总成本、最低成本模型与最高质量模型 |
| `race_score` | 按加权量表对各模型得分进行核算与排名 | 接收 `{ model, scores }` 列表与 `{ criteria }` 或 `{ weights, max }` 量表；分值钳制在 `0..max`、缺失或非数字按 `0` 处理；同分依次按更低 `cost` 与模型名打破平局；返回 `winner`、分差 `gap`、`ties` 与缺失模型列表 |

## 安装与启用

```bash
dsh plugin --profile <name> add dsh-race
```

或从本地 monorepo 目录安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-race
```

## 快速上手与配置

1. **展开赛程与成本预算**：准备 `.dsh-race/races.json`（或通过 `path` / 内联 `race` 传入），调用 `race_plan` 查看模型 × 提示词矩阵、总预估成本与最优候选。
2. **加权量表计分**：评测完成后，将各模型人工或外部打分传入 `race_score` 并指定 `{ criteria }`（或 `{ weights, max }`），获得胜出模型、领先分差与平局明细。

插件以只读方式读取 `.dsh-race/races.json`（可覆盖），不向磁盘写入任何状态。

## 边界、安全与文档

- **仅限规划与计分**：并非模型路由器；不会调用任何大模型 API、执行提示词、测量延迟或自动验证答案真伪。
- **抽象成本单位**：`cost` 为调用方自定义的无量纲成本单位，不绑定特定厂商实时报价。
- **更多文档**：详见 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 与 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

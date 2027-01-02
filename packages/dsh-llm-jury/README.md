# dsh-llm-jury

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向多模型评审投票收集、置信度加权计票与分歧统计的本地 DSH 插件（版本 `0.1.3`）。

> 独立第三方插件（由 `perrylink` 维护），与 DSH 核心项目或任何模型厂商无隶属或背书关系。

## 功能概览

`dsh-llm-jury` 使用本地 `.dsh-vote/votes.json`（原子替换写入，可通过 `path` 覆盖）记录投票并注册两个工具：

- `vote_collect`：向指定问题追加一条 `{ model, answer, confidence, weight? }` 投票；拒绝空白问题或空白答案，`confidence` 范围 `0..1`（默认 `0.5`），`weight` 非负（默认 `1`）。
- `vote_tally`（只读）：忽略大小写与多余空白对等价答案聚类，计算胜出答案、有效权重（`weight × confidence`）占比、`agreement`、`disagreement = 1 - agreement` 与异议列表，并给出共识等级：`unanimous`（仅 1 组）、`strong`（≥75%）、`lean`（≥50%）、`split`（<50%）、`none`（无投票）。

## 安装与环境要求

```bash
dsh plugin --profile <name> add dsh-llm-jury
```

或在 monorepo 中通过本地路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-llm-jury
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 声明能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 对同一评审问题多次调用 `vote_collect` 录入不同模型的答案、置信度与权重。
2. 调用 `vote_tally` 查看加权胜出项、共识等级（`unanimous`/`strong`/`lean`/`split`/`none`）与异议详情。

## 边界与限制

- 仅对自报数据执行加权算术汇总，不代表事实真值或权威裁判。
- 不校验答案正确性、不检测重复投票，也不对模型身份做加密认证。

## 文档与许可证

- [详细说明](docs/DETAIL.md) · [市场介绍（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截图分镜](docs/SCREENSHOT-STORYBOARD.md)
- 许可证：Apache-2.0（[LICENSE](LICENSE)）

# dsh-litigation-timeline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向诉讼案卷文本的日期事件抽取、阶段缺口分析与 Markdown/CSV 导出 DSH 插件（版本 `0.1.2`）。

> 独立第三方插件（由 `perrylink` 维护），与 DSH 核心项目或任何法院/电子卷宗系统无隶属或背书关系。

## 功能概览

`dsh-litigation-timeline` 默认不写入状态文件（仅在指定 `outputPath` 时落盘导出），注册三个工具：

- `timeline_extract`：扫描 `text` 或 `textPath`，按时间顺序返回 `{ date, text, raw, line, index }`；支持 `2026-01-02`、`2026年1月2日`、`Jan 2, 2026`、`2 January 2026`，跳过非法日历日期（如 `2026-02-30`），单行多日期自动拆分为多条事件。
- `timeline_gaps`：基于 `timeline`/`timelinePath` 与可选 `stages`，计算相邻时间间隔、最大间隔、已匹配/缺失阶段及阶段覆盖率；内置默认阶段 `filing`/`service`/`answer`/`discovery`/`trial`/`judgment`（含中文别名：立案/送达/答辩/证据交换/开庭/判决）。
- `timeline_export`：导出 `md` 或 `csv`；仅在传入 `outputPath` 时写盘并自动建父目录；CSV 输出对公式前缀单元格自动加 `'` 防注入。

## 安装与环境要求

```bash
dsh plugin --profile <name> add dsh-litigation-timeline
```

或在 monorepo 中通过本地路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-litigation-timeline
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 声明能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 用 `timeline_extract` 从案情纪要或文本文件中抽取带日期事件。
2. 用 `timeline_gaps` 检查阶段覆盖情况与最大时间间隔。
3. 用 `timeline_export` 输出 Markdown 或防公式注入的 CSV 时间轴。

## 边界与免责声明

- 仅作按行、按显式日期驱动的起草辅助工具，不构成法律意见或法院卷宗系统。
- 不解析相对日期、日期区间或法定诉讼时效/期间规则；阶段匹配基于关键词；间隔仅按自然日计算。

## 文档与许可证

- [详细说明](docs/DETAIL.md) · [市场介绍（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截图分镜](docs/SCREENSHOT-STORYBOARD.md)
- 许可证：Apache-2.0（[LICENSE](LICENSE)）

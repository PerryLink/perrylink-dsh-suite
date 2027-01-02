# dsh-grading

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 的无状态评分量规（Rubric）计算器与校验工具：基于人工给定分项得分计算加权百分制成绩并生成待评清单。

> **非官方与非隶属声明**：`dsh-grading` 由 PerryLink 独立维护，属于社区插件，与 DSH 官方项目无官方隶属、背书或授权关系。

## 核心能力

- **单份作业计分（`grade_submission`）**：按量规核算提交项成绩；`scores` 支持 `id → score` 映射或 `{ id, score, comment }` 数组；省略 `scores` 时自动生成待评分表。
- **量规校验与清单（`grade_rubric`）**：支持 `action: "validate"` 校验量规结构，或 `action: "list"` 列出各项 `id`、权重与满分。
- **加权百分制与边界钳制**：采用 `Σ(score × weight) / Σ(maxScore × weight) × 100` 计算加权百分比；单项分值自动钳制到 `[0, maxScore]`；部分评分时标记 `complete: false`、列出 `pending` 项，并仅就已评分维度计算百分比。
- **纯无状态执行**：支持内联参数或 `rubricPath`/`submissionPath`/`scoresPath` 文件读取，不向磁盘写入任何状态。

## 安装方式

```bash
dsh plugin --profile <name> add dsh-grading
```

从本地 Monorepo 路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-grading
```

## 工具与输入方式

- **`grade_submission`**：传入量规与人工分项打分（或省略 `scores` 生成待评表），输出汇总百分比、明细与待评项。
- **`grade_rubric`**：校验评分量规合法性或输出所有评分项的权重与满分配置。

## 运行环境与权限

- **DSH 版本**：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包版本**：`0.1.3`
- **声明权限**：`tools:register`

## 使用边界与许可证

本插件仅是评分量规计算器，并非阅卷官：所有分项得分均需人工提供，插件不对文本质量做主观评判，也不具备查重或抄袭检测能力。本项目采用 Apache-2.0 许可证。

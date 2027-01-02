# dsh-grading

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 的無狀態評分量規（Rubric）計算器與校驗工具：依據人工給定分項得分計算加權百分制成績並產生待評清單。

> **非官方與非隸屬聲明**：`dsh-grading` 由 PerryLink 獨立維護，屬於社群外掛，與 DSH 官方專案無官方隸屬、背書或授權關係。

## 核心能力

- **單份提交計分（`grade_submission`）**：依量規核算提交成績；`scores` 支援 `id → score` 對照或 `{ id, score, comment }` 陣列；省略 `scores` 時自動產生待評分表。
- **量規校驗與清單（`grade_rubric`）**：支援 `action: "validate"` 校驗量規結構，或 `action: "list"` 列出各項 `id`、權重與滿分。
- **加權百分制與邊界鉗制**：採 `Σ(score × weight) / Σ(maxScore × weight) × 100` 計算加權百分比；單項分數自動鉗制至 `[0, maxScore]`；部分評分時標示 `complete: false`、列出 `pending` 項目，並僅就已評分項目計算百分比。
- **純無狀態執行**：支援內聯參數或 `rubricPath`/`submissionPath`/`scoresPath` 檔案讀取，不寫入任何磁碟狀態。

## 安裝方式

```bash
dsh plugin --profile <name> add dsh-grading
```

從本地 Monorepo 路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-grading
```

## 工具與輸入方式

- **`grade_submission`**：傳入量規與人工分項給分（或省略 `scores` 產生待評表），輸出加權百分比、明細與待評項目。
- **`grade_rubric`**：校驗評分量規合法性或列出所有評分項目的權重與滿分設定。

## 執行環境與權限

- **DSH 版本**：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件版本**：`0.1.3`
- **聲明權限**：`tools:register`

## 使用邊界與授權條款

本外掛僅為評分量規計算器，並非閱卷官：所有分項分數皆由人工提供，外掛不對文本品質作主觀評斷，亦不具備查重或抄襲偵測能力。本專案採用 Apache-2.0 授權條款。

# dsh-fraud

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 的本地交易異常啟發式篩查外掛：內建 6 類常見費用／採購異常偵測器與規則校驗，不寫入本地狀態。

> **非官方與非隸屬聲明**：`dsh-fraud` 由 PerryLink 獨立維護，屬於社群外掛，與 DSH 官方專案無官方隸屬、背書或授權關係。

## 核心能力

- **交易啟發式掃描（`fraud_scan`）**：接收內聯 `txns` 或檔案 `txnsPath` 與選填 `rules`/`rulesPath`，輸出命中 `findings`、0–100 分流分 `score`、`summary` 及生效規則來源；非數值 `amount` 列自動略過並計入 `summary.skipped`。
- **6 類內建偵測器**：重複發票（相同 `invoiceId` 或相同供應商＋金額＋日期）、整額交易（整數且 `>= roundMinAmount`）、週末／假日交易（週六／週日或 `holidays` 清單中的 `YYYY-MM-DD`）、拆分交易（`splitWindowDays` 視窗內 `>= splitMinCount` 筆均 `< splitThreshold` 且合計 `>= splitThreshold`）、供應商與員工同名（規範化英數比對）、超限額交易（`abs(amount) > overThreshold`，設為 `0` 關閉）。
- **規則查詢與校驗（`fraud_rules`）**：`action: "list"`（預設）顯示現行生效規則；`action: "validate"` 檢查規則物件並回傳 `errors` 與 `warnings`。
- **分流權重評分**：依嚴重度加權累加（`critical: 30`、`high: 15`、`medium: 8`、`low: 3`、`info: 0`），上限 `100`，僅供人工覆核排序而非詐欺機率。

## 安裝方式

```bash
dsh plugin --profile <name> add dsh-fraud
```

從本地 Monorepo 路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-fraud
```

## 工具與規則來源

- **`fraud_scan`**：執行交易掃描並產出分流報告；不寫入任何狀態檔案，若存在 `.dsh-fraud/rules.json` 則優先讀取，否則使用內建預設規則。
- **`fraud_rules`**：列出現行生效規則或校驗自訂規則設定。

## 執行環境與權限

- **DSH 版本**：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件版本**：`0.1.3`
- **聲明權限**：`tools:register`

## 使用邊界與授權條款

本外掛僅提供規則啟發式初篩與分流排序，不構成詐欺定性證據，亦不得單獨作為拒付、紀律處分或法律行動的唯一依據。本專案採用 Apache-2.0 授權條款。

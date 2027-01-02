# dsh-tax-reconcile

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH（DeepSeek Shell）的唯讀三方稅務對帳外掛，依發票號（`no`）核對發票、納稅申報與總帳三組結構化紀錄，快速定位漏報、漏入帳以及金額與稅額差異。

> **獨立性聲明**：本外掛為 PerryLink 維護的獨立社群專案，與 DeepSeek 及 DSH 官方團隊無隸屬關係。

## 核心能力

- **三方勾稽核對（`tax_reconcile`）**：支援直接傳入內聯 `invoices` / `filings` / `ledger` 陣列，或指定路徑 `invoicesPath` / `filingsPath` / `ledgerPath`，並支援 `format: "json" | "csv"` 輸出。
- **差異與異常彙總**：讀取 `{ no, date, amount, tax }` 紀錄，以發票集為基準依 `no` 比對，輸出 `matched`、`missingInFiling`、`missingInLedger`、`amountDiffs` 與 `taxDiffs`（帶符號差值，預設容差 `0.01`）。
- **孤立項與資料品質計數**：統計 `orphanFilings`、`orphanLedger`、無效紀錄數以及重複發票號數量，協助快速識別來源表異常資料。

## 安裝與設定

```bash
dsh plugin --profile <name> add dsh-tax-reconcile
# 或從本地 monorepo 複製路徑安裝
dsh plugin --profile <name> add ./packages/dsh-tax-reconcile
```

權限聲明：`tools:register`。相容性：DSH `>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。

## 使用範例

```json
{
  "tool": "tax_reconcile",
  "arguments": {
    "invoicesPath": ".dsh-tax/invoices.json",
    "filingsPath": ".dsh-tax/filings.json",
    "ledgerPath": ".dsh-tax/ledger.json",
    "format": "json"
  }
}
```

亦支援直接傳入內聯陣列進行一次性對帳，或切換 `format: "csv"` 匯出表格結果供覆核。

## 資料輸入與邊界

- **唯讀預設路徑**：預設讀取 `.dsh-tax/invoices.json`、`.dsh-tax/filings.json`、`.dsh-tax/ledger.json`（相容裸陣列或含對應鍵/`records` 之物件，檔案缺失視為空陣列），外掛不寫入任何檔案。
- **使用邊界**：僅依 `no` 欄位比對（保留 `date` 欄位但不做日期核對）；以發票集合為基準，申報或總帳中的孤立項僅計數不逐筆回傳；重複發票號僅保留首筆紀錄；僅處理純數字，不提供匯率換算、進位規則、稅率計算或 PDF/Office 匯入；結果僅供覆核輔助，不構成稅務建議。

## 文件與授權

- 詳細技術說明：`docs/DETAIL.md`
- 市場與展示素材：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- 開源授權：Apache-2.0

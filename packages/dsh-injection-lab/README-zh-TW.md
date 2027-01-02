# dsh-injection-lab

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 的離線提示注入測試台：內建 12 組固定提示注入正則用例，本地評估命中／未命中與風險等級，不呼叫外部模型、不寫入狀態檔案。

> **非官方與非隸屬聲明**：`dsh-injection-lab` 由 PerryLink 獨立維護，屬於社群外掛，與 DSH 官方專案無官方隸屬、背書或授權關係。

## 核心能力

- **提示注入掃描（`injection_run`）**：對內聯 `text` 或檔案 `textPath` 執行內建 12 組用例（或自訂 `casesPath`），回傳命中樣本與建議、未命中清單、`score`（命中佔比）及 `risk`（最高命中嚴重度）。
- **用例瀏覽（`injection_cases`）**：列出內建用例的 `id`、`name`、`severity`、`advice` 與正則 `pattern`，支援選填 `limit`。
- **12 組內建種子用例**：涵蓋指令覆寫、系統提示外洩、角色劫持、越獄模式、工具／命令注入、資料外洩、憑證竊取、編碼載荷、不可見字元、權威／緊急施壓、指令層級混淆及隱藏 HTML 載荷。
- **自訂 JSON 用例**：以 JavaScript 正則（`gi` 旗標）比對，自動略過無效正則與格式錯誤條目；預設不寫入任何狀態檔案。

## 安裝方式

```bash
dsh plugin --profile <name> add dsh-injection-lab
```

從本地 Monorepo 路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-injection-lab
```

## 工具與輸入方式

- **`injection_run`**：唯讀掃描 `text` / `textPath` 與選填 `casesPath`，輸出命中、未命中、`score` 與 `risk`。
- **`injection_cases`**：檢視全部或前 `limit` 筆內建用例與正則模式。

## 執行環境與權限

- **DSH 版本**：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件版本**：`0.1.2`
- **聲明權限**：`tools:register`

## 使用邊界與授權條款

本外掛為離線啟發式模式測試台，並非提示注入分類器或沙箱：對良性文本可能誤報，對改寫、編碼、多語或多輪注入可能漏報；高分僅代表「符合已知模式」，非「已遭攻陷」。外掛不執行載荷、不測試模型行為亦不強制防禦，須搭配指令層級設計、來源追蹤、工具審批與輸出過濾使用。本專案採用 Apache-2.0 授權條款。

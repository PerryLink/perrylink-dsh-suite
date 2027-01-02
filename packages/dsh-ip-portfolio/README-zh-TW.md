# dsh-ip-portfolio

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 的本地智慧財產權組合台帳外掛：管理專利、商標與著作權資產，核查欄位完整度與續費視窗，並匯出 Markdown 或 CSV 報告。

> **非官方與非隸屬聲明**：`dsh-ip-portfolio` 由 PerryLink 獨立維護，屬於社群外掛，與 DSH 官方專案無官方隸屬、背書或授權關係。

## 核心能力

- **資產登記（`ip_add`）**：向本地組合新增專利（`patent`）、商標（`trademark`）或著作權（`copyright`）項目；省略 `id` 自動產生，重複 `id` 自動加後綴；狀態支援 `draft`/`pending`/`active`（預設）/`expired`/`abandoned`/`renewed`。
- **完整度與續費核查（`ip_check`）**：檢出缺失欄位、無效日期、日期順序錯誤、已過期資產、進入可設定續費視窗的資產及缺少續費日期的項目。
- **報告匯出（`ip_report`）**：將組合渲染為 Markdown 或 CSV，僅於提供 `outPath` 時寫入檔案。
- **純 JSON 本地台帳**：預設儲存於 `.dsh-ip/portfolio.json`（可由 `portfolioPath` 覆寫）。

## 安裝方式

```bash
dsh plugin --profile <name> add dsh-ip-portfolio
```

從本地 Monorepo 路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-ip-portfolio
```

## 工具與狀態檔案

- **`ip_add` / `ip_check` / `ip_report`**：讀寫 `.dsh-ip/portfolio.json`（`{ "assets": [...] }`），並可依需求經 `outPath` 匯出 Markdown 或 CSV。

## 執行環境與權限

- **DSH 版本**：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件版本**：`0.1.3`
- **聲明權限**：`tools:register`、`fs:read`、`fs:write`

## 使用邊界與授權條款

本外掛僅為本地台帳與續費提醒輔助工具，不構成法律意見；不查詢官方登記簿，不核驗權屬，亦不代辦續費，所有期限皆須向主管機關官方紀錄確認。本專案採用 Apache-2.0 授權條款。

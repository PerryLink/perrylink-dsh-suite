# dsh-incident

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 的本地單檔事件台帳與覆盤報告外掛：支援事件建單、狀態／時間軸／行動項更新，以及含嚴重度統計與 MTTR 的 Markdown 報告輸出。

> **非官方與非隸屬聲明**：`dsh-incident` 由 PerryLink 獨立維護，屬於社群外掛，與 DSH 官方專案無官方隸屬、背書或授權關係。

## 核心能力

- **事件建單（`incident_open`）**：新增事件，支援 `title`、選填 `id`（預設自動產生 `INC-N`）、`severity`、`status`、時間戳、`rootCause`、`timeline` 與 `actions`。
- **增量更新（`incident_update`）**：依 `id` 更新事件——替換 `status`/`severity`/`rootCause`/時間戳，附加 `timeline` 與 `actions`；切換至 `resolved` 自動填入 `resolvedAt`，切離則自動清除。
- **報告與 MTTR 統計（`incident_report`）**：產出單一 `id` 或全量事件台帳的 Markdown 報告（含嚴重度統計與 MTTR），可透過 `outPath` 寫入檔案。
- **別名規範化與 MTTR 口徑**：自動對應 `sev1`–`sev4` → `critical`/`high`/`medium`/`low`、`closed`/`fixed` → `resolved`、`triage`/`ack` → `investigating`；MTTR 為具備可解析時間戳之 `resolved` 事件 `resolvedAt - startedAt`（缺 `startedAt` 時回退 `detectedAt`）的平均值。

## 安裝方式

```bash
dsh plugin --profile <name> add dsh-incident
```

從本地 Monorepo 路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-incident
```

## 工具與狀態檔案

- **`incident_open` / `incident_update` / `incident_report`**：讀寫單一本地台帳 `.dsh-incident/incidents.json`。
- **單檔台帳**：適合個人或單執行緒值班紀錄，並可透過 `outPath` 匯出 Markdown 覆盤報告。

## 執行環境與權限

- **DSH 版本**：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件版本**：`0.1.2`
- **聲明權限**：`tools:register`、`fs:read`、`fs:write`

## 使用邊界與授權條款

本外掛為無併發控制的單檔本地台帳（同時寫入可能覆蓋），不發送告警呼叫，不與 PagerDuty/Jira/告警系統同步，亦不對時間戳進行時區正規化。本專案採用 Apache-2.0 授權條款。

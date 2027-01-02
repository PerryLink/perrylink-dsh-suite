# dsh-scheduler-plus

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 疊加在官方 `schedule` 能力之上的間隔任務帳本外掛，提供相依關係、重試次數與兩階段派發追蹤。PerryLink 社群第三方外掛，與 DSH 官方無隸屬關係。

- **版本**：`0.1.2`
- **相容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **權限**：`tools:register`、`fs:read`、`fs:write`
- **授權條款**：Apache-2.0

## 為什麼需要這個外掛

官方 `schedule` 適合定時提醒與提示詞觸發，而鏈式資料或報表管線往往還需要任務相依、失敗重試預算與明確派發紀錄。`dsh-scheduler-plus` 在本機維護獨立的 JSON 任務帳本（不變動官方排程），透過兩階段派發模式管理任務狀態與下次到期時間。

## 核心能力與工具

| 工具 | 用途 | 關鍵輸入與輸出 |
| --- | --- | --- |
| `job_add` | 向任務帳本新增間隔任務 | 接收 `{ intervalMinutes, command, dependsOn, retries }`；預設由命令派生 `id` 並拒絕重複 `id` |
| `job_list` | 檢視全部任務狀態與阻塞資訊 | 回傳各任務狀態（`pending`/`ok`/`running`/`failed`/`done`）、下次執行時間、是否到期、阻塞相依與失敗計數 |
| `job_run` | 兩階段派發與回執紀錄 | 首次呼叫回傳到期命令並標為 `running`；再次傳入 `id` 與 `result: "ok" | "failed"` 紀錄結果並排定下次執行；指定 `id` 可提前派發未到期任務 |

相依任務在至少成功完成一次（`ok` 或 `done`）後即視為滿足；每次失敗消耗一次重試，重試預算用盡後轉為 `failed` 且不再到期，直到人工編輯帳本。

## 安裝與啟用

```bash
dsh plugin --profile <name> add dsh-scheduler-plus
```

或從本機 monorepo 目錄安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-scheduler-plus
```

## 快速上手與設定

1. **登記鏈式任務**：呼叫 `job_add` 依序登記上下游任務（以 `dependsOn` 關聯），儲存於 `.dsh-jobs/jobs.json`。
2. **兩階段派發與回執**：先呼叫 `job_run` 取得到期命令由 Agent/人工執行，再呼叫 `job_run { id, result: "ok" | "failed" }` 回填結果。

預設帳本檔為 `.dsh-jobs/jobs.json`（`{ "version": 1, "jobs": [...] }`）。

## 邊界、安全與文件

- **與官方 `schedule` 嚴格隔離**：絕不列舉、修改、暫停或取消官方排程任務。
- **不啟動程序、無背景計時器**：`job_run` 僅回傳待執行命令並紀錄回執，不呼叫 Shell；到期狀態於呼叫時即時計算；當機遺留的 `running` 任務需以 `job_run { id, result: "failed" }` 解鎖；單檔本機 JSON 無鎖、無多機協調，也不解析 Cron 表達式。
- **更多文件**：詳見 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 與 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

# dsh-run-trace

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 Agent 執行軌跡的唯讀彙總與失敗原因分類外掛。PerryLink 社群第三方外掛，與 DSH 官方無隸屬關係。

- **版本**：`0.1.3`
- **相容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **權限**：`tools:register`
- **授權條款**：Apache-2.0

## 為什麼需要這個外掛

排查長軌跡 Agent 執行問題時，人工逐行檢視 JSONL 難以快速看出耗時瓶頸、Token 用量與失敗分布。`dsh-run-trace` 以純唯讀方式解析軌跡檔或內聯事件，一鍵輸出總覽指標、最慢的 5 個工具與依關鍵字歸類的失敗清單。

## 核心能力與工具

| 工具 | 用途 | 關鍵輸入與輸出 |
| --- | --- | --- |
| `trace_summarize` | 彙總軌跡耗時、Token、工具呼叫與狀態分布 | 接收 `tracePath` 或內聯 `events` 及可選 `limit`（僅保留最近 N 筆）；回傳 `total`、`durationMs`、`tokensIn`、`tokensOut`、`toolCalls`、`failures`、`byStatus` 與前 5 個 `slowestTools` |
| `trace_failures` | 擷取失敗事件並按類別統計 | 接收 `tracePath` 或內聯 `events` 及可選 `limit`（預設 `20`）；為每筆失敗標註 `category`（`timeout`/`permission`/`tool`/`model`/`context`/`unknown`）並回傳 `byCategory` 計數 |

支援 JSON 陣列、`{ events }`、單事件物件或 JSONL；無法解析的條目計入 `malformed` 並跳過，不中斷分析。

## 安裝與啟用

```bash
dsh plugin --profile <name> add dsh-run-trace
```

或從本機 monorepo 目錄安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-run-trace
```

## 快速上手與設定

1. **彙總執行全貌**：將軌跡置於 `.dsh-run-trace/trace.jsonl`（或傳入 `tracePath`/`events`），呼叫 `trace_summarize` 檢視總耗時、Token 與 `slowestTools`。
2. **定位失敗歸類**：呼叫 `trace_failures` 依 `timeout`/`permission`/`tool`/`model`/`context`/`unknown` 快速分診。

預設唯讀路徑為 `.dsh-run-trace/trace.jsonl`（可由 `tracePath` 或內聯 `events` 覆寫），不寫入任何磁碟檔。

## 邊界、安全與文件

- **關鍵字分診提示**：失敗分類基於關鍵字比對，僅供初步分診而非根因分析。
- **純唯讀分析**：外掛本身不擷取軌跡、不關聯父子 Span、不讀取廠商帳單；Token 精準度取決於軌跡事件本身。
- **更多文件**：詳見 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 與 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

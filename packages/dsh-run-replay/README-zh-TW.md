# dsh-run-replay

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 將 Agent 執行軌跡轉換為可重放回歸計畫，並以確定性 SHA-256 雜湊比對實際呼叫步驟與結果。PerryLink 社群第三方外掛，與 DSH 官方無隸屬關係。

- **版本**：`0.1.2`
- **相容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **權限**：`tools:register`、`fs:read`、`fs:write`
- **授權條款**：Apache-2.0

## 為什麼需要這個外掛

回歸驗證 Agent 工具鏈時，團隊需要把既有的執行軌跡固化為可覆核的步驟計畫，再核對新執行的呼叫順序與輸出是否一致。`dsh-run-replay` 從 JSON/JSONL 軌跡提取工具步驟、參數摘要與預期結果雜湊，並與實際執行結果比對，列出缺失、亂序、不一致與額外呼叫。

## 核心能力與工具

| 工具 | 用途 | 關鍵輸入與輸出 |
| --- | --- | --- |
| `replay_plan` | 從軌跡提取可重放工具步驟計畫 | 接收 `tracePath` 或內聯 `events`；產生含 `tool`、`eventIndex`、`ts`、`args`（`keys`/`chars`/`preview`/`hash`）與 `expected`（`status`/`resultHash`/`errorHash`）的計畫；除非 `dryRun: true`，否則寫入 `.dsh-run-replay/plan.json` |
| `replay_diff` | 將回放計畫與實際呼叫結果進行結構化比對 | 接收 `planPath`/內聯 `plan` 與 `actualPath`/內聯 `actual`；回傳 `ok`、計數及 `missing`、`order`、`mismatch`、`unexpected` 清單（計畫有結果雜湊而實際缺失時回報 `missing-result`） |

支援 JSON 陣列、`{ events }`、單事件物件或 JSONL，自動辨識常見工具與參數/結果欄位，損壞條目計數跳過；參數與結果皆以排序鍵規範化 JSON 計算 SHA-256。

## 安裝與啟用

```bash
dsh plugin --profile <name> add dsh-run-replay
```

或從本機 monorepo 目錄安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-run-replay
```

## 快速上手與設定

1. **產生回歸計畫**：將基準軌跡置於 `.dsh-run-replay/trace.jsonl`（或傳入 `tracePath`/`events`），呼叫 `replay_plan` 產出 `.dsh-run-replay/plan.json`。
2. **比對實際執行**：由呼叫方重跑工具並將結果置於 `.dsh-run-replay/actual.json`（或傳入 `actualPath`/`actual`），執行 `replay_diff` 檢查缺失、亂序與結果漂移。

預設狀態路徑：`.dsh-run-replay/trace.jsonl`、`.dsh-run-replay/plan.json`、`.dsh-run-replay/actual.json`（均可參數覆寫）。

## 邊界、安全與文件

- **不重新執行工具**：僅建立與比對回放計畫，實際執行由呼叫方負責；不擷取環境變數，亦無法證明網路或資料庫呼叫具冪等性。
- **結構雜湊限制**：計畫僅保存參數摘要而非完整參數，無法僅憑計畫重建原呼叫；雜湊嚴格區分 JSON 型別（如 `1` 與 `"1"` 雜湊不同），自訂欄位需預先轉換。
- **更多文件**：詳見 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 與 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

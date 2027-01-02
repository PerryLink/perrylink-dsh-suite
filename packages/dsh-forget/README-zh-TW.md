# dsh-forget

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 紀錄保留與遺忘策略外掛。** 依紀錄 `type` 與保留天數規則規劃 `delete`、`redact` 或 `keep` 動作；規劃階段唯讀，套用階段預設 `dryRun: true` 預覽且絕不覆寫來源檔案，避免誤刪資料。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-forget
# 或從本地目錄安裝
dsh plugin --profile <name> add ./packages/dsh-forget
```

在對話中觸發規劃與安全套用，例如：

> 使用 `forget_plan` 對 `.dsh-forget/records.json` 產生保留與去識別化計畫，確認後再呼叫 `forget_apply`（`dryRun: false`）寫入目標輸出檔。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-forget
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `forget_plan` | 唯讀規劃每筆紀錄的保留/去識別化/刪除動作 | 讀取規則與紀錄（JSON 陣列、`{ "records": [...] }`、單物件或 JSONL）；回傳每筆 `action`、計數、`ageDays` 與命中規則 ID |
| `forget_apply` | 預覽或將策略結果寫入新輸出檔案 | 預設 `dryRun: true` 僅預覽；設 `dryRun: false` 時寫入 `outputPath`（預設 `.dsh-forget/records.applied.json`）並拒絕覆寫來源檔 |

## 規則、狀態檔案與邊界

- **比對與遮蔽機制**：規則依序比對且**首筆命中生效**；`olderThanDays` 以 `>=` 比對 `now`（無合法時間戳記不命中年齡規則，`ageDays` 為 `-1`）；`redact` 保留中繼資料（`id`/`type`/時間戳記/`tags`/`tenant`），其餘欄位替換為 `[REDACTED]` 並記錄 `redactedFields`。
- **預設狀態檔案**：`.dsh-forget/rules.json`、`.dsh-forget/records.json` 與 `.dsh-forget/records.applied.json`；絕不修改來源紀錄檔。
- **範圍聲明**：本外掛為紀錄轉換工具，**不是**安全抹除工具；無法保證從備份、快照或外部日誌中實體銷毀資料，亦不證明原始資料不可復原。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無外部網路請求，宣告 `tools:register`、`fs:read` 與 `fs:write` 能力。
- **詳細文件**：更多參數與範例見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

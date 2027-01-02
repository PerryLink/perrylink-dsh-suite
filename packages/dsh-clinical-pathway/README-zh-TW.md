# dsh-clinical-pathway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 臨床路徑核查外掛。** 比對標準臨床路徑與實際執行紀錄，核查完成度、步驟順序與天數偏差，並為未填變異原因的項目自動留出佔位。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-clinical-pathway
# 或從本地目錄安裝
dsh plugin --profile <name> add ./packages/dsh-clinical-pathway
```

在對話中觸發核查，例如：

> 使用 `pathway_check` 核查 `./data/pathway.json` 與 `./data/actual.json` 的步驟完成度與順序偏差，並用 `pathway_variance` 計算天數變異。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-clinical-pathway
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `pathway_check` | 核查路徑完成度、缺失與順序衝突 | 輸入 `pathway`/`pathwayPath` 與 `actual`/`actualPath`；輸出已完成、缺失、選填缺失、計畫外項目、`orderIssues`、延期步驟、完成率與 `ok` |
| `pathway_variance` | 統計相對預期天數的變異與原因佔位 | 輸入 `pathway`/`pathwayPath`、`actual`/`actualPath` 與選填 `toleranceDays`（預設 `0`）；輸出 `on-time`/`delayed`/`early`、`reasonPlaceholder`、`unexplained`、`totalDeviationDays` 與 `totalDelayDays` |

## 核查規則與邊界

- **就緒判定邏輯**：`pathway_check` 在出現必填項缺失、步驟順序衝突或未知 `stepId` 時回傳 `ok: false`；單純延期不會將 `ok` 置為 `false`。
- **天數與變異原因**：`pathway_variance` 以第 0 天為起點計算各步預期天數；缺省變異原因時自動填入 `reasonPlaceholder: "<variance reason not recorded>"` 並計入 `unexplained`，同時區分帶正負號偏差總天數（`totalDeviationDays`）與正延遲總天數（`totalDelayDays`）。
- **範圍聲明**：僅用於行政層面的路徑紀錄核查，**不構成**臨床判斷或醫療建議；不支援分支路徑、班次日曆或 EHR 系統對接。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無狀態唯讀、無外部網路請求，僅宣告 `tools:register` 能力。
- **詳細文件**：更多參數與範例見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

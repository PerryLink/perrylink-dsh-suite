# dsh-run-alert

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向執行指標快照的唯讀單次門檻告警評估與規則校驗外掛。PerryLink 社群第三方外掛，與 DSH 官方無隸屬關係。

- **版本**：`0.1.2`
- **相容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **權限**：`tools:register`
- **授權條款**：Apache-2.0

## 為什麼需要這個外掛

在批次執行或 CI 檢查結束後，團隊常需依失敗率、成本、耗時或 Token 用量判斷是否觸及告警門檻，同時希望能及早發現規則檔中的欄位瑕疵。`dsh-run-alert` 唯讀載入 `.dsh-alert/rules.json`，對傳入的 `metrics` 執行單時間點視窗均值評估，並清楚列出已觸發、未觸發（附原因）與無效規則。

## 核心能力與工具

| 工具 | 用途 | 關鍵輸入與輸出 |
| --- | --- | --- |
| `alert_check` | 依規則集評估單次執行指標快照 | 接收 `metrics`（支援純量、陣列、`{ values }` 或 `{ samples }`）與可選規則路徑；回傳 `triggered`、`untriggered`（附原因）、`invalid`（跳過的無效規則，非致命）與 `summary` |
| `alert_rules` | 列出或校驗規則檔 | 接收 `action: "list"` 或 `"validate"`；回傳規則清單或結構校驗結果 |

支援規則欄位：`metric`（`failureRate` 0–1、`cost`、`durationMs`、`tokens`）、`op`（`>`、`<`、`>=`）、有限數值 `threshold`、正整數 `window`（預設 `1`，對最近 `window` 個數值樣本取平均；純量固定 `samples: 1`）。無效規則會附原因跳過而不中斷評估。

## 安裝與啟用

```bash
dsh plugin --profile <name> add dsh-run-alert
```

或從本機 monorepo 目錄安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-run-alert
```

## 快速上手與設定

1. **校驗規則檔**：準備 `.dsh-alert/rules.json`，呼叫 `alert_rules`（`action: "validate"` 或 `"list"`）確認規則正確。
2. **執行告警評估**：呼叫 `alert_check` 傳入當次執行的 `metrics` 快照，檢視 `triggered`、`untriggered`、`invalid` 與 `summary`。

本外掛僅唯讀存取 `.dsh-alert/rules.json`（檔案缺失或格式錯誤時會回報解析路徑），不寫入任何磁碟狀態。

## 邊界、安全與文件

- **僅限單時間點評估**：無歷史狀態儲存、無冷卻（cooldown）、無去重（dedup）、無遲滯（hysteresis），亦不支援最大值或百分位（max/percentile）規則。
- **不發送外部通知**：不整合 Slack、電子郵件或 Webhook，僅回傳結構化評估結果。
- **更多文件**：詳見 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 與 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

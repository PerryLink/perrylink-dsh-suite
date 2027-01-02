# dsh-predictive-maintenance

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向設備資產快照的啟發式預測性維護評分與排程外掛。PerryLink 社群第三方外掛，與 DSH 官方無隸屬關係。

- **版本**：`0.1.3`
- **相容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **權限**：`tools:register`
- **授權條款**：Apache-2.0

## 為什麼需要這個外掛

現場設備巡檢與維保排班常面對零散的運行時數、循環次數、溫度、振動與距上次維保天數等指標，難以快速排定優先順序。`dsh-predictive-maintenance` 以可設定的啟發式門檻權重，在本機直接將單台或多台設備快照轉換為 0–100 風險分數、等級判定與時間窗內的維護計畫，無需串接外部感測器或雲端模型。

## 核心能力與工具

| 工具 | 用途 | 關鍵輸入與輸出 |
| --- | --- | --- |
| `maintenance_score` | 對單台設備資產進行風險評分與分級 | 接收 `asset` 或 `assetPath` 及可選 `thresholds`；回傳 `id`、`score`（0–100）、`level`（`low`/`moderate`/`high`/`critical`）、`reasons`、`missing`、`summary` |
| `maintenance_plan` | 為多台設備產生計畫時間窗內的維護排程 | 接收 `assets` 或 `assetsPath` 及可選 `horizonDays`（預設 `30`）；回傳到期 `items`、`warnings` 與 `summary` 統計（含超出時間窗的 `deferred` 與缺失指標的 `incomplete` 計數） |

預設 5 項可選指標與權重（缺失項不計風險並計入 `incomplete`）：`runtimeHours`（權重 25，告警 6000 / 嚴重 9000）、`cycles`（權重 20，400000 / 600000）、`temperatureC`（權重 15，70 / 90）、`vibrationMm`（權重 25，3.5 / 6）、`lastServiceDays`（權重 15，120 / 180）。等級劃分：`low`（<20）、`moderate`（<45）、`high`（<70）、`critical`（≥70）；排期檔位：立即（0 天，≥70）、緊急（7 天，≥45）、計畫（30 天，≥20）、觀察（90 天，>0）、僅監測（0）。

## 安裝與啟用

```bash
dsh plugin --profile <name> add dsh-predictive-maintenance
```

或從本機 monorepo 目錄安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-predictive-maintenance
```

## 快速上手與設定

1. **單台設備風險評估**：呼叫 `maintenance_score`，傳入設備指標物件 `asset`（或 `assetPath`），視需要以 `thresholds` 覆寫預設告警與嚴重門檻。
2. **批次產生維護計畫**：呼叫 `maintenance_plan`，傳入資產陣列 `assets`（或 `assetsPath`）與 `horizonDays`（例如 `30`），取得時間窗內到期項目 `items`、警示 `warnings` 與 `deferred` 彙總。

本外掛無全域持久化設定檔，也不會寫入任何磁碟狀態。

## 邊界、安全與文件

- **純啟發式門檻評分**：並非訓練過的機器學習模型，不提供時間序列分析、剩餘壽命（RUL）預測或取代 OEM 安全限值。
- **零外部連線與零狀態寫入**：不連線感測器、歷史資料庫、PLC、SCADA、MES 或網路，亦不在本機寫入狀態檔。
- **更多文件**：詳見 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 與 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

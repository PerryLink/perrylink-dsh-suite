# dsh-race

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向多模型對比賽（Model Race）的唯讀執行規劃與加權量表評分外掛。PerryLink 社群第三方外掛，與 DSH 官方無隸屬關係。

- **版本**：`0.1.2`
- **相容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **權限**：`tools:register`
- **授權條款**：Apache-2.0

## 為什麼需要這個外掛

在執行多模型橫向評測前，團隊需要先盤點「模型 × 提示詞」的組合規模與預估抽象成本，完成後再依統一加權量表計算勝出模型與分差。`dsh-race` 將賽程展開與加權計分抽離為確定性、唯讀的本機工具，避免將預算規劃與實際模型呼叫綁定在一起。

## 核心能力與工具

| 工具 | 用途 | 關鍵輸入與輸出 |
| --- | --- | --- |
| `race_plan` | 將競賽設定展開為模型 × 提示詞執行矩陣並估算成本 | 接收內聯 `race` 或自訂 `path`（預設讀取 `.dsh-race/races.json`）；省略 `prompts` 時回退使用 `task` 文字；回傳單次執行成本、預估總成本、最低成本模型與最高品質模型 |
| `race_score` | 依加權量表對各模型得分核算並排名 | 接收 `{ model, scores }` 清單與 `{ criteria }` 或 `{ weights, max }` 量表；分值鉗制於 `0..max`、缺失或非數字記為 `0`；同分依較低 `cost` 與模型名稱打破平手；回傳 `winner`、`gap`、`ties` 與缺失模型清單 |

## 安裝與啟用

```bash
dsh plugin --profile <name> add dsh-race
```

或從本機 monorepo 目錄安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-race
```

## 快速上手與設定

1. **展開賽程與成本估算**：準備 `.dsh-race/races.json`（或透過 `path` / 內聯 `race` 傳入），呼叫 `race_plan` 檢視模型 × 提示詞矩陣與總成本。
2. **加權量表計分**：評測完成後，將各模型分數傳入 `race_score` 並指定 `{ criteria }`（或 `{ weights, max }`），取得勝出模型、分差與平手細節。

外掛僅唯讀存取 `.dsh-race/races.json`（可覆寫），不向磁碟寫入任何狀態。

## 邊界、安全與文件

- **僅限規劃與計分**：並非模型路由器；不會呼叫任何模型 API、執行提示詞、量測延遲或自動驗證答案正確性。
- **抽象成本單位**：`cost` 為呼叫方自訂的抽象數值單位，不綁定任何廠商即時定價。
- **更多文件**：詳見 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 與 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

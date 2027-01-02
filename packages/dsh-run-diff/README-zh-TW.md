# dsh-run-diff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向兩次執行紀錄的唯讀彙總差異比對外掛，快速量化步數、Token、耗時、工具呼叫與失敗變化。PerryLink 社群第三方外掛，與 DSH 官方無隸屬關係。

- **版本**：`0.1.3`
- **相容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **權限**：`tools:register`
- **授權條款**：Apache-2.0

## 為什麼需要這個外掛

調整提示詞、更換模型或修改工具鏈後，人工檢視兩份執行日誌難以迅速掌握步數、Token 用量、耗時及工具與失敗分布的變化。`dsh-run-diff` 以唯讀方式比對兩次執行（支援內聯陣列、`{ events }`、JSON 或 JSONL），直接輸出彙總差值與依絕對變化量排序的 `topChanges`。

## 核心能力與工具

| 工具 | 用途 | 關鍵輸入與輸出 |
| --- | --- | --- |
| `diff_runs` | 比對兩次執行的彙總指標、工具分布與失敗變化 | 接收 `a`/`aPath` 與 `b`/`bPath`（預設讀取 `.dsh-run-diff/a.json` 與 `.dsh-run-diff/b.json`）；回傳 `steps`、`tokensIn`、`tokensOut`、`durationMs` 差值，`tools.{added,removed,changed,unchanged}`、`failures.{added,removed,changed}` 以及依絕對變化排序的 `topChanges` |

容錯規則：JSONL 中無法解析的行會計入 `malformed` 而不會中斷比對；負數或非數字指標以 `0` 計。

## 安裝與啟用

```bash
dsh plugin --profile <name> add dsh-run-diff
```

或從本機 monorepo 目錄安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-run-diff
```

## 快速上手與設定

1. **使用預設檔案比對**：將基準與新執行紀錄置於 `.dsh-run-diff/a.json` 與 `.dsh-run-diff/b.json`，直接呼叫 `diff_runs`。
2. **自訂路徑或內聯事件**：透過 `a`/`aPath` 與 `b`/`bPath` 傳入 JSON、JSONL、事件陣列或 `{ events }`，檢視指標增量、`tools`/`failures` 差異與 `topChanges`。

本外掛為純唯讀運作，無需全域設定，也不向磁碟寫入任何狀態。

## 邊界、安全與文件

- **僅限彙總統計比對**：不會重跑或接續軌跡，不依事件 ID 配對，不對齊時間戳，不比對提示詞/輸出文字，不按個別工具歸因 Token，亦不下達回歸裁決。
- **零寫入安全**：僅讀取輸入檔，不修改原檔亦不產生額外狀態檔。
- **更多文件**：詳見 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 與 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

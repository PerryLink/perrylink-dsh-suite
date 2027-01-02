# dsh-profile-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DSH 設定檔的規範化匯出、差異比對匯入與結構校驗外掛。PerryLink 社群第三方外掛，與 DSH 官方無隸屬關係。

- **版本**：`0.1.2`
- **相容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **權限**：`tools:register`、`fs:read`、`fs:write`
- **授權條款**：Apache-2.0

## 為什麼需要這個外掛

在多台機器或不同環境之間遷移 DSH 設定時，直接複製 JSON 容易覆寫本機外掛版本或遺漏啟用狀態與設定項。`dsh-profile-migrate` 會將設定規範化為統一的 `version: 1` 快照，在匯入前清楚區分新增、移除、設定變更與版本衝突，並預設以試跑方式呈現差異，避免誤覆寫。

## 核心能力與工具

| 工具 | 用途 | 關鍵輸入與輸出 |
| --- | --- | --- |
| `profile_export` | 規範化並匯出設定檔快照 | 接收 `input` 或 `inputPath` 及可選 `outPath`；校驗並規範化為 `{ version: 1, plugins: [...], settings: {} }`，視需要寫出至 `outPath` |
| `profile_import` | 比對匯出設定與目前設定並按需合併 | 接收 `exported`/`exportPath` 與 `current`/`currentPath`；回傳 `added`、`removed`、`changed`、`conflict`、`unchanged`；僅在顯式傳入 `dryRun: false` 且提供 `currentPath` 時寫入合併結果 |
| `profile_check` | 校驗設定檔結構合法性 | 接收設定物件或路徑；回傳結構化 `{ path, message }` 錯誤清單 |

差異語意：`changed` 代表同名同版本外掛的 `enabled` 或 `config` 不同；`conflict` 代表同名外掛存在兩個不同的已知版本（合併時保留目前版本，待人工確認後處理）。

## 安裝與啟用

```bash
dsh plugin --profile <name> add dsh-profile-migrate
```

或從本機 monorepo 目錄安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-profile-migrate
```

## 快速上手與設定

1. **校驗與匯出**：呼叫 `profile_check` 驗證來源設定，再以 `profile_export` 傳入 `inputPath` 與 `outPath` 產生規範化快照。
2. **先演練再合併**：呼叫 `profile_import` 比對 `exportPath` 與 `currentPath`（預設不寫檔），核對 `added`/`changed`/`conflict` 後再以 `dryRun: false` 寫入目標檔案。

無需全域設定；外掛僅操作呼叫方顯式提供的檔案路徑。

## 邊界、安全與文件

- **僅操作顯式傳入路徑**：不自動讀寫 DSH 執行時期的即時設定儲存目錄，不下載或安裝外掛套件，不自動解決 `settings` 衝突，亦不提供寫入回滾機制。
- **衝突保護**：版本衝突項預設保留目前版本，交由人工審閱決定。
- **更多文件**：詳見 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 與 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

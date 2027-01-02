# dsh-permission-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

將 Claude Code `permissions` 中的 `allow`/`deny`/`ask` 規則靜態轉換為 DSH 風格物件並檢核衝突的唯讀 DSH 外掛（版本 `0.1.3`）。

> 獨立第三方外掛（由 `perrylink` 維護），與 DSH 核心專案或 Anthropic / Claude Code 無隸屬或背書關係。

## 功能概覽

`dsh-permission-migrate` 僅靜態讀取輸入，不寫入狀態亦不變更任何 profile，註冊兩個工具：

- `permission_migrate`：將內聯 `settings` 或 `settingsPath` 中的 `allow`/`deny`/`ask` 轉換為 `{ action, tool, pattern, raw }`，輸出各動作計數、警告與 `format: "json" | "yaml"`；保留原工具名與模式（不改寫 `:*` 前綴簡寫），裸工具名對應 `pattern: "*"`。
- `permission_validate`：檢核內聯 `rules`、`rulesPath` 或設定檔，回報未知動作、空欄位、非物件規則、同 `tool(pattern)` 動作衝突等錯誤，以及缺 `raw` 與重複規則警告。

## 安裝與環境需求

```bash
dsh plugin --profile <name> add dsh-permission-migrate
```

或在 monorepo 中透過本地路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-permission-migrate
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 宣告能力：`tools:register`

## 快速上手

1. 呼叫 `permission_migrate` 轉換 Claude Code 權限設定並輸出 JSON/YAML。
2. 呼叫 `permission_validate` 檢查空欄位與衝突，人工審閱後再套用至 DSH。

## 邊界與限制

- 僅為靜態語法轉換器，並非執行期強制層；不會套用規則或修改 profile。
- 不驗證目標工具是否存在，不遷移 hooks、sandbox、環境變數、模型或 MCP 設定；衝突偵測僅限完全相同的 `tool(pattern)`。

## 文件與授權條款

- [詳細說明](docs/DETAIL.md) · [市場介紹（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截圖分鏡](docs/SCREENSHOT-STORYBOARD.md)
- 授權條款：Apache-2.0（[LICENSE](LICENSE)）

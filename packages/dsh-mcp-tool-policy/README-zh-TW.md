# dsh-mcp-tool-policy

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 `.dsh-mcp/policy.json` 規則的唯讀 MCP 工具放行策略判定與規則檢核 DSH 外掛（版本 `0.1.2`）。

> 獨立第三方外掛（由 `perrylink` 維護），與 DSH 核心專案或任何 MCP 代理／閘道廠商無隸屬或背書關係。

## 功能概覽

`dsh-mcp-tool-policy` 僅讀取 `.dsh-mcp/policy.json`（不寫入任何狀態檔），註冊兩個工具：

- `mcp_policy_check`：依 `.dsh-mcp/policy.json` 評估 `{ server, tool }`，回傳勝出動作（`allow`/`ask`/`deny`）、命中規則 ID 清單、勝出原因、預設動作及是否套用預設值。規則支援 `server` 精確或 `*`、`tool` 精確或省略/`*`，不分大小寫，優先順序為 **`deny` > `ask` > `allow`**，同級依宣告順序；檔案缺失時採空策略並預設 `ask`，JSON 格式錯誤會回報錯誤，無效動作於規範化階段 fail-closed。
- `mcp_policy_rules`：`mode: "list"`（預設）回傳規範化規則與 `allow`/`ask`/`deny` 計數；`mode: "validate"` 回傳 `valid`、`errors` 與 `warnings`。

## 安裝與環境需求

```bash
dsh plugin --profile <name> add dsh-mcp-tool-policy
```

或在 monorepo 中透過本地路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-tool-policy
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 宣告能力：`tools:register`

## 快速上手

1. 準備 `.dsh-mcp/policy.json` 定義 `server`/`tool` 規則。
2. 呼叫 `mcp_policy_rules`（`mode: "validate"` 或 `"list"`）檢核規則。
3. 呼叫 `mcp_policy_check` 取得 `{ server, tool }` 的建議性判定與命中規則 ID。

## 邊界與限制

- 僅為建議性策略判定工具，並非 MCP 代理或執行期強制攔截層。
- 唯讀消費 `.dsh-mcp/policy.json`，不提供簽章、防竄改、UI 或即時熱載入。

## 文件與授權條款

- [詳細說明](docs/DETAIL.md) · [市場介紹（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截圖分鏡](docs/SCREENSHOT-STORYBOARD.md)
- 授權條款：Apache-2.0（[LICENSE](LICENSE)）

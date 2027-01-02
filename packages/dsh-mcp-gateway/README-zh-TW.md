# dsh-mcp-gateway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 MCP 服務註冊表管理、呼叫前建議性放行判定與本地稽核日誌的 DSH 外掛（版本 `0.1.1`）。

> 獨立第三方外掛（由 `perrylink` 維護），與 DSH 核心專案或任何 MCP 代理／閘道廠商無隸屬或背書關係。

## 功能概覽

`dsh-mcp-gateway` 使用 `.dsh-mcp/registry.json` 與 `.dsh-mcp/audit.jsonl` 管理本地 MCP 登記與呼叫前預檢，註冊兩個工具：

- `mcp_registry`：`action: "list"` 讀取註冊表；`action: "add"` 新增或替換服務設定，含 `transport`（`stdio`/`http`）、連線資訊、`tools` 清單、支援 `*` 萬用字元的 `allow`/`deny` 規則與 `risk` 等級。
- `mcp_check`：評估 `{ server, tool }`，將判定追加寫入 `.dsh-mcp/audit.jsonl`，並回傳 `action`（`allow | deny | ask`）、`matched`、`reason` 與 `risk`。優先順序：(1) 顯式 `deny` 攔截；(2) 顯式 `allow` 放行（即使高風險）；(3) `tools` 為空 → `ask`；(4) 工具不在 `tools` 內 → `deny`；(5) 已宣告工具依風險判定：`low` → `allow`，`medium`/`high`/`critical` → `ask`。

## 安裝與環境需求

```bash
dsh plugin --profile <name> add dsh-mcp-gateway
```

或在 monorepo 中透過本地路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-gateway
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 宣告能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 呼叫 `mcp_registry`（`action: "add"`）登記 MCP 服務、工具清單、風險等級與 `allow`/`deny` 規則。
2. 呼叫 `mcp_check` 對目標 `{ server, tool }` 執行預檢並寫入 `.dsh-mcp/audit.jsonl`。

## 邊界與限制

- 僅為呼叫前建議性預檢，並非 MCP 代理；不會攔截、啟動或轉發真實流量。
- 稽核日誌為未簽章本地 JSONL；不提供 OAuth、金鑰儲存或遠端同步；風險等級仰賴操作者自行宣告。

## 文件與授權條款

- [詳細說明](docs/DETAIL.md) · [市場介紹（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截圖分鏡](docs/SCREENSHOT-STORYBOARD.md)
- 授權條款：Apache-2.0（[LICENSE](LICENSE)）

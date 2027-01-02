# dsh-mcp-broker

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 MCP 存取租約（Lease）本地簽發、撤銷與狀態盤點的建議性 DSH 外掛（版本 `0.1.3`）。

> 獨立第三方外掛（由 `perrylink` 維護），與 DSH 核心專案、MCP 協定維護方或任何金鑰管理廠商無隸屬或背書關係。

## 功能概覽

`dsh-mcp-broker` 於本地 `.dsh-mcp/leases.json` 維護租約台帳，註冊三個工具（並由 `lib/logic.js` 匯出純函式 `validateLease(broker, { id, server?, scopes? })`，不另註冊為工具）：

- `mcp_broker_issue`：簽發並追加 `{ server, scopes, ttlSeconds?, id? }` 租約；`ttlSeconds` 預設 `900` 秒並限制於 `1–86400` 秒，自動去重 `scopes`，`*` 可涵蓋任意 scope。
- `mcp_broker_revoke`：將指定租約標記為 `revoked`（冪等）。
- `mcp_broker_list`：依有效狀態 `active | revoked | expired` 列出租約，支援 `server`/`status` 篩選與計數；缺失或無法解析的 `expiresAt` 視為 `expired`，未知儲存狀態採 fail-closed 視為 `revoked`。

## 安裝與環境需求

```bash
dsh plugin --profile <name> add dsh-mcp-broker
```

或在 monorepo 中透過本地路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-broker
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 宣告能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 呼叫 `mcp_broker_issue` 為目標 MCP 服務簽發帶作用域與 TTL 的本地租約記錄。
2. 呼叫 `mcp_broker_list` 檢視 `active` / `expired` / `revoked` 租約與統計。
3. 不再需要時呼叫 `mcp_broker_revoke` 冪等撤銷。

## 邊界與限制

- 僅為本地建議性租約台帳，不連線 Vault、1Password 或任何金鑰管理系統。
- 不產生或儲存真實憑證／Token，不提供加密簽章、防竄改、集中撤銷或 MCP 流量攔截執行。

## 文件與授權條款

- [詳細說明](docs/DETAIL.md) · [市場介紹（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截圖分鏡](docs/SCREENSHOT-STORYBOARD.md)
- 授權條款：Apache-2.0（[LICENSE](LICENSE)）

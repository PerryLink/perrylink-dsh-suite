# dsh-mcp-broker

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 MCP 访问租约（Lease）本地签发、吊销与状态盘点的建议性 DSH 插件（版本 `0.1.2`）。

> 独立第三方插件（由 `perrylink` 维护），与 DSH 核心项目、MCP 协议维护方或任何密钥管理厂商无隶属或背书关系。

## 功能概览

`dsh-mcp-broker` 在本地 `.dsh-mcp/leases.json` 维护租约台账，注册三个工具（并从 `lib/logic.js` 导出纯函数 `validateLease(broker, { id, server?, scopes? })`，不单独注册为工具）：

- `mcp_broker_issue`：签发并追加 `{ server, scopes, ttlSeconds?, id? }` 租约；`ttlSeconds` 默认 `900` 秒并限制在 `1–86400` 秒内，自动去重 `scopes`，支持 `*` 覆盖任意 scope。
- `mcp_broker_revoke`：将指定租约标记为 `revoked`（幂等）。
- `mcp_broker_list`：按有效状态 `active | revoked | expired` 列出租约，支持 `server`/`status` 筛选与计数；缺失或不可解析的 `expiresAt` 视为 `expired`，未知存储状态按 fail-closed 视为 `revoked`。

## 安装与环境要求

```bash
dsh plugin --profile <name> add dsh-mcp-broker
```

或在 monorepo 中通过本地路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-broker
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 声明能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 调用 `mcp_broker_issue` 为目标 MCP 服务签发带作用域与 TTL 的本地租约记录。
2. 调用 `mcp_broker_list` 查看当前 `active` / `expired` / `revoked` 租约与统计。
3. 不再需要时调用 `mcp_broker_revoke` 幂等吊销租约。

## 边界与限制

- 仅作本地建议性租约台账，不连接 Vault、1Password 或其他密钥管理系统。
- 不生成、下发或存储真实凭据/Token，不提供加密签名、防篡改、集中吊销或 MCP 流量拦截强制执行。

## 文档与许可证

- [详细说明](docs/DETAIL.md) · [市场介绍（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截图分镜](docs/SCREENSHOT-STORYBOARD.md)
- 许可证：Apache-2.0（[LICENSE](LICENSE)）

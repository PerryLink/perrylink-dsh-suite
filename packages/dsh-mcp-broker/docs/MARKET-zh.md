# dsh-mcp-broker 市场介绍（中文）

## 一句话定位

在本地 `.dsh-mcp/leases.json` 中管理建议性 MCP 访问租约，提供带 TTL 与作用域的签发、幂等吊销及 fail-closed 状态查询。

## 核心场景

- **限时作用域租约签发**：`mcp_broker_issue` 追加 `{ server, scopes, ttlSeconds?, id? }`（默认 `900s`，限制 `1–86400s`，自动去重 scopes，支持 `*`）。
- **状态盘点与筛选**：`mcp_broker_list` 按 `active | revoked | expired` 归类计数，缺失/异常 `expiresAt` 判 `expired`，未知状态按 fail-closed 判 `revoked`。
- **幂等吊销与逻辑复用**：`mcp_broker_revoke` 幂等吊销；`lib/logic.js` 额外导出纯函数 `validateLease` 供上层代码校验。

## 明确边界

- 仅作本地建议性台账，不接入 Vault/1Password 等密钥管理服务，不生成或存储凭据/Token。
- 不提供加密签名、防篡改、集中吊销或 MCP 流量拦截强制执行。

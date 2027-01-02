# dsh-mcp-gateway 市场介绍（中文）

## 一句话定位

在本地 `.dsh-mcp/registry.json` 中登记 MCP 服务与风险规则，调用前通过 `mcp_check` 完成建议性 `allow`/`deny`/`ask` 预检并写入 `.dsh-mcp/audit.jsonl`。

## 核心场景

- **服务与规则登记**：`mcp_registry` 支持 `list` 查看与 `add` 新增/替换（含 `stdio`/`http` 传输、连接信息、`tools` 清单、通配符 `allow`/`deny` 与 `risk` 等级）。
- **调用前预检与审计**：`mcp_check` 按固定优先级（`deny` > `allow` > 空 `tools` 判 `ask` > 未声明工具判 `deny` > `low` 放行 / `medium`/`high`/`critical` 判 `ask`）返回判定并追加审计日志。

## 明确边界

- 仅作调用前建议性预检，不是 MCP 代理，不拦截、不启动、不转发流量。
- 未签名 JSONL 审计日志，不含 OAuth、密钥存储或远程同步，风险标签由运维自行声明。

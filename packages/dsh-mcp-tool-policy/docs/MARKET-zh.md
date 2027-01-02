# dsh-mcp-tool-policy 市场介绍（中文）

## 一句话定位

纯只读 MCP 工具策略判定插件：读取 `.dsh-mcp/policy.json`，按 `deny > ask > allow` 优先级返回建议性判定与规则校验结果。

## 核心场景

- **声明式策略评估**：`mcp_policy_check` 大小写不敏感匹配 `server`（精确/`*`）与 `tool`（精确/省略/`*`），输出胜出动作、命中规则 ID、原因及是否回落默认值；缺文件默认 `ask`，非法动作 fail-closed。
- **规则列表与语法校验**：`mcp_policy_rules` 支持 `list`（规范化规则与计数）与 `validate`（`valid`/`errors`/`warnings`）。

## 明确边界

- 只读消费 `.dsh-mcp/policy.json`，不写入任何状态，也不是 MCP 代理或运行时拦截层。
- 不提供签名、防篡改、UI 或热重载。

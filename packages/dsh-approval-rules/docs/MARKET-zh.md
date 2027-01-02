# dsh-approval-rules 市场详情页（中文）

## 解决什么问题
用可读的声明式 JSON 规则统一评估高风险工具调用的审批策略，确保 `deny > ask > allow` 优先级清晰可控，默认安全回退为 `ask`。

## 核心工具
- `approval_evaluate`：按 `tool`、`risk`、`amount` 匹配 `.dsh-approval/rules.json` 并返回决策与命中规则。
- `approval_rules`：查看当前工作区生效的全部审批规则。

## 安全与边界
纯 Host-only 只读运行，仅声明 `tools:register`，不访问网络。仅提供建议性审批判定，不强制拦截宿主执行。

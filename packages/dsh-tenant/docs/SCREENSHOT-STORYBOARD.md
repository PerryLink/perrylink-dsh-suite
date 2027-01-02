# dsh-tenant 截图分镜（Screenshot Storyboard）

## 镜头 1：绑定租户与智能体
- **画面**：调用 `tenant_bind` 将 `agent-1` 绑定至租户 `acme`，并演示尝试重复绑定至其他租户时返回拒绝与原因码。
- **重点标注**：突出幂等绑定与 `maxAgents` 上限拦截。

## 镜头 2：工作区路径包含校验
- **画面**：调用 `tenant_check` 分别测试租户 `workspaceRoot` 内路径（`allow`）与越界路径（`deny`）。
- **重点标注**：展示清晰的状态码、拒绝原因以及 `dryRun: true` 不落盘审计的对比。

## 镜头 3：租户台账与审计用量汇总
- **画面**：调用 `tenant_list` 展示租户套餐、工作区根目录、已绑智能体数以及从 `.dsh-tenant/audit.jsonl` 汇总的调用统计。
- **重点标注**：区分 `maxAgents`（强制执行）与 `maxTokensPerDay`（仅汇总上报）。

## 镜头 4：逻辑策略层边界说明
- **画面**：展示 `.dsh-tenant/registry.json` 与 `.dsh-tenant/audit.jsonl` 文件示例，并附注“不替代 OS 权限隔离与身份认证”。
- **重点标注**：边界清晰、零误导。

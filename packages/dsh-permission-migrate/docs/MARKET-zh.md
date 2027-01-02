# dsh-permission-migrate 市场介绍（中文）

## 一句话定位

静态将 Claude Code `permissions`（`allow`/`deny`/`ask`）转换为 DSH 风格规则对象并排查空字段与冲突的只读迁移插件。

## 核心场景

- **静态规则转换**：`permission_migrate` 支持内联 `settings` 或 `settingsPath`，输出 JSON/YAML、分动作计数与告警，原样保留 `:*` 语法并将裸工具名映射为 `pattern: "*"`。
- **冲突与结构校验**：`permission_validate` 捕获未知动作、空字段、非对象规则、同 `tool(pattern)` 动作冲突及缺失 `raw`/重复规则告警。

## 明确边界

- 仅作静态语法转换，不修改 DSH profile，也不是运行时权限拦截层。
- 不校验目标工具是否存在，不迁移 hooks/sandbox/env/model/MCP 配置，仅检测完全相同的 `tool(pattern)` 冲突。

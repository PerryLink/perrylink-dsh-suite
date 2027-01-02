# dsh-run-alert 截图与演示分镜（Screenshot Storyboard）

## 帧 1：校验告警规则文件

- **操作**：调用 `alert_rules`（`action: "validate"`）检查 `.dsh-alert/rules.json`。
- **画面重点**：展示合法规则清单以及对不合法运算符或窗口参数的清晰校验提示。

## 帧 2：单时间点指标评估与触发报告

- **操作**：调用 `alert_check` 传入包含 `failureRate`、`cost`、`durationMs`、`tokens` 的 `metrics` 快照（含数组样本）。
- **画面重点**：清晰对比 `triggered`（已触发规则及窗口均值）、`untriggered`（附未触发原因）与 `summary` 计数。

## 帧 3：无效规则非致命跳过

- **操作**：在规则集中混入一条格式不合法的规则再次执行 `alert_check`。
- **画面重点**：演示合法规则仍正常完成评估，同时错误规则被单独归入 `invalid` 并附原因，不中断整体流程。

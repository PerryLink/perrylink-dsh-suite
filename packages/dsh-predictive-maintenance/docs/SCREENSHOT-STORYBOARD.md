# dsh-predictive-maintenance 截图与演示分镜（Screenshot Storyboard）

## 帧 1：单台设备启发式风险评分

- **操作**：调用 `maintenance_score`，传入包含 `runtimeHours`、`vibrationMm`、`temperatureC` 等字段的设备快照。
- **画面重点**：展示 `score`（0–100）、`level`（如 `high` 或 `critical`）、逐项触发的 `reasons`，以及缺失指标被记入 `missing` 的清晰提示。

## 帧 2：自定义阈值覆盖演示

- **操作**：使用相同资产快照，附加自定义 `thresholds` 再次调用 `maintenance_score`。
- **画面重点**：对比前后分值与等级变化，体现无黑盒、可解释的阈值权重机制。

## 帧 3：多设备 30 天维护排程汇总

- **操作**：调用 `maintenance_plan`（`horizonDays: 30`）处理一组包含高风险、低风险与缺失指标的设备数组。
- **画面重点**：突出窗口内到期 `items` 排序、超出窗口的 `deferred` 计数以及缺失指标的 `warnings` 与 `incomplete` 统计。

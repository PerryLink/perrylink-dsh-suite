# dsh-run-diff 截图与演示分镜（Screenshot Storyboard）

## 帧 1：两次运行聚合指标增量总览

- **操作**：调用 `diff_runs` 对比 `.dsh-run-diff/a.json` 与 `.dsh-run-diff/b.json`。
- **画面重点**：突出 `steps`、`tokensIn`、`tokensOut`、`durationMs` 四个核心差值以及按绝对变化量排序的 `topChanges`。

## 帧 2：工具调用与失败分布差异

- **操作**：展开 `diff_runs` 返回结果中的 `tools` 与 `failures` 分组。
- **画面重点**：清晰呈现 `tools.{added,removed,changed,unchanged}` 与 `failures.{added,removed,changed}` 变更明细。

## 帧 3：JSONL 损坏行容错统计

- **操作**：传入包含一条损坏行的 JSONL 轨迹再次调用 `diff_runs`。
- **画面重点**：展示比对顺利完成且损坏行被准确统计到 `malformed`，负数或非数字指标按 `0` 处理。

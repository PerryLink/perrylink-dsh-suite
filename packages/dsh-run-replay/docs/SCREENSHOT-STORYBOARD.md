# dsh-run-replay 截图与演示分镜（Screenshot Storyboard）

## 帧 1：从轨迹生成可重放回归计划

- **操作**：调用 `replay_plan` 读取 `.dsh-run-replay/trace.jsonl`。
- **画面重点**：展示生成的 `.dsh-run-replay/plan.json`，高亮每个步骤的 `tool`、`args` 摘要与 `expected.resultHash`。

## 帧 2：正常回归比对通过

- **操作**：将一致的实际运行结果传入 `replay_diff`。
- **画面重点**：展示 `ok: true` 且 `missing`、`order`、`mismatch`、`unexpected` 全为空。

## 帧 3：捕获漏步、乱序与结果漂移

- **操作**：对调换顺序或修改输出的实际运行调用 `replay_diff`。
- **画面重点**：清晰标出 `order`、`mismatch`、`missing-result` 与 `unexpected` 明细。

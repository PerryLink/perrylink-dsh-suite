# dsh-run-trace 截图与演示分镜（Screenshot Storyboard）

## 帧 1：轨迹总览与最慢工具排行

- **操作**：调用 `trace_summarize` 解析 `.dsh-run-trace/trace.jsonl`。
- **画面重点**：展示 `total`、`durationMs`、`tokensIn`/`tokensOut`、`byStatus` 与前 5 个 `slowestTools`。

## 帧 2：失败事件关键字分诊

- **操作**：调用 `trace_failures`（`limit: 20`）提取失败事件。
- **画面重点**：高亮 `byCategory`（`timeout`/`permission`/`tool`/`model`/`context`/`unknown`）统计与逐条归类结果。

## 帧 3：损坏行容错与最近窗口裁剪

- **操作**：传入含损坏行的 JSONL 与 `limit` 参数调用 `trace_summarize`。
- **画面重点**：演示损坏行被记入 `malformed` 且不影响正常统计。

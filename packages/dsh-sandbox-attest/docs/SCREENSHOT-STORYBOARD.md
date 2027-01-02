# dsh-sandbox-attest 截图与演示分镜（Screenshot Storyboard）

## 帧 1：生成规范化沙箱证明与摘要

- **操作**：调用 `sandbox_attest` 传入 `config`（含简写 `network` 与 `env`）并指定 `outPath`。
- **画面重点**：展示规范化后的 `attestation`、SHA-256 `hash` 以及仅保留 `envHash` 而不含原始 `env` 的输出信封。

## 帧 2：数组乱序等价性验证

- **操作**：将 `allowedTools` 顺序打乱后再次调用 `sandbox_attest`。
- **画面重点**：展示两次产出的 `hash` 完全一致，验证去重排序规范化效果。

## 帧 3：检测 6 字段顶层配置漂移

- **操作**：修改 `network` 或 `deniedTools` 后调用 `sandbox_drift` 对比基线与当前快照。
- **画面重点**：高亮变更字段列表、前后值对比以及双方合法性状态。

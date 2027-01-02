# dsh-scheduler-plus 截图分镜（Screenshot Storyboard）

## 镜头 1：注册带依赖与重试的周期任务
- **画面**：DSH 会话中调用 `job_add`，注册 `fetch-raw` 与依赖它的 `sync-metrics`（`intervalMinutes: 30`, `retries: 2`）。
- **重点标注**：突出 `dependsOn` 依赖校验与默认 ID 派生机制。

## 镜头 2：检视队列到期状态与阻塞项
- **画面**：调用 `job_list` 展示任务列表，清晰区分 `pending`、`ok`、`running`、`failed` 状态、`nextRun` 与未满足的阻塞依赖。
- **重点标注**：展示上游未完成时下游处于阻塞状态。

## 镜头 3：两阶段派发与结果回写
- **画面**：先无参调用 `job_run` 获取到期命令并将任务标记为 `running`；随后以 `{ id, result: "ok" }` 回传，展示下一次调度时间自动推进。
- **重点标注**：说明插件本身不拉起 shell 进程，亦不触碰官方 `schedule` 条目。

## 镜头 4：失败重试与状态文件审阅
- **画面**：展示 `.dsh-jobs/jobs.json` 局部结构与 `{ id, result: "failed" }` 消耗一次重试的日志输出。
- **重点标注**：本地 JSON 透明可审计，便于排错与恢复。

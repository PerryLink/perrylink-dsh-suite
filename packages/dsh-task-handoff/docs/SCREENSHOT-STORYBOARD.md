# dsh-task-handoff 截图分镜（Screenshot Storyboard）

## 镜头 1：创建结构化交接单
- **画面**：调用 `handoff_create`，填写 `from`、`to` 及 `context`（`goal`、`done`、`pending`、`files`、`decisions`）。
- **重点标注**：展示返回的唯一 `id` 与初始 `status: "pending"`。

## 镜头 2：按接收方与状态筛选待办交接
- **画面**：调用 `handoff_list` 并传入 `{ to: "agent-qa", status: "pending" }`，展示按最新时间倒序渲染的 Markdown 摘要卡片。
- **重点标注**：突出关联文件清单与历史决策条目一目了然。

## 镜头 3：幂等确认接手
- **画面**：调用 `handoff_accept` 登记接手人，展示更新后的 `acceptedAt` 与 `acceptedBy` 字段。
- **重点标注**：强调重复调用保持幂等，不重复生成记录。

## 镜头 4：审阅本地交接台账
- **画面**：打开 `.dsh-handoff/handoffs.json`，展示清晰的 `version: 1` JSON 结构，并附注“非消息总线/无并发锁”的适用边界。
- **重点标注**：轻量本地协作、零外部依赖。

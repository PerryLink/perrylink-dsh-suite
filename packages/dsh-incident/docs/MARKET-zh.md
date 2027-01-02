# dsh-incident 市场介绍（中文）

## 一句话定位

面向 DSH 工作空间的本地单文件事件台账与复盘报告插件：用 `incident_open` / `incident_update` / `incident_report` 串联建单、时间线/整改项追踪及带 MTTR 的 Markdown 报告输出。

## 核心亮点

- **别名自动规范化**：自动将 `sev1`–`sev4` 映射为 `critical`/`high`/`medium`/`low`，`closed`/`fixed` 映射为 `resolved`，`triage`/`ack` 映射为 `investigating`。
- **增量追踪与解决时间联动**：更新事件时自动追加 `timeline` 与 `actions`；状态切至 `resolved` 自动补全 `resolvedAt`，回退未解决时自动清空。
- **一键复盘与 MTTR 统计**：支持单事件或全量台账渲染 Markdown（按级别统计与 MTTR 均值），可选写入 `outPath`。

## 适用场景与边界

- 适用于个人运维、小型团队值守日志与本地事故复盘归档（状态文件 `.dsh-incident/incidents.json`）。
- 无并发写入锁（并发写入可能覆盖），不触发寻呼或同步 PagerDuty/Jira/告警平台，不对时间戳做时区归一化。

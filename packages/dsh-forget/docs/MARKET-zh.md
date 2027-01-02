# dsh-forget 市场介绍（中文）

## 一句话定位

面向 DSH 工作空间的本地数据保留与忘却规则执行器：先通过 `forget_plan` 只读试算每条 JSON / JSONL 记录的 `delete` / `redact` / `keep` 判定，再以默认 `dryRun: true` 的 `forget_apply` 安全落地到独立输出文件。

## 核心亮点

- **先算后落，防误覆盖**：`forget_plan` 全程只读；`forget_apply` 默认 `dryRun: true`，显式 `dryRun: false` 时写入 `.dsh-forget/records.applied.json`（或自定义 `outputPath`）并拒绝覆盖源文件。
- **首条命中优先与豁免**：按顺序首条命中生效，可通过 `keep` 规则为特定类型或期限内数据设置豁免；支持 `match.type` 字符串/数组/缺省与基于 `now` 的 `olderThanDays`（`>=` 判定）。
- **保留审计元数据脱敏**：`redact` 保留 `id`、`type`、时间戳、`tags`、`tenant`，其余业务字段统一替换为 `[REDACTED]` 并输出 `redactedFields`。

## 适用场景与边界

- 适用于本地日志、导出记录、测试样本的定期清理与字段脱敏预演。
- 仅做结构化记录文件转换，不提供磁盘安全擦除，也不覆盖备份、快照或外部系统副本；合规处置需结合组织正式流程。

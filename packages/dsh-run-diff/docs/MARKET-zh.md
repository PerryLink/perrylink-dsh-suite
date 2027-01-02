# dsh-run-diff 市场介绍（中文）

## 一句话定位

面向两次 DSH 运行轨迹的纯只读聚合差异对比插件，一眼量化步数、输入/输出 Token、耗时、工具分布与失败变化。

## 核心痛点与价值

- **改动影响难量化**：更新提示词、模型或工具后，人工对照两份 JSON/JSONL 运行日志既慢又容易遗漏关键增幅。
- **脏日志容易中断脚本**：JSONL 轨迹中偶发损坏行若直接报错，会阻断整体对比。
- **本插件解决方式**：`diff_runs` 支持内联数组、`{ events }`、JSON 与 JSONL，自动汇总 `steps`、`tokensIn`、`tokensOut`、`durationMs` 差值与 `tools`/`failures` 增删改，并输出按绝对变化量排序的 `topChanges`；损坏行计入 `malformed` 而不中断。

## 典型使用场景

1. **提示词与模型迭代回归对比**：对比基线 `.dsh-run-diff/a.json` 与新版本 `.dsh-run-diff/b.json`，快速定位耗时或 Token 激增项。
2. **工具链变更审计**：通过 `tools.{added,removed,changed,unchanged}` 检查新增或废弃的工具调用频次。
3. **异常分布排查**：查看 `failures.{added,removed,changed}`，识别新引入或已消除的失败类型。

## 明确边界

- 仅输出聚合统计差异，不重跑或恢复轨迹，不按事件 ID 配对、不对齐时间戳、不对比文本内容、不按工具归因 Token，也不下达回归裁决。
- 全程只读，不向磁盘写入状态文件。

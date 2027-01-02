# dsh-run-trace 市场介绍（中文）

## 一句话定位

纯只读的 Agent 运行轨迹汇总与失败分类插件，快速定位最慢工具、Token 消耗与 6 类常见失败分布。

## 核心痛点与价值

- **长日志定位慢**：逐行翻阅 JSONL 难以迅速看到总耗时、Token 构成与最慢的几个工具。
- **失败排查缺入口**：大量报错信息混杂，缺少按类别汇总的分诊视图。
- **本插件解决方式**：`trace_summarize` 输出 `total`、`durationMs`、`tokensIn`/`tokensOut`、`toolCalls`、`failures`、`byStatus` 与前 5 个 `slowestTools`（支持 `limit` 取最近 N 条）；`trace_failures` 按 `timeout`/`permission`/`tool`/`model`/`context`/`unknown` 分类汇总；损坏行计入 `malformed` 并跳过。

## 典型使用场景

1. **单次运行体检**：跑完任务后调用 `trace_summarize` 一眼看清瓶颈工具与 Token 总量。
2. **故障初步分诊**：调用 `trace_failures` 快速区分超时、权限拒绝、工具报错、模型异常或上下文问题。
3. **只读接入 CI/审计**：读取 `.dsh-run-trace/trace.jsonl` 或内联事件，零写入副作用。

## 明确边界

- 基于关键字匹配提供分诊提示，并非根因分析。
- 不采集轨迹、不关联父子 Span、不读取厂商账单；全程只读，不写盘。

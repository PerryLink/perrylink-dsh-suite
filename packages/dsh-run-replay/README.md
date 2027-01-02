# dsh-run-replay

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 将 Agent 运行轨迹转化为可重放回归计划，并用确定性 SHA-256 哈希比对实际调用步骤与结果。PerryLink 社区第三方插件，与 DSH 官方无隶属关系。

- **版本**：`0.1.3`
- **兼容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **权限**：`tools:register`、`fs:read`、`fs:write`
- **许可证**：Apache-2.0

## 为什么需要这个插件

回归验证 Agent 工具链时，团队需要把既有轨迹固化为可复核的步骤计划，再核对新运行的调用顺序与输出是否一致。`dsh-run-replay` 从 JSON/JSONL 轨迹中提取工具调用步骤、参数摘要与预期结果哈希，随后与实际运行结果比对，直观列出缺失步骤、乱序调用、结果不一致与意外多出调用。

## 核心能力与工具

| 工具 | 用途 | 关键输入与输出 |
| --- | --- | --- |
| `replay_plan` | 从轨迹提取可重放工具步骤计划 | 接收 `tracePath` 或内联 `events`；生成含 `tool`、`eventIndex`、`ts`、`args`（`keys`/`chars`/`preview`/`hash`）与 `expected`（`status`/`resultHash`/`errorHash`）的计划；除非 `dryRun: true`，否则写入 `.dsh-run-replay/plan.json` |
| `replay_diff` | 将回放计划与实际调用结果进行结构化比对 | 接收 `planPath`/内联 `plan` 与 `actualPath`/内联 `actual`；返回 `ok`、计数及 `missing`、`order`、`mismatch`、`unexpected` 列表（计划有结果哈希而实际缺失时报告 `missing-result`） |

支持 JSON 数组、`{ events }`、单事件对象或 JSONL，自动识别常见工具与参数/结果字段，损坏条目计数跳过；参数与结果均按排序键规范化 JSON 计算 SHA-256。

## 安装与启用

```bash
dsh plugin --profile <name> add dsh-run-replay
```

或从本地 monorepo 目录安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-run-replay
```

## 快速上手与配置

1. **生成回归计划**：将基线轨迹放在 `.dsh-run-replay/trace.jsonl`（或传入 `tracePath`/`events`），调用 `replay_plan` 生成 `.dsh-run-replay/plan.json`。
2. **比对实际运行**：调用方重新执行工具并将结果放入 `.dsh-run-replay/actual.json`（或传入 `actualPath`/`actual`），运行 `replay_diff` 检查缺失、乱序与结果漂移。

默认状态路径：`.dsh-run-replay/trace.jsonl`、`.dsh-run-replay/plan.json`、`.dsh-run-replay/actual.json`（均可参数覆盖）。

## 边界、安全与文档

- **不重新执行工具**：仅构建和比对回放计划，实际执行工具由调用方负责；不采集环境变量，也不能证明网络或数据库调用的幂等性。
- **结构哈希局限**：计划仅保存参数摘要而非完整参数，无法仅凭计划重建原调用；哈希严格区分 JSON 类型（如 `1` 与 `"1"` 哈希不同），自定义轨迹字段需预先适配。
- **更多文档**：详见 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 与 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

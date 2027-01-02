# dsh-etl

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 声明式 ETL 流水线规划、运行台账与血缘追踪插件。** 对抽取-转换-加载步骤的依赖图做拓扑排序与环检测，记录运行台账并输出节点与输出-输入血缘边，不在插件进程内搬运真实数据。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-etl
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-etl
```

在对话中触发规划与血缘查看，例如：

> 使用 `etl_plan` 校验 `.dsh-etl/pipelines.json` 的步骤依赖并拓扑排序，再调用 `etl_lineage` 查看上下游血缘边，或用 `etl_run` 记录一次运行台账。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-etl
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `etl_plan` | 归一化流水线、拓扑排序并检测环或非法依赖 | 输入流水线或 `.dsh-etl/pipelines.json`（支持 `pipelineId`）；返回执行顺序与依赖错误 |
| `etl_run` | 以内置空操作处理器执行计划并记录运行台账 | 输入流水线与可选 `dryRun`；记录各步骤状态并追加写入 `.dsh-etl/runs.jsonl`（`dryRun: true` 除外） |
| `etl_lineage` | 输出流水线节点与血缘关系 | 返回步骤节点、显式依赖边与输出-输入数据血缘边 |

## 状态文件与边界

- **默认状态文件**：`.dsh-etl/pipelines.json`（单条 `steps` 或按 `pipelineId` 索引的多条流水线）与 `.dsh-etl/runs.jsonl`（`etl_run` 追加写入的运行台账）。
- **规划与记账定位**：本版本为规划器与台账工具，**不是**真实数据执行引擎；不读取/转换/写入数据集，不连接数仓，不调度定时任务，也不支持失败重试或并发执行。
- **范围声明**：`etl_run` 使用内置 no-op 处理器并将计划步骤记为成功，暂不支持调用方注入自定义处理器；所有输入/输出路径均按不透明字符串处理。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无外部网络请求，声明 `tools:register`、`fs:read` 与 `fs:write` 能力。
- **详细文档**：更多参数与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

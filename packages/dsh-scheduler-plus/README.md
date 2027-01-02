# dsh-scheduler-plus

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 叠加在官方 `schedule` 能力之上的间隔任务台账插件，提供依赖关系、重试次数与两阶段派发跟踪。PerryLink 社区第三方插件，与 DSH 官方无隶属关系。

- **版本**：`0.1.2`
- **兼容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **权限**：`tools:register`、`fs:read`、`fs:write`
- **许可证**：Apache-2.0

## 为什么需要这个插件

官方 `schedule` 适合定时提醒与提示词触发，而链式数据或报表流水线往往还需要任务依赖、失败重试预算与显式派发记录。`dsh-scheduler-plus` 在本地维护独立的 JSON 任务台账（不改动官方定时任务），按两阶段派发模型管理任务状态与下次到期时间。

## 核心能力与工具

| 工具 | 用途 | 关键输入与输出 |
| --- | --- | --- |
| `job_add` | 向任务台账新增间隔任务 | 接收 `{ intervalMinutes, command, dependsOn, retries }`；默认由命令派生 `id` 并拒绝重复 `id` |
| `job_list` | 查看全部任务状态与阻塞信息 | 返回各任务状态（`pending`/`ok`/`running`/`failed`/`done`）、下次运行时间、是否到期、阻塞依赖与失败计数 |
| `job_run` | 两阶段派发与回执记录 | 首次调用返回到期命令并标为 `running`；再次传入 `id` 与 `result: "ok" | "failed"` 记录结果并计算下次运行；指定 `id` 可提前派发未到期任务 |

依赖在至少成功完成一次（`ok` 或 `done`）后即视为满足；每次失败消耗一次重试，重试预算耗尽后状态转为 `failed` 且不再到期，直至人工编辑台账。

## 安装与启用

```bash
dsh plugin --profile <name> add dsh-scheduler-plus
```

或从本地 monorepo 目录安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-scheduler-plus
```

## 快速上手与配置

1. **登记链式任务**：调用 `job_add` 依次登记上游与下游任务（通过 `dependsOn` 关联），持久化在 `.dsh-jobs/jobs.json`。
2. **两阶段派发与回执**：先调用 `job_run` 获取到期命令列表并由 Agent/人工执行，再调用 `job_run { id, result: "ok" | "failed" }` 回填结果。

默认台账文件为 `.dsh-jobs/jobs.json`（`{ "version": 1, "jobs": [...] }`）。

## 边界、安全与文档

- **与官方 `schedule` 严格隔离**：从不枚举、修改、暂停或取消官方定时任务。
- **不拉起进程、无后台定时器**：`job_run` 仅返回待执行命令并记录回执，不调用 Shell；到期状态在工具调用时实时计算；崩溃滞留的 `running` 任务需以 `job_run { id, result: "failed" }` 人工解锁；单文件本地 JSON 无锁、无多机协调，也不解析 Cron 表达式。
- **更多文档**：详见 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 与 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

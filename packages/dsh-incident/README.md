# dsh-incident

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 的本地单文件事件台账与复盘报告插件：支持事件建单、状态/时间线/整改项更新，以及按级别统计与 MTTR 汇总的 Markdown 报告输出。

> **非官方与非隶属声明**：`dsh-incident` 由 PerryLink 独立维护，属于社区插件，与 DSH 官方项目无官方隶属、背书或授权关系。

## 核心能力

- **事件建单（`incident_open`）**：登记新事件，支持 `title`、可选 `id`（默认自动生成 `INC-N`）、`severity`、`status`、时间戳、`rootCause`、`timeline` 与 `actions`。
- **增量更新（`incident_update`）**：按 `id` 更新既有事件——替换 `status`/`severity`/`rootCause`/时间戳，追加 `timeline` 与 `actions`；状态切至 `resolved` 自动补全 `resolvedAt`，切离 `resolved` 则自动清空。
- **报告与 MTTR 统计（`incident_report`）**：渲染单条 `id` 或全量事件台账的 Markdown 报告（含严重级别分布与 MTTR），支持可选 `outPath` 落盘。
- **别名规范化与 MTTR 口径**：自动映射 `sev1`–`sev4` → `critical`/`high`/`medium`/`low`、`closed`/`fixed` → `resolved`、`triage`/`ack` → `investigating`；MTTR 为所有带可解析时间戳的 `resolved` 事件 `resolvedAt - startedAt`（缺 `startedAt` 时回退 `detectedAt`）的均值。

## 安装方式

```bash
dsh plugin --profile <name> add dsh-incident
```

从本地 Monorepo 路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-incident
```

## 工具与状态文件

- **`incident_open` / `incident_update` / `incident_report`**：读写单一本地台账 `.dsh-incident/incidents.json`。
- **单文件台账**：适合个人或单线程值守记录，可按需通过 `outPath` 导出 Markdown 复盘报告。

## 运行环境与权限

- **DSH 版本**：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包版本**：`0.1.2`
- **声明权限**：`tools:register`、`fs:read`、`fs:write`

## 使用边界与许可证

本插件为无并发控制的单文件本地台账（并发写入可能互相覆盖），不触发告警寻呼，不与 PagerDuty/Jira/监控系统同步，且不对时间戳做时区归一化。本项目采用 Apache-2.0 许可证。

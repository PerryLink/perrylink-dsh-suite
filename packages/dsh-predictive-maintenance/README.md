# dsh-predictive-maintenance

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向设备资产快照的启发式预测性维护评分与排程插件。PerryLink 社区第三方插件，与 DSH 官方无隶属关系。

- **版本**：`0.1.3`
- **兼容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **权限**：`tools:register`
- **许可证**：Apache-2.0

## 为什么需要这个插件

现场设备巡检与维保排班常面对零散的运行小时、循环次数、温升、振动与距上次维保天数等指标，难以快速排出优先顺序。`dsh-predictive-maintenance` 基于可配置的启发式阈值权重，在本地直接把单台或多台设备快照转化为 0–100 风险分、等级判定与窗口内维护计划，不依赖外部传感器接入或云端建模。

## 核心能力与工具

| 工具 | 用途 | 关键输入与输出 |
| --- | --- | --- |
| `maintenance_score` | 对单台设备资产进行风险评分与分级 | 接收 `asset` 或 `assetPath` 及可选 `thresholds`；返回 `id`、`score`（0–100）、`level`（`low`/`moderate`/`high`/`critical`）、`reasons`、`missing`、`summary` |
| `maintenance_plan` | 为多台设备生成计划窗口内的维护排程 | 接收 `assets` 或 `assetsPath` 及可选 `horizonDays`（默认 `30`）；返回到期 `items`、`warnings` 与 `summary` 统计（含超出窗口的 `deferred` 与指标缺失的 `incomplete` 计数） |

默认 5 项可选指标与权重（缺失项不计风险并计入 `incomplete`）：`runtimeHours`（权重 25，告警 6000 / 严重 9000）、`cycles`（权重 20，400000 / 600000）、`temperatureC`（权重 15，70 / 90）、`vibrationMm`（权重 25，3.5 / 6）、`lastServiceDays`（权重 15，120 / 180）。等级划分：`low`（<20）、`moderate`（<45）、`high`（<70）、`critical`（≥70）；排期档位：立即（0 天，≥70）、紧急（7 天，≥45）、计划（30 天，≥20）、观察（90 天，>0）、仅监测（0）。

## 安装与启用

```bash
dsh plugin --profile <name> add dsh-predictive-maintenance
```

或从本地 monorepo 目录安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-predictive-maintenance
```

## 快速上手与配置

1. **单台设备风险评估**：调用 `maintenance_score`，传入设备指标对象 `asset`（或 `assetPath`），按需通过 `thresholds` 覆盖默认告警与严重阈值。
2. **批量生成维护计划**：调用 `maintenance_plan`，传入资产数组 `assets`（或 `assetsPath`）与 `horizonDays`（如 `30`），获取窗口内到期项 `items`、缺失提醒 `warnings` 以及 `deferred` 汇总。

本插件无全局持久化配置文件，不写入任何磁盘状态。

## 边界、安全与文档

- **纯启发式阈值评分**：并非训练好的机器学习模型，不进行时间序列趋势分析、剩余使用寿命（RUL）预测或替代 OEM 安全限值。
- **零外部连接与零状态写入**：不连接传感器、历史数据库、PLC、SCADA、MES 或网络，也不在本地写入状态文件。
- **更多文档**：详见 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 与 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

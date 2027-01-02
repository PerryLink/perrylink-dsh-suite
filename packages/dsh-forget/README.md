# dsh-forget

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 记录保留与遗忘策略插件。** 按记录 `type` 与留存天数规则规划 `delete`、`redact` 或 `keep` 动作；规划阶段只读，应用阶段默认 `dryRun: true` 预览且绝不覆盖源文件，避免误删数据。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-forget
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-forget
```

在对话中触发规划与安全应用，例如：

> 使用 `forget_plan` 对 `.dsh-forget/records.json` 生成保留与脱敏计划，确认后再调用 `forget_apply`（`dryRun: false`）写入目标输出文件。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-forget
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `forget_plan` | 只读规划每条记录的保留/脱敏/删除动作 | 读取规则与记录（JSON 数组、`{ "records": [...] }`、单对象或 JSONL）；返回每条记录的 `action`、计数、`ageDays` 与命中规则 ID |
| `forget_apply` | 预览或将策略结果写入新输出文件 | 默认 `dryRun: true` 仅预览；设 `dryRun: false` 时写入 `outputPath`（默认 `.dsh-forget/records.applied.json`）并拒绝覆盖源文件 |

## 规则、状态文件与边界

- **匹配与脱敏机制**：规则按顺序匹配且**首条命中生效**（可用靠前的 `keep` 豁免后续删除）；`olderThanDays` 使用 `>=` 对比 `now`（无合法时间戳则不命中年龄规则，`ageDays` 为 `-1`）；`redact` 保留元数据（`id`/`type`/时间戳/`tags`/`tenant`），其余字段替换为 `[REDACTED]` 并记录 `redactedFields`。
- **默认状态文件**：`.dsh-forget/rules.json`、`.dsh-forget/records.json` 与 `.dsh-forget/records.applied.json`；绝不修改源记录文件。
- **范围声明**：本插件为记录转换工具，**不是**安全擦除工具；无法保证从备份、文件系统快照或外部日志中物理销毁数据，也不证明原始数据不可恢复。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无外部网络请求，声明 `tools:register`、`fs:read` 与 `fs:write` 能力。
- **详细文档**：更多参数与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

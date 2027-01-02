# dsh-legal-hold

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向诉讼保全/法律保留台账的本地登记、完整性核查与解除记录 DSH 插件（版本 `0.1.2`）。

> 独立第三方插件（由 `perrylink` 维护），与 DSH 核心项目或任何司法/取证平台无隶属或背书关系。

## 功能概览

`dsh-legal-hold` 将法律保留记录存储在本地 `.dsh-legal-hold/holds.json`（`{ "version": 1, "holds": [] }`，可通过 `path` 覆盖），并注册三个工具：

- `hold_create`：创建包含 `{ id, matter, custodians, sources, startedAt, releasedAt, status, notes }` 的保留记录并追加写入台账。
- `hold_check`：校验单条内联记录、指定 `id` 或全部已存记录，报告 `missing-matter`、`missing-custodians`、`missing-sources`、`missing-startedAt` 与 `invalid-startedAt`。
- `hold_release`：按 `id` 解除指定保留记录，写入解除时间与可选备注（幂等操作）。

## 安装与环境要求

```bash
dsh plugin --profile <name> add dsh-legal-hold
```

或在 monorepo 中通过本地路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-legal-hold
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 声明能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 调用 `hold_create` 登记案件名称（`matter`）、保管人（`custodians`）、数据源（`sources`）及开始时间。
2. 调用 `hold_check` 对台账字段完整性与时间戳有效性进行批量核查。
3. 案件结案或范围变更后，调用 `hold_release` 记录解除时间与备注。

## 边界与免责声明

- 仅作为本地台账记录辅助工具，不构成法律意见，亦非电子取证或证据保全系统。
- 不会实际下发保全指令、不会通知保管人、不会冻结任何邮箱/云盘/系统数据。
- 本地 JSON 文件不提供并发锁或防篡改审计链。

## 文档与许可证

- [详细说明](docs/DETAIL.md) · [市场介绍（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截图分镜](docs/SCREENSHOT-STORYBOARD.md)
- 许可证：Apache-2.0（[LICENSE](LICENSE)）

# dsh-mes-connector

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向扁平 JSON 记录的离线 MES/ERP 声明式字段映射与规则校验 DSH 插件（版本 `0.1.2`）。

> 独立第三方插件（由 `perrylink` 维护），与 DSH 核心项目或任何 MES/ERP/SCADA 厂商无隶属或背书关系。

## 功能概览

`dsh-mes-connector` 不写入状态文件，仅消费本地 JSON 输入，注册两个工具：

- `mes_map`：接收 `records`/`recordsPath` 与 `mapping`/`mappingPath`，按声明式规则执行转换并返回 `ok`、`summary`、映射后的 `records`、`errors`、`mappingErrors` 与 `warnings`。支持四种转换：`direct`（原样复制）、`number`（接受数字与带逗号的数字字符串并返回 JSON 数值）、`date`（解析为 UTC ISO 8601 时间戳）、`uppercase`（转大写字符串）；源/目标字段须在 `sourceFields`/`targetFields` 中声明，目标字段重复会报错（映射继续时首条规则生效）。
- `mes_validate`：仅校验内联 `mapping` 结构，返回 `ok`、`errors`、`warnings` 与结构化 `summary`，不接触业务记录。

## 安装与环境要求

```bash
dsh plugin --profile <name> add dsh-mes-connector
```

或在 monorepo 中通过本地路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-mes-connector
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 声明能力：`tools:register`

## 快速上手

1. 用 `mes_validate` 校验声明式 `sourceFields`、`targetFields` 与 `rules` 映射配置。
2. 用 `mes_map` 对本地 JSON 记录批量执行字段转换，并检查行级 `errors` 与 `warnings`。

## 边界与限制

- 仅作离线字段映射与校验辅助，不建立实时 MES/ERP/SCADA/OPC 连接，不进行身份认证或网络外发。
- 仅支持顶层扁平键，不支持嵌套对象/数组路径、厂商 schema 自动发现或单位换算；`date` 依赖 JavaScript 日期解析，`number` 仅去逗号不处理货币符号。

## 文档与许可证

- [详细说明](docs/DETAIL.md) · [市场介绍（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截图分镜](docs/SCREENSHOT-STORYBOARD.md)
- 许可证：Apache-2.0（[LICENSE](LICENSE)）

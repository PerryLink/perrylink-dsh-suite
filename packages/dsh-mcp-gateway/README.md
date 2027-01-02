# dsh-mcp-gateway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 MCP 服务注册表管理、调用前建议性放行判定与本地审计日志的 DSH 插件（版本 `0.1.3`）。

> 独立第三方插件（由 `perrylink` 维护），与 DSH 核心项目或任何 MCP 代理/网关厂商无隶属或背书关系。

## 功能概览

`dsh-mcp-gateway` 使用 `.dsh-mcp/registry.json` 与 `.dsh-mcp/audit.jsonl` 管理本地 MCP 登记与调用前预检，注册两个工具：

- `mcp_registry`：`action: "list"` 读取注册表；`action: "add"` 新增或替换服务配置，含 `transport`（`stdio`/`http`）、连接信息、`tools` 声明列表、带 `*` 通配符的 `allow`/`deny` 规则与 `risk` 等级。
- `mcp_check`：评估 `{ server, tool }`，将判定记录追加至 `.dsh-mcp/audit.jsonl`，并返回 `action`（`allow | deny | ask`）、`matched`、`reason` 与 `risk`。判定优先级：(1) 显式 `deny` 拦截；(2) 显式 `allow` 放行（即使高风险）；(3) `tools` 为空 → `ask`；(4) 工具不在 `tools` 中 → `deny`；(5) 已声明工具按风险判定：`low` → `allow`，`medium`/`high`/`critical` → `ask`。

## 安装与环境要求

```bash
dsh plugin --profile <name> add dsh-mcp-gateway
```

或在 monorepo 中通过本地路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-gateway
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 声明能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 调用 `mcp_registry`（`action: "add"`）登记 MCP 服务、工具清单、风险等级与 `allow`/`deny` 规则。
2. 调用 `mcp_check` 对目标 `{ server, tool }` 执行预检并写入 `.dsh-mcp/audit.jsonl`。

## 边界与限制

- 仅作调用前建议性预检，并非 MCP 代理；不会拦截、启动或转发真实 MCP 流量。
- 审计日志为未签名本地 JSONL；不提供 OAuth、密钥存储或远程同步；风险等级完全依赖运维人工声明。

## 文档与许可证

- [详细说明](docs/DETAIL.md) · [市场介绍（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截图分镜](docs/SCREENSHOT-STORYBOARD.md)
- 许可证：Apache-2.0（[LICENSE](LICENSE)）

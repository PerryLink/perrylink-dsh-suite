# dsh-mcp-tool-policy

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 `.dsh-mcp/policy.json` 规则的只读 MCP 工具放行策略判定与规则校验 DSH 插件（版本 `0.1.2`）。

> 独立第三方插件（由 `perrylink` 维护），与 DSH 核心项目或任何 MCP 代理/网关厂商无隶属或背书关系。

## 功能概览

`dsh-mcp-tool-policy` 仅读取 `.dsh-mcp/policy.json`（不写入任何状态文件），注册两个工具：

- `mcp_policy_check`：按 `.dsh-mcp/policy.json` 评估 `{ server, tool }`，返回胜出动作（`allow`/`ask`/`deny`）、命中规则 ID 列表、胜出原因、默认动作及是否回落默认值。规则支持 `server` 精确或 `*`、`tool` 精确或省略/`*`，大小写不敏感，优先级为 **`deny` > `ask` > `allow`**，同级按声明顺序；文件缺失时视为空策略并默认 `ask`，JSON 格式错误则报错，非法动作在规范化阶段 fail-closed。
- `mcp_policy_rules`：`mode: "list"`（默认）返回规范化规则与 `allow`/`ask`/`deny` 计数；`mode: "validate"` 返回 `valid`、`errors` 与 `warnings`。

## 安装与环境要求

```bash
dsh plugin --profile <name> add dsh-mcp-tool-policy
```

或在 monorepo 中通过本地路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-tool-policy
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 声明能力：`tools:register`

## 快速上手

1. 在项目根目录编写 `.dsh-mcp/policy.json` 声明 `server`/`tool` 放行、询问或拒绝规则。
2. 调用 `mcp_policy_rules`（`mode: "validate"` 或 `"list"`）核查策略语法与分布。
3. 调用 `mcp_policy_check` 获取 `{ server, tool }` 的建议性判定与命中规则 ID。

## 边界与限制

- 仅作建议性策略判定工具，并非 MCP 代理或运行时强制拦截层。
- 只读消费 `.dsh-mcp/policy.json`，不提供策略签名、防篡改、图形界面或热重载。

## 文档与许可证

- [详细说明](docs/DETAIL.md) · [市场介绍（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截图分镜](docs/SCREENSHOT-STORYBOARD.md)
- 许可证：Apache-2.0（[LICENSE](LICENSE)）

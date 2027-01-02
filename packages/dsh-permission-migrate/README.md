# dsh-permission-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

将 Claude Code `permissions` 中的 `allow`/`deny`/`ask` 规则静态转换为 DSH 风格对象并校验冲突的只读 DSH 插件（版本 `0.1.3`）。

> 独立第三方插件（由 `perrylink` 维护），与 DSH 核心项目或 Anthropic / Claude Code 无隶属或背书关系。

## 功能概览

`dsh-permission-migrate` 仅静态读取输入文件，不修改任何 profile 或写入状态，注册两个工具：

- `permission_migrate`：将内联 `settings` 或 `settingsPath` 中的 `allow`/`deny`/`ask` 规则转换为 `{ action, tool, pattern, raw }`，输出分动作计数、警告与 `format: "json" | "yaml"` 内容。工具名与模式原样保留（不改写 Claude Code 的 `:*` 前缀简写），无括号的裸工具名映射为 `pattern: "*"`。
- `permission_validate`：校验内联 `rules`、`rulesPath` 或待迁移的设置文件，返回 `valid`、错误/警告计数与按索引定位的问题：错误含未知动作、空工具名、空模式、非对象规则、同 `tool(pattern)` 动作冲突；警告含缺失 `raw` 来源与完全重复规则。

## 安装与环境要求

```bash
dsh plugin --profile <name> add dsh-permission-migrate
```

或在 monorepo 中通过本地路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-permission-migrate
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 声明能力：`tools:register`

## 快速上手

1. 调用 `permission_migrate` 读取 Claude Code 设置文件并生成 JSON 或 YAML 规则草案。
2. 调用 `permission_validate` 排查空字段、重复项与同 `tool(pattern)` 动作冲突，人工复核后再应用到目标 DSH 配置。

## 边界与限制

- 仅作静态语法转换器，并非权限强制执行层；不会自动写入或修改任何 DSH profile。
- 不校验目标工具是否存在，不迁移 hooks、sandbox、环境变量、模型或 MCP 配置；冲突检测仅限于完全相同的 `tool(pattern)` 组合，不建模宽泛通配符重叠。

## 文档与许可证

- [详细说明](docs/DETAIL.md) · [市场介绍（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截图分镜](docs/SCREENSHOT-STORYBOARD.md)
- 许可证：Apache-2.0（[LICENSE](LICENSE)）

# dsh-approval-rules

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 声明式审批规则评估插件。** 基于 `.dsh-approval/rules.json` 对工具调用按 **deny > ask > allow**（默认 `ask`）优先级输出审批判定。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-approval-rules
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-approval-rules
```

在对话中评估工具调用审批策略，例如：

> 使用 `approval_evaluate` 评估工具 `wire_transfer`、风险等级 `high`、金额 `25000` 是否需要审批，并返回命中的规则。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-approval-rules
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `approval_evaluate` | 评估单次工具调用审批结论 | 输入 `{ tool, risk, amount }`；按 `deny > ask > allow` 返回决策与命中规则列表 |
| `approval_rules` | 查看当前生效的审批规则 | 读取并列出 `.dsh-approval/rules.json` 中的全部规则 |

## 规则语义与边界

- **优先级与默认值**：多条规则命中时严格遵循 `deny > ask > allow`；未命中或配置文件缺失时默认返回 `ask`。
- **过滤条件（逻辑 AND）**：支持 `tool`（锚定通配 `*` / `?`）、`risk`（最低风险门槛）与 `amountOver`（严格大于金额下限）。
- **范围声明**：纯**建议性**决策引擎，只读 `.dsh-approval/rules.json`，不直接拦截或强制执行宿主工具调用。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、只读配置、无外部网络请求，仅声明 `tools:register` 能力。
- **详细文档**：更多规则示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

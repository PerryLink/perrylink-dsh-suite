# dsh-agent-passport

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 智能体身份与授权审计插件。** 为每个 Agent 登记作用域、工具白名单（支持 `*` 及前缀/后缀通配符如 `db_*`）与有效期，并将每次授权校验记入 JSONL 审计日志。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-agent-passport
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-agent-passport
```

在对话中绑定并检查身份，例如：

> 使用 `identity_bind` 为 `analyst-bot` 绑定只读作用域与 `db_*` 白名单，再调用 `identity_check` 校验其调用 `db_query` 的授权结果。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-agent-passport
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `identity_bind` | 登记或更新 Agent 身份 | 绑定 Agent ID、作用域、工具白名单（如 `*`、`db_*`）与有效期 |
| `identity_check` | 校验某次工具调用授权 | 返回 `allow` / `deny` / `expired` 判定并追加审计记录 |
| `identity_list` | 列出已登记身份 | 返回当前注册表中的 Agent 列表与状态摘要 |

## 状态文件与边界

- **本地状态**：身份注册表保存在 `.dsh-identity/registry.json`，授权校验日志追加写入 `.dsh-identity/audit.jsonl`。
- **通配匹配**：支持全量通配 `*` 及前缀/后缀模式（如 `db_*`），到期后自动判定为 `expired`。
- **范围声明**：仅提供**建议性**身份与授权检查，不包含加密、数字签名或哈希链防篡改，且信任本机系统时钟。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无外部网络请求；显式声明 `tools:register`、`fs:read` 与 `fs:write` 用于读写 `.dsh-identity/`。
- **详细文档**：更多参数与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

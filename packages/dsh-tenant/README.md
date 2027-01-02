# dsh-tenant

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH（DeepSeek Shell）的多租户逻辑策略与审计插件，用于维护租户与智能体绑定关系、校验工作区路径归属并汇总审计使用记录。

> **独立性声明**：本插件为 PerryLink 维护的独立社区项目，与 DeepSeek 及 DSH 官方团队无隶属关系。

## 核心能力

- **绑定租户与智能体（`tenant_bind`）**：在 `.dsh-tenant/registry.json` 中绑定 `{ tenantId, agentId }` 并追加审计日志；同组重复绑定保持幂等，若智能体已绑定其他租户、租户不存在或超出 `maxAgents` 上限则拒绝。
- **资源访问判定（`tenant_check`）**：评估 `{ tenantId, agentId, resource }`，返回 `allow` 或 `deny` 及状态码与原因，依次核查租户存在性、智能体绑定关系与 `workspaceRoot` 路径包含关系；除 `dryRun: true` 外均写入审计记录。
- **租户台账与用量汇总（`tenant_list`）**：列出各租户的套餐、工作区根目录、配额上限（`maxAgents`、`maxTokensPerDay`，`0` 表示不限制）、已绑定智能体数，并汇总 `.dsh-tenant/audit.jsonl` 中的使用记录（`maxAgents` 在绑定时强制执行，`maxTokensPerDay` 仅用于汇总上报）。

## 安装与配置

```bash
dsh plugin --profile <name> add dsh-tenant
# 或从本地 monorepo 克隆路径安装
dsh plugin --profile <name> add ./packages/dsh-tenant
```

权限声明：`tools:register`、`fs:read`、`fs:write`。兼容性：DSH `>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。

## 使用示例

```json
{
  "tool": "tenant_check",
  "arguments": {
    "tenantId": "acme",
    "agentId": "agent-1",
    "resource": "/srv/tenants/acme/reports/q1.json",
    "dryRun": false
  }
}
```

可先调用 `tenant_bind` 完成绑定，再在敏感操作前调用 `tenant_check` 校验归属，并通过 `tenant_list` 定期核对配额与审计汇总。

## 本地存储与边界

- **本地存储**：默认读写 `.dsh-tenant/registry.json` 与 `.dsh-tenant/audit.jsonl`，可通过 `registryPath` / `auditPath` 参数覆写。
- **使用边界**：仅作为逻辑策略层，不会创建操作系统用户或施加操作系统/文件系统级权限隔离；`agentId` 由调用方自声明，未提供身份认证；路径包含校验仅做字符串规范化（不解析符号链接或 Windows 短文件名，且区分大小写）；无跨进程文件锁。

## 文档与许可

- 详细技术说明：`docs/DETAIL.md`
- 市场与展示素材：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- 开源协议：Apache-2.0

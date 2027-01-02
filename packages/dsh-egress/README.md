# dsh-egress

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 出站策略与 JSONL 审计插件。** 按域名、路径前缀与 HTTP 方法评估 URL 出站策略并返回 `allow | deny | ask` 判定，同时追加记录可核验的本地 JSONL 审计日志；本插件为策略判定工具，而非网络代理。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-egress
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-egress
```

在对话中触发策略评估与审计汇总，例如：

> 使用 `egress_check` 检查目标 URL 与 HTTP 方法是否符合 `.dsh-egress/policy.json`，并用 `egress_audit` 汇总近期出站决策与高频域名。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-egress
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `egress_check` | 按工作区策略判定 URL 与方法是否放行 | 输入 `{ url, method }` 与可选 `dryRun`；对比 `.dsh-egress/policy.json` 返回 `allow`/`deny`/`ask` 与命中规则 ID，并追加一条审计记录（`dryRun` 除外） |
| `egress_audit` | 汇总本地出站审计日志 | 读取 `.dsh-egress/audit.jsonl`；输出按动作统计、高频主机、方法分布与近期判定 |

## 策略、状态文件与边界

- **裁决优先级**：任一命中的 `deny` 优先，其次 `ask`，再次 `allow`，均未命中则回退 `default`；通配域名如 `*.example.org` 同时匹配 `example.org` 与任意子域名。
- **状态文件**：策略文件 `.dsh-egress/policy.json` 与追加日志 `.dsh-egress/audit.jsonl`。
- **范围声明**：本版本**不拦截** shell 子进程流量、DNS 查询或模型服务商请求，仅提供策略判定与审计轨迹；强制拦截需由 Agent 或封装工具在请求前主动调用 `egress_check`。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无外部网络请求，声明 `tools:register`、`fs:read` 与 `fs:write` 能力。
- **详细文档**：更多参数与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

# dsh-compliance-evidence

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 合规证据整理插件。** 扫描本地 `*.jsonl` 审计日志并映射到 SOC 2、ISO 27001 与等保 2.0（MLPS）控制项，生成带逐条与整包 SHA-256 哈希的证据包及缺口报告。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-compliance-evidence
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-compliance-evidence
```

在对话中触发证据整理，例如：

> 使用 `evidence_collect` 扫描 `./audit-logs` 生成带 SHA-256 哈希的合规证据包，并用 `evidence_gaps` 查看已覆盖、部分覆盖与缺失控制项。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-compliance-evidence
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `evidence_collect` | 扫描 `*.jsonl` 并生成带哈希证据包 | 输入 `evidenceDir`、可选 `controlsPath` 与 `outputPath`；映射 `type`/`action`/`evidenceType`/`types` 至 8 项内置示例控制项（SOC 2 / ISO 27001 / 等保 2.0），输出含逐条 SHA-256 的 `items`、整包 `sha256`、统计计数、`gaps` 与 `markdown` |
| `evidence_gaps` | 评估证据包对控制项的覆盖缺口 | 输入 `evidencePath` 与可选 `controlsPath`；输出已覆盖、部分覆盖与缺失控制项清单 |

## 规则、状态文件与边界

- **控制项配置**：默认推荐自定义控制项路径为 `.dsh-compliance-evidence/controls.json`；未传入 `outputPath` 时不写入任何本地状态文件。
- **内置示例与匹配规则**：内置 8 条跨 SOC 2 / ISO 27001 / 等保 2.0 的示例控制项，采用全部 `evidenceTypes` 均须满足的匹配规则，生产使用前请按组织控制矩阵替换。
- **范围声明**：仅用于本地证据归集与哈希摘要，**不构成**认证结论或审计意见；不提供数字签名、可信时间戳（TSA）或留存期强制执行。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无外部网络请求，声明 `tools:register`、`fs:read` 与 `fs:write` 能力。
- **详细文档**：更多参数与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

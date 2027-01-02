# dsh-sandbox-attest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向沙箱配置快照的规范化 JSON 证明、SHA-256 摘要生成、环境哈希与顶层字段漂移检测插件。PerryLink 社区第三方插件，与 DSH 官方无隶属关系。

- **版本**：`0.1.2`
- **兼容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **权限**：`tools:register`、`fs:read`、`fs:write`
- **许可证**：Apache-2.0

## 为什么需要这个插件

在审计或多环境部署 Agent 沙箱时，团队需要把声明的沙箱策略固化为可比对的规范化快照，在不暴露原始环境变量的前提下核对是否发生配置漂移。`dsh-sandbox-attest` 将输入配置规范化并计算确定性 SHA-256 摘要，并支持在两个快照间按 6 个顶层字段检测漂移。

## 核心能力与工具

| 工具 | 用途 | 关键输入与输出 |
| --- | --- | --- |
| `sandbox_attest` | 生成规范化沙箱证明与 SHA-256 摘要 | 接收内联 `config` 或 `configPath` 及可选 `outPath`；返回规范化 `attestation`、规范 JSON、SHA-256 `hash` 与校验告警；指定 `outPath` 时写出 `{ attestation, canonical, hash }` |
| `sandbox_drift` | 对比基线与当前沙箱快照的顶层漂移 | 接收 `baseline`/`baselinePath` 与 `current`/`currentPath`（均兼容原始证明或封装信封）；返回发生变更的顶层字段（`sandboxMode`、`network`、`filesystem`、`allowedTools`、`deniedTools`、`envHash`）、前后值及双方合法性 |

规范化规则：`network`/`filesystem` 兼容简写并统一为 `mode` + 排序列表；`allowedTools`/`deniedTools` 自动去重排序（哈希对数组顺序不敏感）；`envHash` 为 `config.env` 规范 JSON 的 SHA-256，原始 `env` 永不写入证明（显式提供的 `envHash` 会保留并校验）。

## 安装与启用

```bash
dsh plugin --profile <name> add dsh-sandbox-attest
```

或从本地 monorepo 目录安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-sandbox-attest
```

## 快速上手与配置

1. **生成基线证明**：调用 `sandbox_attest` 传入 `config`（或 `configPath`）与自定义 `outPath`（如 `.dsh-sandbox-attest/attestation.json`）。
2. **检测配置漂移**：调用 `sandbox_drift` 对比基线与当前快照，审查变更字段与前后值。

插件无硬编码状态路径，仅在调用方指定 `outPath` 时写入文件。

## 边界、安全与文档

- **仅限建议性台账，非沙箱强制执行**：不启动、不检查也不修改运行中的真实沙箱，也不读取真实进程环境变量（仅对传入的 `config.env` 计算哈希）；若调用方传入虚假快照，仍会生成格式合法的证明。
- **对比与信任边界**：`sandbox_drift` 仅在 6 个顶层字段粒度比对（不做嵌套逐键 diff），且不包含数字签名、PKI 或防篡改存储。
- **更多文档**：详见 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 与 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

# dsh-check-engine

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 声明式规则包核查引擎。** 使用内置（`tender`、`ehs`）或自定义 `*.json` 规则包核查文本文档与 JSON 对象，输出结构化差异清单及可选 SARIF 2.1.0 报告。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-check-engine
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-check-engine
```

在对话中调用规则包核查，例如：

> 先用 `check_packs` 查看可用规则包，再用 `check_run` 使用 `tender` 规则包核查标书文本并输出 SARIF 2.1.0 结果。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-check-engine
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `check_run` | 按规则包核查文本或 JSON | 输入 `packId` / `packPath`、`text` / `data`、可选 `format: "sarif"`；输出命中的差异与 SARIF 2.1.0 |
| `check_packs` | 列出内置与本地规则包 | 返回内置 `tender`、`ehs` 及目录中自定义 `*.json` 规则包清单 |

## 规则模式与边界

- **文本规则模式**：支持 `required`（必含）、`forbidden`（禁含）与 `extract`（字段提取）。
- **JSON 字段规则**：支持 `required`、`min`、`max`、`equals` 与 `pattern` 校验。
- **范围声明**：输出仅用于**提示人工复核**，不替代招投标法务、EHS 合规审核或权威认证结论。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无状态只读、无外部网络请求，仅声明 `tools:register` 能力。
- **详细文档**：更多规则包格式见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

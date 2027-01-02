# dsh-8d

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 8D / CAPA 报告完整性检查插件。** 逐项核对 D1–D8 八个步骤与关键要素，生成 0–100 分汇总、缺失项清单与 `ready` 就绪判定。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-8d
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-8d
```

在对话中触发检查，例如：

> 使用 `eightd_check` 检查 `./reports/8d-2026-04.md` 是否覆盖全部 D1–D8 步骤，并列出缺失要素。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-8d
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `eightd_check` | 核查 8D / CAPA 报告完整性 | 输入 `input` / `inputPath` / `text` / `textPath`；输出 D1–D8 分步状态、`findings`、`summary`（0–100 分）与 `ready` |
| `eightd_template` | 生成标准 8D / CAPA 报告骨架 | 输出涵盖 D1–D8 必填字段的结构化模板 |

## 核查规则与边界

- **逐项 D1–D8 检查**：覆盖 D1（团队）、D2（问题描述）、D3（临时围堵）、D4（根本原因）、D5（永久纠正措施）、D6（实施与验证）、D7（预防再发生）、D8（团队表彰与关闭）。
- **词法关键字匹配**：基于确定性规则与关键字检测，可离线稳定复现，适合提交前的快速自检。
- **范围声明**：仅用于文档完整性预检，**不构成**质量审核结论、IATF 16949 认证判定或医疗器械 CAPA 法定表单。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无状态、无外部网络请求，仅声明 `tools:register` 能力。
- **详细文档**：更多参数与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

# dsh-clinical-trial

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 临床试验文档预检插件。** 在人工复核前检查 GCP / CTMS 试验文档清单齐备性、知情同意签署、日期逻辑、不良事件（AE）上报与监查偏离项。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-clinical-trial
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-clinical-trial
```

在对话中触发预检，例如：

> 使用 `trial_check` 预检 `./data/trial.json` 的 GCP 文档清单与不良事件记录，并用 `trial_summary` 汇总齐备度与问题严重级别。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-clinical-trial
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `trial_check` | 核查 GCP / CTMS 文档清单、日期与 AE 逻辑 | 输入内联 `trial` 或 `trialPath`；检查 `protocol`/`icf`/`consent`/`aeLog`/`monitoring`/`deviation` 缺失、未签署/未批准、非法或未来日期、知情同意早于 ICF 版本日期、严重 AE 缺上报日或早于发生日、逾期监查与未关闭偏离 |
| `trial_summary` | 输出试验文档齐备度汇总 | 输入内联 `trial` 或 `trialPath`；返回已齐/缺失数量、完整度百分比、缺失文档列表与各严重级别计数 |

## 核查规则与边界

- **结构与逻辑检查**：覆盖 6 类核心文档的存在性、显式 `signed: false` / `approved: false`、版本/审批/访视顺序、知情同意与 ICF 版本日期先后、AE 必填术语与日期以及严重 AE 上报时序。
- **路径仅做存在性校验**：文档记录中引用的文件路径仅检查是否填写，**不会**打开、解析或验证外部 PDF/扫描件内容。
- **范围声明**：仅用于人工复核前的清单预检，**不构成** GCP 合规结论、监管核查意见或临床医学建议。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无状态只读、无外部网络请求，仅声明 `tools:register` 能力。
- **详细文档**：更多参数与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

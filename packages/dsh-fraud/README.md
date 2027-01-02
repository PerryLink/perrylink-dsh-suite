# dsh-fraud

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 的本地交易异常启发式筛查插件：内置 6 类常见费用/采购异常检测器与规则校验，不写入本地状态。

> **非官方与非隶属声明**：`dsh-fraud` 由 PerryLink 独立维护，属于社区插件，与 DSH 官方项目无官方隶属、背书或授权关系。

## 核心能力

- **交易启发式扫描（`fraud_scan`）**：接收内联 `txns` 或文件 `txnsPath` 及可选 `rules`/`rulesPath`，输出命中 `findings`、0–100 综合分流分 `score`、`summary` 及生效规则来源；非数值 `amount` 行自动跳过并计入 `summary.skipped`。
- **6 类内置检测器**：重复发票（相同 `invoiceId` 或相同供应商+金额+日期）、整额交易（整数且 `>= roundMinAmount`）、周末/节假日交易（周六/周日或 `holidays` 列表中的 `YYYY-MM-DD`）、拆分交易（`splitWindowDays` 窗口内 `>= splitMinCount` 笔均 `< splitThreshold` 且合计 `>= splitThreshold`）、供应商与员工同名（规范化字母数字比对）、超限额交易（`abs(amount) > overThreshold`，设为 `0` 关闭）。
- **规则查询与校验（`fraud_rules`）**：`action: "list"`（默认）展示当前生效规则；`action: "validate"` 检查规则对象并返回 `errors` 与 `warnings`。
- **分流权重评分**：按严重级别加权累计（`critical: 30`、`high: 15`、`medium: 8`、`low: 3`、`info: 0`），上限 `100`，仅用于人工复核排序而非欺诈概率。

## 安装方式

```bash
dsh plugin --profile <name> add dsh-fraud
```

从本地 Monorepo 路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-fraud
```

## 工具与规则来源

- **`fraud_scan`**：执行交易扫描并生成分流报告；不写入任何状态文件，若存在 `.dsh-fraud/rules.json` 则优先读取，否则使用内置默认规则。
- **`fraud_rules`**：列出当前生效规则或校验自定义规则配置。

## 运行环境与权限

- **DSH 版本**：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包版本**：`0.1.3`
- **声明权限**：`tools:register`

## 使用边界与许可证

本插件仅提供规则启发式初筛与分流排序，不构成欺诈定性证据，也不得单独作为拒付、纪律处分或法律行动的唯一依据。本项目采用 Apache-2.0 许可证。

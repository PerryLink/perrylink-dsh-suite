# dsh-tax-reconcile

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH（DeepSeek Shell）的只读三方税务对账插件，按发票号（`no`）核对发票、纳税申报与总账三组结构化记录，快速定位漏报、漏入账以及金额与税额差异。

> **独立性声明**：本插件为 PerryLink 维护的独立社区项目，与 DeepSeek 及 DSH 官方团队无隶属关系。

## 核心能力

- **三方勾稽核对（`tax_reconcile`）**：支持直接传入内联 `invoices` / `filings` / `ledger` 数组，或指定路径 `invoicesPath` / `filingsPath` / `ledgerPath`，并支持 `format: "json" | "csv"` 输出。
- **差异与异常汇总**：读取 `{ no, date, amount, tax }` 记录，以发票集为基准按 `no` 匹配，输出 `matched`、`missingInFiling`、`missingInLedger`、`amountDiffs` 与 `taxDiffs`（带符号差值，默认容差 `0.01`）。
- **孤立项与数据质量计数**：统计 `orphanFilings`、`orphanLedger`、无效记录数以及重复发票号数量，帮助快速识别源表脏数据。

## 安装与配置

```bash
dsh plugin --profile <name> add dsh-tax-reconcile
# 或从本地 monorepo 克隆路径安装
dsh plugin --profile <name> add ./packages/dsh-tax-reconcile
```

权限声明：`tools:register`。兼容性：DSH `>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。

## 使用示例

```json
{
  "tool": "tax_reconcile",
  "arguments": {
    "invoicesPath": ".dsh-tax/invoices.json",
    "filingsPath": ".dsh-tax/filings.json",
    "ledgerPath": ".dsh-tax/ledger.json",
    "format": "json"
  }
}
```

也支持直接传入内联数组进行一次性对账，或切换 `format: "csv"` 导出表格结果供复核。

## 数据输入与边界

- **只读默认路径**：默认读取 `.dsh-tax/invoices.json`、`.dsh-tax/filings.json`、`.dsh-tax/ledger.json`（兼容裸数组或含对应键/`records` 的对象，文件缺失视为空数组），插件不写入任何文件。
- **使用边界**：仅按 `no` 字段匹配（保留 `date` 字段但不做日期比对）；以发票集合为基准，申报或总账中的孤立项仅计数不逐条返回；重复发票号仅保留首条记录；仅处理纯数字，不提供汇率换算、进位策略、税率计算或 PDF/Office 导入；结果仅作复核辅助，不构成税务意见。

## 文档与许可

- 详细技术说明：`docs/DETAIL.md`
- 市场与展示素材：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- 开源协议：Apache-2.0

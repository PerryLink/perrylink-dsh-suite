# dsh-tax-reconcile 截图分镜（Screenshot Storyboard）

## 镜头 1：发起三方税务对账
- **画面**：DSH 会话中调用 `tax_reconcile`，指定 `.dsh-tax/invoices.json`、`.dsh-tax/filings.json` 与 `.dsh-tax/ledger.json`。
- **重点标注**：展示纯只读模式，不修改任何原始账务文件。

## 镜头 2：核对漏报、漏入账与金额/税额差值
- **画面**：展示返回的 JSON 报告中的 `matched`、`missingInFiling`、`missingInLedger`、`amountDiffs` 与 `taxDiffs`。
- **重点标注**：突出默认容差 `0.01` 与带符号差值（便于分辨多报或少报）。

## 镜头 3：孤立项与数据质量计数
- **画面**：聚焦输出中的 `orphanFilings`、`orphanLedger`、无效记录数及重复发票号计数。
- **重点标注**：说明重复发票号保留首条记录、孤立项仅计数不逐条展开的规则。

## 镜头 4：一键导出 CSV 复核表
- **画面**：切换 `format: "csv"` 输出结构化表格文本，并附注“仅作复核辅助，不构成税务意见”。
- **重点标注**：方便财务人员直接复制或存档复核。

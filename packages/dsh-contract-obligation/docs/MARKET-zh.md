# dsh-contract-obligation 市场详情页（中文）

## 解决什么问题
在合同履约跟踪中，快速从纯文本合同中抽出带义务或期限的条款、识别责任方并归一化 `dueAt` 日期，集中登记到本地 JSON 台账，随时筛选临期与逾期项。

## 核心工具
- `obligation_extract`：只读扫描 `text` / `textPath`，输出 `party`、`obligation`、`deadline`、`clause` 与行号。
- `obligation_ledger`：支持 `add`（去重入账）、`list` 与 `due`（按 `daysLeft` 排序返回临期及逾期项），默认状态文件 `.dsh-contract/ledger.json`。

## 安全与边界
纯 Host-only 本地运行，不访问网络，声明 `tools:register`、`fs:read` 与 `fs:write`。基于正则抽取，不支持 PDF/DOCX/OCR 或自动通知，结果仅作履约核对清单，不构成法律意见。

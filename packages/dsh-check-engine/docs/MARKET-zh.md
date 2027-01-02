# dsh-check-engine 市场详情页（中文）

## 解决什么问题
使用声明式 JSON 规则包对标书、EHS 文档或结构化 JSON 做离线核查，统一输出差异清单与 SARIF 2.1.0 报告。

## 核心工具
- `check_run`：运行内置 `tender` / `ehs` 或自定义 `*.json` 规则包，支持 `required`、`forbidden`、`extract` 及字段约束。
- `check_packs`：列出所有内置与本地规则包。

## 安全与边界
纯 Host-only 无状态只读，无网络请求，仅声明 `tools:register`。结果仅作人工复核提示，不构成专业合规结论。

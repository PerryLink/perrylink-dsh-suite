# dsh-data-guard 市场详情页（中文）

## 解决什么问题
在保存日志、共享文档或转发文本给外部工具前，纯本地检测并脱敏手机号、邮箱、身份证号、银行卡号与 API key，降低敏感信息意外泄露风险。

## 核心工具
- `data_scan`：扫描内联 `text` 或 `textPath`，输出命中位置、类型/严重级别统计与最高级别。
- `data_redact`：将命中项替换为 `[REDACTED:TYPE]` 并返回替换计数；支持通过 `.dsh-dataguard/rules.json` 替换自定义规则。

## 安全与边界
纯 Host-only 无状态只读，不写入文件、不访问网络，仅声明 `tools:register`。基于启发式正则，不做校验码/Luhn 验证，不替代人工合规复核。

# dsh-compliance-evidence 市场详情页（中文）

## 解决什么问题
在内部自查或外部合规审计筹备阶段，将分散的本地 `*.jsonl` 审计日志按控制矩阵归集到 SOC 2、ISO 27001 与等保 2.0 控制项下，生成带逐条与整包 SHA-256 摘要的证据包，并自动列出覆盖缺口。

## 核心工具
- `evidence_collect`：扫描 `evidenceDir` 下的 `*.jsonl` 文件，映射至 8 项内置示例控制项或自定义 `controlsPath`，输出 `items`、整包 `sha256`、`gaps` 与 `markdown`，传入 `outputPath` 时落盘保存。
- `evidence_gaps`：读取已生成的证据包，输出已覆盖、部分覆盖与缺失控制项清单。

## 安全与边界
纯 Host-only 本地运行，不访问网络，声明 `tools:register`、`fs:read` 与 `fs:write`（未传 `outputPath` 时不落盘）。仅用于证据归集与缺口分析，不构成认证结论或审计意见，不提供数字签名或 TSA 时间戳。

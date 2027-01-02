# dsh-audit-stream 市场详情页（中文）

## 解决什么问题
为 Agent 工作流提供本地只追加的 SHA-256 哈希链审计日志，便于离线核验历史记录是否被篡改，并按需导出 JSONL 或简化 CEF 格式对接下游 SIEM。

## 核心工具
- `audit_append`：追加带 `prevHash` 链接的审计事件。
- `audit_tail`：读取最近 N 条记录并校验整条哈希链。
- `audit_export`：导出为 JSONL 或简化 CEF 格式。

## 安全与边界
纯 Host-only 运行，默认写入 `.dsh-audit/stream.jsonl`，显式声明 `fs:read` 与 `fs:write`。属于防篡改可察觉（tamper-evident）方案，不含私钥签名或远端锚定。

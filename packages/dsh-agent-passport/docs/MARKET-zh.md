# dsh-agent-passport 市场详情页（中文）

## 解决什么问题
在多代理协作场景中，为每个 Agent 明确登记作用域、工具白名单（支持 `*` 与 `db_*` 通配）与有效期，并留存可追溯的 JSONL 授权检查日志。

## 核心工具
- `identity_bind`：登记或更新 Agent 身份、作用域、允许工具与过期时间。
- `identity_check`：返回 `allow` / `deny` / `expired` 判定并追加审计记录。
- `identity_list`：查看全部已登记身份及状态摘要。

## 安全与边界
纯 Host-only 运行，状态写入 `.dsh-identity/registry.json` 与 `.dsh-identity/audit.jsonl`，显式声明 `fs:read` 与 `fs:write`。仅作建议性检查，不包含加密签名且信任本地时钟。

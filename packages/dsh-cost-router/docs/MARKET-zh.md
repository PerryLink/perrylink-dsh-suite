# dsh-cost-router 市场详情页（中文）

## 解决什么问题
在多模型协作与预算敏感场景下，按自定义每千 token 单价、质量分与剩余预算快速决定本次调用应选用的模型，并将估算费用追加记录到本地 JSONL 日志。

## 核心工具
- `route_model`：结合 `tokensIn`/`tokensOut`、`complexity` 与 `budgetLeft` 推荐最优模型，返回 `model`、`estimatedCost`、`reason` 与 `alternatives`。
- `cost_record`：按策略估算费用并追加写入 `.dsh-cost/records.jsonl`。

## 安全与边界
纯 Host-only 本地运行，不发起模型调用、不读取密钥、不访问网络，声明 `tools:register`、`fs:read` 与 `fs:write`。策略价格为用户自定义估算，不强制服务端预算上限。

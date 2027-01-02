# dsh-egress 市场详情页（中文）

## 解决什么问题
在 Agent 访问外部 URL 前，按工作区域名、路径前缀与 HTTP 方法策略给出 `allow | deny | ask` 判定，并将决策写入本地 JSONL 审计日志供事后汇总复查。

## 核心工具
- `egress_check`：对照 `.dsh-egress/policy.json` 评估 `{ url, method }`，按 `deny > ask > allow > default` 裁决并追加审计记录（支持 `dryRun`）。
- `egress_audit`：汇总 `.dsh-egress/audit.jsonl` 中的动作分布、高频主机、HTTP 方法与近期判定。

## 安全与边界
纯 Host-only 本地运行，不发起网络请求，声明 `tools:register`、`fs:read` 与 `fs:write`。本插件为策略判定工具而非网络代理，不拦截 shell 子进程流量或 DNS。

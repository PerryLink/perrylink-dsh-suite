# dsh-sandbox-attest 市场介绍（中文）

## 一句话定位

面向沙箱配置快照的规范化 JSON 证明、SHA-256 摘要生成与 6 字段漂移检测插件，不保存原始环境变量即可留存审计指纹。

## 核心痛点与价值

- **配置写法不一难比对**：简写与完整对象、数组顺序差异会让同一沙箱策略产生不同哈希。
- **审计快照不敢落盘明文环境变量**：直接存 `env` 易泄露敏感配置。
- **本插件解决方式**：`sandbox_attest` 自动规范化 `network`/`filesystem` 并去重排序工具白黑名单，将 `config.env` 转为 `envHash`（原始 `env` 永不落盘），输出规范 JSON 与 SHA-256 `hash`；`sandbox_drift` 在 6 个顶层字段上对比基线与当前快照并给出前后值。

## 典型使用场景

1. **发布前冻结沙箱基线**：调用 `sandbox_attest` 生成 `.dsh-sandbox-attest/attestation.json`。
2. **变更前后漂移审查**：调用 `sandbox_drift` 核对 `sandboxMode`/`network`/`filesystem`/`allowedTools`/`deniedTools`/`envHash` 是否变化。
3. **环境变量脱敏指纹**：仅比对 `envHash` 即可确认环境配置是否一致。

## 明确边界

- 仅为建议性台账而非沙箱强制执行；不启动、检查或修改真实沙箱，也不读取真实进程环境。
- 仅在 6 个顶层字段粒度比对，不包含数字签名、PKI 或防篡改存储。

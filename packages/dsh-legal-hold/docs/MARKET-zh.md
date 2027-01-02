# dsh-legal-hold 市场介绍（中文）

## 一句话定位

把诉讼保全/法律保留台账留在本地 `.dsh-legal-hold/holds.json`，支持登记、缺失字段核查与幂等解除记录。

## 核心场景

- **结构化登记**：通过 `hold_create` 记录 `matter`、`custodians`、`sources`、`startedAt` 与备注。
- **完整性体检**：通过 `hold_check` 检查内联对象、指定 `id` 或全量台账，输出 `missing-matter`、`missing-custodians`、`missing-sources`、`missing-startedAt`、`invalid-startedAt`。
- **结案解除留痕**：通过 `hold_release` 幂等记录解除时间与原因备注。

## 明确边界

- 仅作本地台账辅助，不构成法律意见，也不替代专业电子取证或证据保全系统。
- 不执行真实数据冻结、不发送保管人通知、不提供并发锁或防篡改审计链。

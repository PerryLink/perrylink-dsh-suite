# dsh-claim-review 市场详情页（中文）

## 解决什么问题
在医疗与保险理赔初审阶段，用确定性规则核查必备材料、理赔类型、金额区间、提交时滞与诊断匹配，并支持批量汇总通过率与严重级别分布。

## 核心工具
- `claim_check`：单笔理赔预审，发现 `critical` / `high` / `medium` 级别问题时返回 `ok: false`。
- `claim_summary`：批量理赔统计汇总。

## 安全与边界
纯 Host-only 无状态只读，不访问网络，仅声明 `tools:register`。仅作理赔预审清单，不替代保险裁决或医疗审核；查重与防欺诈可配合 `dsh-fraud`。

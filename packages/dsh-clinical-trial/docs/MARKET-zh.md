# dsh-clinical-trial 市场详情页（中文）

## 解决什么问题
在临床试验质量复核或监查前，快速预检 GCP / CTMS 试验文档清单齐备性、知情同意签署时间逻辑、不良事件（AE/SAE）上报完整性以及逾期监查与未关闭偏离。

## 核心工具
- `trial_check`：逐项核查 `protocol`/`icf`/`consent`/`aeLog`/`monitoring`/`deviation` 缺失、未签署/未批准、异常或未来日期、知情同意早于 ICF 版本日、SAE 缺上报日或早于发生日、逾期监查与未关闭偏离。
- `trial_summary`：输出已齐/缺失数量、完整度百分比、缺失清单与严重级别分布。

## 安全与边界
纯 Host-only 无状态只读，不打开外部文档路径，不访问网络，仅声明 `tools:register`。结果仅作人工复核前清单预检，不构成 GCP 合规结论。

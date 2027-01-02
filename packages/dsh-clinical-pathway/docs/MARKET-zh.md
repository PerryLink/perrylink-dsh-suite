# dsh-clinical-pathway 市场详情页（中文）

## 解决什么问题
在病历质控与临床路径复盘前，快速比对标准路径与实际执行记录，定位缺失必填步骤、顺序倒置以及相对预期天数的延误，并为缺省变异原因的记录留出统一占位。

## 核心工具
- `pathway_check`：核查已完成、缺失、可选缺失、计划外项、`orderIssues`、延期步骤与完成率，并给出 `ok` 判定（仅缺失必填、顺序冲突或未知 `stepId` 置为 `false`）。
- `pathway_variance`：以第 0 天为起点计算 `on-time`/`delayed`/`early`、`totalDeviationDays` 与 `totalDelayDays`，缺省原因自动标记 `reasonPlaceholder` 并计入 `unexplained`。

## 安全与边界
纯 Host-only 无状态只读，不访问网络，仅声明 `tools:register`。仅作行政记录偏差核查，不构成临床判断或医疗建议。

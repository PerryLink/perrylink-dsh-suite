# dsh-entity 市场详情页（中文）

## 解决什么问题
面向中小规模联系人或主数据记录集，按姓名、邮箱、电话与组织字段归一化并两两打分，聚类疑似重复项并合并为带别名的规范实体。

## 核心工具
- `entity_resolve`：读取 `.dsh-entity/records.json` 或内联记录，按精确匹配与加权 Jaccard（默认 `threshold: 0.7`）返回 `clusters` 与连边。
- `entity_merge`：依据聚类结果生成规范实体、别名映射与未匹配 ID。

## 安全与边界
纯 Host-only 无状态只读，不修改源记录、不访问网络，仅声明 `tools:register`。采用确定性词法匹配，不含编辑距离或拼音音译，合并前请复核聚类结果。

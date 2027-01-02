# dsh-data-contract 市场详情页（中文）

## 解决什么问题
在数据入库、接口对接或 schema 变更发布前，用简洁的字段契约校验 JSON 对象与数组，并快速对比新旧两个契约版本的新增、删除与修改字段。

## 核心工具
- `contract_validate`：按 `integer`/`number`/`string`/`boolean`、`required`、`min`/`max`、`pattern`、`enum` 校验 JSON 数据并输出 `findings` 与分类汇总。
- `contract_diff`：比较两份契约版本，返回新增、移除与变更的字段清单。

## 安全与边界
纯 Host-only 无状态只读，不写入状态文件，不访问网络，仅声明 `tools:register`。仅支持顶层字段校验，不替代完整 JSON Schema 或跨字段约束引擎。

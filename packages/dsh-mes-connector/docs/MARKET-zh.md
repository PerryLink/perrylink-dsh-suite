# dsh-mes-connector 市场介绍（中文）

## 一句话定位

面向扁平 JSON 生产/工单数据的离线 MES/ERP 声明式字段映射与规则校验插件，无需联网即可完成转换并输出行级错误。

## 核心场景

- **映射配置预检**：`mes_validate` 在不触碰业务数据的前提下校验 `sourceFields`、`targetFields` 与 `rules` 的完整性与目标重复冲突。
- **批量离线转换**：`mes_map` 支持 `direct`、`number`、`date`（UTC ISO 8601）、`uppercase` 四种转换，返回映射结果、行级 `errors`、`mappingErrors` 与 `warnings`。

## 明确边界

- 纯离线 JSON 映射辅助，不连接实时 MES/ERP/SCADA/OPC，不认证也不外发数据。
- 仅支持顶层字段，不支持嵌套对象/数组路径、厂商 schema 自动发现、单位换算或货币符号解析。

# dsh-permit-to-work 市场介绍（中文）

## 一句话定位

离线高风险作业许可（Permit-to-Work）JSON 核查与审批记录插件：一键校验必填项、六类高风险控制措施、双角色审批与有效期窗口。

## 核心场景

- **作业前离线核查**：`permit_check` 检查必填字段、`hot-work`/`confined-space`/`working-at-height`/`electrical`/`excavation`/`lifting` 内置示例控制项（中英文别名）、`area-authority`/`safety` 审批及有效期窗口。
- **审批留痕与防呆**：`permit_approve` 记录审批并写回 `outPath` 或原地更新，拦截重复角色、未来时间、过期/终态及缺失控制项阻塞的许可。

## 明确边界

- 仅作清单核查与台账记录辅助，不构成作业许可签发系统或法律/安全批准。
- 基于子串匹配且不验证签名、培训记录、气体读数或用户身份，不对接实时 EHS/MES/门禁系统。

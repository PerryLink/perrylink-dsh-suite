# dsh-permit-to-work

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向高风险作业许可（Permit-to-Work）JSON 台账的离线控制项核查、审批记录与有效期判定 DSH 插件（版本 `0.1.2`）。

> 独立第三方插件（由 `perrylink` 维护），与 DSH 核心项目或任何 EHS/MES/门禁系统无隶属或背书关系。

## 功能概览

`dsh-permit-to-work` 注册两个工具：

- `permit_check`（只读）：接收 `permit`/`permitPath` 与可选 `now`，校验必填字段（`id`、`type`、`applicant`、`area`、`start`、`end`、`status` 及 `hazards`/`controls`/`approvals` 数组）、六类高风险作业内置示例控制项（`hot-work`/`confined-space`/`working-at-height`/`electrical`/`excavation`/`lifting`，支持中英文别名匹配）、必备审批角色（`area-authority` 与 `safety` 及别名）与有效期窗口（`pending`/`expired`/`blocked` 等），返回 `ok`、`decision`、`phase`、`findings`、`missingControls`、`missingApprovals` 与 `summary`。
- `permit_approve`：接收 `permitPath`、`approval` 与可选 `outPath`（省略时原地更新 `permitPath`），记录单次审批并返回更新后的判定；拒绝重复角色、未来时间审批、已过期/终态许可、非法日期与缺失控制项阻塞的许可；当必备审批齐全且无 high/critical 项时自动将 `draft`/`pending` 转为 `approved`。

## 安装与环境要求

```bash
dsh plugin --profile <name> add dsh-permit-to-work
```

或在 monorepo 中通过本地路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-permit-to-work
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 声明能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 用 `permit_check` 核查作业许可 JSON 中的高风险控制项、审批角色与有效期窗口。
2. 补齐控制措施后，用 `permit_approve` 逐级记录区域负责人与安全员审批。

## 边界与免责声明

- 仅作本地清单核查与台账记录辅助，不构成作业许可签发系统，也不构成法律、合规或安全批准。
- 内置控制项与审批角色仅为示例且基于子串匹配；不验证签名、培训记录、气体检测读数、隔离证书或审批人身份；不连接实时 EHS/MES/门禁系统，请以现场正式作业许可流程与胜任人员判断为准。

## 文档与许可证

- [详细说明](docs/DETAIL.md) · [市场介绍（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截图分镜](docs/SCREENSHOT-STORYBOARD.md)
- 许可证：Apache-2.0（[LICENSE](LICENSE)）

# @perrylink/dsh-pia-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向个人信息处理方案的 PIPL/GDPR 隐私影响初筛与八项控制清单 DSH 插件（包名 `@perrylink/dsh-pia-review`，版本 `0.1.1`）。

> 独立第三方插件（由 `perrylink` 维护），与 DSH 核心项目或任何监管机构、律所无隶属或背书关系。

## 功能概览

`@perrylink/dsh-pia-review` 不写入状态文件、不发起网络请求（仅读取可选 `inputPath`），注册两个工具：

- `privacy_assess`：接收 `input` 或 `inputPath`（含可选 `dataTypes`、`purpose`、`retentionDays`、`crossBorder`、`consent`、`thirdParties`，未知值自动规范化），返回 `risk`、`score`、`findings`（high/medium/low）、`missingControls`、`recommendations` 与 `summary`。核查项涵盖：数据清单/目的/同意基础/留存期缺失、敏感个人信息（生物识别/健康/金融账户/特定身份/行踪轨迹/宗教/未满 14 岁未成年人）缺少单独同意、跨境传输缺少目的地或合规路径（安全评估/标准合同/认证/充分性认定）、第三方缺少 DPA 及 DPIA 触发条件。
- `privacy_checklist`：返回八项控制清单，并附每项需索取的佐证材料与法规锚点。

## 安装与环境要求

```bash
dsh plugin --profile <name> add @perrylink/dsh-pia-review
```

或在 monorepo 中通过本地路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-pia-review
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 声明能力：`tools:register`

## 快速上手

1. 用 `privacy_assess` 输入个人信息处理方案 JSON，获取风险项、缺失控制与整改建议。
2. 用 `privacy_checklist` 获取八项标准核查清单，供法务或 DPO 评审前准备证据。

## 边界与免责声明

- 仅作隐私评审前置初筛辅助，不构成法律意见，评分亦不构成 PIPL/GDPR 合规认证。
- 仅依据传入字段与关键词做启发式识别，无法核验真实同意记录、合同文本、安全措施或留存清理任务；实际业务请咨询具备资质的隐私律师或 DPO 并完成法域特定 DPIA。

## 文档与许可证

- [详细说明](docs/DETAIL.md) · [市场介绍（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截图分镜](docs/SCREENSHOT-STORYBOARD.md)
- 许可证：Apache-2.0（[LICENSE](LICENSE)）

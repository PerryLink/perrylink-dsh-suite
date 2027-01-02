# dsh-workflow-pack

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH（DeepSeek Shell）的只读工作流模板规划与校验插件，支持列举内置或自定义 JSON 工作流模板、按依赖拓扑生成分层执行计划并检测循环依赖与无效步骤。

> **独立性声明**：本插件为 PerryLink 维护的独立社区项目，与 DeepSeek 及 DSH 官方团队无隶属关系。

## 核心能力

- **列举工作流模板（`workflow_pack_list`）**：扫描内置只读 `templates/` 目录或自定义 `templatesDir`，输出各模板的步骤数与合法性状态。
- **生成分层执行计划（`workflow_plan`）**：通过 `templateId`、`templatePath` 或内联 `template` 加载 `{ id, name, steps: [{ id, title, dependsOn, inputs }] }`，将相互独立的步骤归入同一并行层，输出有序分层、总顺序、环列表与被阻塞步骤。
- **静态结构校验（`workflow_validate`）**：检测重复步骤 ID、未知前置依赖与依赖环；对非法模板仅报告错误，绝不执行。

## 安装与配置

```bash
dsh plugin --profile <name> add dsh-workflow-pack
# 或从本地 monorepo 克隆路径安装
dsh plugin --profile <name> add ./packages/dsh-workflow-pack
```

权限声明：`tools:register`。兼容性：DSH `>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。

## 使用示例

```json
{
  "tool": "workflow_plan",
  "arguments": {
    "templateId": "release-check"
  }
}
```

可先调用 `workflow_pack_list` 查看内置 `templates/` 中的可用模板，再用 `workflow_validate` 校验自定义模板结构，最后用 `workflow_plan` 生成拓扑分层计划。

## 模板资产与边界

- **只读资产**：内置模板以只读 JSON 保存在包内 `templates/` 目录，插件运行期间不写入任何文件。
- **使用边界**：定位为静态规划与校验辅助工具，而非工作流执行引擎；不会运行任何步骤、调度任务、重试失败、强制合规审批、自动修复循环依赖，也不估算耗时、成本或资源争用。

## 文档与许可

- 详细技术说明：`docs/DETAIL.md`
- 市场与展示素材：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- 开源协议：Apache-2.0

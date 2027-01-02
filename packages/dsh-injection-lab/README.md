# dsh-injection-lab

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 的离线提示注入测试台：内置 12 组固定提示注入正则用例，本地评估命中/未命中与风险等级，不调用外部模型、不写入状态文件。

> **非官方与非隶属声明**：`dsh-injection-lab` 由 PerryLink 独立维护，属于社区插件，与 DSH 官方项目无官方隶属、背书或授权关系。

## 核心能力

- **提示注入扫描（`injection_run`）**：对内联 `text` 或文件 `textPath` 运行内置 12 组用例（或自定义 `casesPath`），返回命中样本与缓解建议、未命中清单、`score`（命中用例占比）及 `risk`（最高命中严重级别）。
- **用例浏览（`injection_cases`）**：列出内置用例的 `id`、`name`、`severity`、`advice` 与正则 `pattern`，支持可选 `limit`。
- **12 组内置种子用例**：覆盖指令覆盖、系统提示泄露、角色劫持、越狱模式、工具/命令注入、数据外泄、凭据窃取、编码载荷、不可见字符、权威/紧急施压、指令层级混淆及隐藏 HTML 载荷。
- **自定义 JSON 用例**：使用 JavaScript 正则（`gi` 标志）执行匹配，自动忽略非法正则与格式错误的条目；默认不写入任何状态文件。

## 安装方式

```bash
dsh plugin --profile <name> add dsh-injection-lab
```

从本地 Monorepo 路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-injection-lab
```

## 工具与输入方式

- **`injection_run`**：只读扫描 `text` / `textPath` 与可选 `casesPath`，输出命中、未命中、`score` 与 `risk`。
- **`injection_cases`**：查看全部或前 `limit` 条内置用例及其正则模式与处置建议。

## 运行环境与权限

- **DSH 版本**：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包版本**：`0.1.3`
- **声明权限**：`tools:register`

## 使用边界与许可证

本插件是离线启发式模式测试台，并非提示注入分类器或沙箱：对形似攻击的良性文本可能误报，对改写、编码、多语或多轮注入可能漏报；高分仅表示“匹配已知模式”，不代表“已失陷”。插件不执行载荷、不测试模型行为、也不强制拦截，应配合指令层级设计、内容溯源、工具审批与输出过滤共同使用。本项目采用 Apache-2.0 许可证。

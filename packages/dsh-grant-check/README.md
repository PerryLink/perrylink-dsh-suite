# dsh-grant-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 的本地科研基金申报书形式预检插件：基于可配置规则清单对纯文本与预算数据进行章节、正则与求和核对，不写入状态文件。

> **非官方与非隶属声明**：`dsh-grant-check` 由 PerryLink 独立维护，属于社区插件，与 DSH 官方项目及国家自然科学基金委员会（NSFC）等任何资助机构无官方隶属、背书或授权关系。

## 核心能力

- **申报书形式核查（`grant_check`）**：接收纯文本 `text`/`textPath`、可选预算数据 `data`/`dataPath` 与自定义规则 `checklistPath`，输出逐条 `findings` 与包含通过/失败/跳过计数及总分的 `summary`。
- **内置示例规则集（`checklists/nsfc.json`）**：随包附带 8 条非官方 NSFC 风格示例规则：`NSFC-01` 立项依据（≥80 字）、`NSFC-02` 研究内容（≥60 字）、`NSFC-03` 研究基础（≥40 字）、`NSFC-04` 预算求和、`NSFC-05` 伦理正则、`NSFC-06` 时间线正则、`NSFC-07` 参考文献章节、`NSFC-08` 签字盖章正则。
- **三类通用校验规则**：支持 `section`（含 `aliases`、`minChars`）、`regex`（`required` / `forbidden`）与 `sum`（`itemsField`、`totalField`、`amountKeys`、`tolerance`；缺少预算数据时记为 `no-data` 跳过）。
- **零写入无状态**：全程仅读取输入与规则文件，不向工作空间写入任何状态。

## 安装方式

```bash
dsh plugin --profile <name> add dsh-grant-check
```

从本地 Monorepo 路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-grant-check
```

## 工具与规则清单

- **`grant_check`**：对申报书纯文本及可选结构化预算数据执行规则预检并返回分项结论与总分。
- **`checklists/nsfc.json`**：内置非官方示例清单，可通过 `checklistPath` 替换为自定义资助项目清单。

## 运行环境与权限

- **DSH 版本**：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包版本**：`0.1.2`
- **声明权限**：`tools:register`

## 使用边界与许可证

本插件仅做提交前词法与结构自查：不解析 PDF/DOCX，不核验内容真实性、公章或扫描件，不构成法律、财务或资助机构官方意见，得分 `100/100` 亦不保证通过受理。本项目采用 Apache-2.0 许可证。

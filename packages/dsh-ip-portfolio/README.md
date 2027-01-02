# dsh-ip-portfolio

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 的本地知识产权组合台账插件：管理专利、商标与著作权资产，核查字段完整度与续费窗口，并导出 Markdown 或 CSV 报告。

> **非官方与非隶属声明**：`dsh-ip-portfolio` 由 PerryLink 独立维护，属于社区插件，与 DSH 官方项目无官方隶属、背书或授权关系。

## 核心能力

- **资产登记（`ip_add`）**：向本地组合追加专利（`patent`）、商标（`trademark`）或著作权（`copyright`）条目；省略 `id` 自动生成，重复 `id` 自动追加后缀；状态支持 `draft`/`pending`/`active`（默认）/`expired`/`abandoned`/`renewed`。
- **完整度与续费核查（`ip_check`）**：自动检出缺失字段、非法日期、日期先后倒置、已过期资产、进入可配置续费窗口的资产及缺失续费日期的条目。
- **报告导出（`ip_report`）**：将知识产权组合渲染为 Markdown 或 CSV，仅在传入 `outPath` 时落盘。
- **纯 JSON 本地台账**：默认保存在 `.dsh-ip/portfolio.json`（可通过 `portfolioPath` 覆盖）。

## 安装方式

```bash
dsh plugin --profile <name> add dsh-ip-portfolio
```

从本地 Monorepo 路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-ip-portfolio
```

## 工具与状态文件

- **`ip_add` / `ip_check` / `ip_report`**：读写 `.dsh-ip/portfolio.json`（`{ "assets": [...] }`），并可按需经 `outPath` 导出 Markdown 或 CSV。

## 运行环境与权限

- **DSH 版本**：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包版本**：`0.1.2`
- **声明权限**：`tools:register`、`fs:read`、`fs:write`

## 使用边界与许可证

本插件仅为本地台账与续费提醒辅助工具，不构成法律意见；不查询官方专利/商标/版权登记簿，不核验权属，也不代办续费，所有期限均须以主管机关官方记录为准。本项目采用 Apache-2.0 许可证。

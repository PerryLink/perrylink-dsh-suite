# dsh-lab-notebook

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向实验记录的本地 JSONL 日志、检索与 Markdown 导出 DSH 插件（版本 `0.1.3`）。

> 独立第三方插件（由 `perrylink` 维护），与 DSH 核心项目或任何官方实验管理平台无隶属或背书关系。

## 功能概览

`dsh-lab-notebook` 将实验条目追加写入本地 `.dsh-lab/notebook.jsonl`，并提供三个工具：

- `lab_add`：追加一条包含 `{ id, ts, title, body, tags, attachments }` 的实验记录；自动规范化标签与附件列表，遇到重复 `id` 时追加后缀，省略 `ts` 时默认使用当前时间。
- `lab_query`：按精确标签、全文关键词与起止 ISO 日期区间（闭区间）筛选记录，返回最新匹配结果并按时间顺序排列。
- `lab_export`：将整本日志按时间顺序导出为 Markdown（默认写入 `.dsh-lab/notebook.md`）并返回正文。

## 安装与环境要求

```bash
dsh plugin --profile <name> add dsh-lab-notebook
```

或在 monorepo 中通过本地路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-lab-notebook
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 声明能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 调用 `lab_add` 写入实验标题、正文、标签与附件路径引用。
2. 调用 `lab_query` 按标签、关键词或日期范围检索历史实验记录。
3. 调用 `lab_export` 生成按时间排序的 Markdown 汇总文档。

## 边界与限制

- 底层为纯本地 JSONL 文件（`.dsh-lab/notebook.jsonl`），无文件锁机制，多宿主并发写入可能产生交错。
- 不提供电子签名、加密、访问控制或审计防篡改；附件字段仅保存路径引用，不复制文件内容。
- 查询采用全文件扫描方式，适合轻量本地实验日志场景。

## 文档与许可证

- [详细说明](docs/DETAIL.md) · [市场介绍（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截图分镜](docs/SCREENSHOT-STORYBOARD.md)
- 许可证：Apache-2.0（[LICENSE](LICENSE)）

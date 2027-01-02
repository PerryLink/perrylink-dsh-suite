# dsh-hybrid-retrieval

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 的本地词法索引与检索插件：采用类 BM25 评分、CJK 单字+相邻二元组索引与标题加权，支持持久化 JSON 索引与标签过滤。

> **非官方与非隶属声明**：`dsh-hybrid-retrieval` 由 PerryLink 独立维护，属于社区插件，与 DSH 官方项目无官方隶属、背书或授权关系。

## 核心能力

- **全量索引构建（`retrieval_index`）**：从 `docsPath` 或内联 `docs` 构建并持久化本地 JSON 索引（接受 JSON 数组、`{ "docs": [...] }`、单对象或 JSONL），返回索引路径、文档数、词项数、平均长度及跳过/重复统计。
- **词法检索与解释（`retrieval_query`）**：查询已持久化的 `indexPath` 或对 `docsPath` 即时内存建索引，返回 `total`、`limit` 及按得分排序的结果（含 `id`、`title`、`tags`、`score`、`snippet`、`matchedTerms`，可选 `explain: true`）。
- **类 BM25 评分与 CJK 支持**：拉丁词项常规切分，CJK 连续串索引为单字与相邻二元组（无需外部分词器）；标题词频按 `2×` 加权；支持忽略大小写的标签过滤（`tagMode`: 默认 `any` 或 `all`）。
- **明文状态存储**：默认使用 `.dsh-hybrid-retrieval/index.json`（明文未加密 JSON，保存规范化文档与词频）与 `.dsh-hybrid-retrieval/docs.json`。

## 安装方式

```bash
dsh plugin --profile <name> add dsh-hybrid-retrieval
```

从本地 Monorepo 路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-hybrid-retrieval
```

## 工具与状态文件

- **`retrieval_index`**：每次调用执行全量重建并写入 `.dsh-hybrid-retrieval/index.json`（或指定路径）。
- **`retrieval_query`**：执行词法查询与标签过滤；空查询返回空结果，分数仅在单次查询内具有相对可比性。

## 运行环境与权限

- **DSH 版本**：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包版本**：`0.1.2`
- **声明权限**：`tools:register`、`fs:read`、`fs:write`

## 使用边界与许可证

本插件仅做纯词法检索，不包含向量/嵌入、词干提取、同义词扩展或重排器；持久化索引为明文未加密 JSON，请勿存放未脱敏机密数据。本项目采用 Apache-2.0 许可证。

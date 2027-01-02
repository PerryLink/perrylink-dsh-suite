# dsh-citation-graph

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 本地引用图谱与文献缺口分析插件。** 基于本地文献集构建引用网络，计算入度/出度与无向连通分量，并检测必引缺失、悬空引用、孤立文献、缺年份与年份断层。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-citation-graph
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-citation-graph
```

在对话中分析文献引用网络，例如：

> 使用 `citation_graph` 构建 `.dsh-citation-graph/refs.json` 的引用图，再调用 `citation_gaps` 列出悬空引用、孤立文献和年份断层。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-citation-graph
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `citation_graph` | 构建本地引用网络并统计拓扑 | 输出节点、边、入度/出度、无向连通分量与缺失 ID |
| `citation_gaps` | 发现相关工作与引用缺口 | 检测缺失 `required` 文献、悬空引用、孤立节点、未标注年份及年份断层 |

## 数据文件与边界

- **本地数据文件**：默认读取 `.dsh-citation-graph/refs.json`。
- **离线确定性分析**：纯本地图遍历与集合比对，可稳定复现。
- **范围声明**：不联网抓取 DOI / arXiv / Crossref / OpenAlex 元数据，不提供文献去重或 PageRank 排序。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无外部网络请求，仅声明 `tools:register` 能力。
- **详细文档**：更多字段与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

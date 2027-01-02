# dsh-citation-graph 市场详情页（中文）

## 解决什么问题
在撰写论文或综述的 Related Work 时，离线构建本地文献引用图谱，快速定位必引缺失、悬空引用、孤立节点与年份断层。

## 核心工具
- `citation_graph`：输出节点、边、入度/出度、无向连通分量与缺失 ID。
- `citation_gaps`：检查缺失 `required` 文献、悬空引用、孤立文献、未标年份及年份断层。

## 安全与边界
纯 Host-only 离线运行，默认读取 `.dsh-citation-graph/refs.json`，仅声明 `tools:register`。不访问 DOI / arXiv / Crossref / OpenAlex，不做去重或 PageRank。

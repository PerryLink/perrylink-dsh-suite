# dsh-hybrid-retrieval 市场介绍（中文）

## 一句话定位

面向 DSH 工作空间的零外部依赖本地词法索引与检索插件：用类 BM25 评分、CJK 单字+相邻二元组索引与标题 `2×` 加权快速定位本地知识文档。

## 核心亮点

- **开箱即用 CJK 检索**：无需外部分词器即可对中文/日文/韩文连续串建立单字+相邻二元组索引，同时支持拉丁词项检索。
- **双模式灵活查询**：`retrieval_index` 全量构建持久化 JSON 索引（`.dsh-hybrid-retrieval/index.json`）；`retrieval_query` 既可查已持久化索引，也可对 `docsPath` 即时内存建索引，并支持 `tagMode`（`any`/`all`）与 `explain: true`。
- **透明结构化输出**：返回 `total`、`limit` 及每条命中的 `id`、`title`、`tags`、`score`、`snippet`、`matchedTerms`。

## 适用场景与边界

- 适用于本地 FAQ、手册、日志摘录、结构化文档集的离线快速关键词检索。
- 仅做纯词法检索，不包含向量/嵌入、词干提取、同义词或重排器；持久化索引为明文 JSON，请勿直接索引敏感机密。

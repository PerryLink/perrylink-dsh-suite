# dsh-context-atlas 市场详情页（中文）

## 解决什么问题
在长对话上下文膨胀或压缩复盘时，快速摸清一份会话记录的 token 分布、哪些角色与 Markdown 章节消耗最多、存在哪些重复段落以及历史压缩发生点，并获得可执行的裁剪建议。

## 核心工具
- `context_atlas`：读取内联 `transcript` 或 `transcriptPath`，输出 `totalChars`、`totalTokens`（`chars / 4` 向上取整）、`byRole`、`bySection`、前 5 条 `duplicates`、`compactionEvents` 与至少 3 条 `recommendations`。

## 安全与边界
纯 Host-only 无状态只读，不改写原始会话，不访问网络，仅声明 `tools:register`。token 数为 `chars / 4` 启发式估算，不等同于模型分词器。

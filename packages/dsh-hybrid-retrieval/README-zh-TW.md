# dsh-hybrid-retrieval

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 的本地詞法索引與檢索外掛：採用類 BM25 評分、CJK 單字＋相鄰二元組索引與標題加權，支援持久化 JSON 索引與標籤篩選。

> **非官方與非隸屬聲明**：`dsh-hybrid-retrieval` 由 PerryLink 獨立維護，屬於社群外掛，與 DSH 官方專案無官方隸屬、背書或授權關係。

## 核心能力

- **全量索引建構（`retrieval_index`）**：從 `docsPath` 或內聯 `docs` 建立並持久化本地 JSON 索引（接受 JSON 陣列、`{ "docs": [...] }`、單一物件或 JSONL），回傳索引路徑、文件數、詞項數、平均長度與略過／重複統計。
- **詞法檢索與解釋（`retrieval_query`）**：查詢已持久化的 `indexPath` 或對 `docsPath` 即時記憶體建索引，回傳 `total`、`limit` 與依分數排序的結果（含 `id`、`title`、`tags`、`score`、`snippet`、`matchedTerms`，選填 `explain: true`）。
- **類 BM25 評分與 CJK 支援**：CJK 連續字串索引為單字與相鄰二元組（無需外部分詞器）；標題詞頻以 `2×` 加權；支援不分大小寫的標籤篩選（`tagMode`: 預設 `any` 或 `all`）。
- **明文狀態儲存**：預設使用 `.dsh-hybrid-retrieval/index.json`（明文未加密 JSON，保存規範化文件與詞頻）與 `.dsh-hybrid-retrieval/docs.json`。

## 安裝方式

```bash
dsh plugin --profile <name> add dsh-hybrid-retrieval
```

從本地 Monorepo 路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-hybrid-retrieval
```

## 工具與狀態檔案

- **`retrieval_index`**：每次呼叫均全量重建並寫入 `.dsh-hybrid-retrieval/index.json`（或指定路徑）。
- **`retrieval_query`**：執行詞法查詢與標籤篩選；空查詢回傳空結果，分數僅在單次查詢內具相對可比性。

## 執行環境與權限

- **DSH 版本**：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件版本**：`0.1.3`
- **聲明權限**：`tools:register`、`fs:read`、`fs:write`

## 使用邊界與授權條款

本外掛僅提供純詞法檢索，不包含向量／嵌入、詞幹提取、同義詞擴充或重排器；持久化索引為明文未加密 JSON，請勿存放未脫敏機密資料。本專案採用 Apache-2.0 授權條款。

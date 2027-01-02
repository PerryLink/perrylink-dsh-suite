# dsh-citation-graph

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 本機引用圖譜與文獻缺口分析外掛。** 基於本機文獻集建構引用網路，計算入度/出度與無向連通分量，並偵測必引缺失、懸空引用、孤立文獻、缺年份與年份斷層。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-citation-graph
# 或從本機目錄安裝
dsh plugin --profile <name> add ./packages/dsh-citation-graph
```

在對話中分析文獻引用網路，例如：

> 使用 `citation_graph` 建構 `.dsh-citation-graph/refs.json` 的引用圖，再呼叫 `citation_gaps` 列出懸空引用、孤立文獻與年份斷層。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-citation-graph
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `citation_graph` | 建構本機引用網路並統計拓撲 | 輸出節點、邊、入度/出度、無向連通分量與缺失 ID |
| `citation_gaps` | 找出相關工作與引用缺口 | 偵測缺失 `required` 文獻、懸空引用、孤立節點、未標註年份及年份斷層 |

## 資料檔案與邊界

- **本機資料檔案**：預設讀取 `.dsh-citation-graph/refs.json`。
- **離線確定性分析**：純本機圖走訪與集合比對，可穩定重現。
- **範圍聲明**：不連網抓取 DOI / arXiv / Crossref / OpenAlex 中繼資料，不提供文獻去重或 PageRank 排序。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無外部網路請求，僅宣告 `tools:register` 能力。
- **詳細文件**：更多欄位與範例詳見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

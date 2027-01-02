# dsh-etl

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 宣告式 ETL 流水線規劃、執行台帳與血緣追蹤外掛。** 對抽取-轉換-載入步驟的相依圖執行拓撲排序與環偵測，記錄執行台帳並輸出節點與輸出-輸入血緣邊，不在外掛行程內搬運真實資料。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-etl
# 或從本地目錄安裝
dsh plugin --profile <name> add ./packages/dsh-etl
```

在對話中觸發規劃與血緣檢視，例如：

> 使用 `etl_plan` 校驗 `.dsh-etl/pipelines.json` 的步驟相依並拓撲排序，再呼叫 `etl_lineage` 檢視上下游血緣邊，或用 `etl_run` 記錄一次執行台帳。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-etl
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `etl_plan` | 正規化流水線、拓撲排序並偵測環或無效相依 | 輸入流水線或 `.dsh-etl/pipelines.json`（支援 `pipelineId`）；回傳執行順序與相依錯誤 |
| `etl_run` | 以內建空操作處理器執行計畫並寫入台帳 | 輸入流水線與選填 `dryRun`；記錄各步驟狀態並附加寫入 `.dsh-etl/runs.jsonl`（`dryRun: true` 除外） |
| `etl_lineage` | 輸出流水線節點與血緣關係 | 回傳步驟節點、顯式相依邊與輸出-輸入資料血緣邊 |

## 狀態檔案與邊界

- **預設狀態檔案**：`.dsh-etl/pipelines.json`（單條 `steps` 或依 `pipelineId` 索引的多條流水線）與 `.dsh-etl/runs.jsonl`（`etl_run` 附加寫入的執行台帳）。
- **規劃與記帳定位**：本版本為規劃器與台帳工具，**不是**真實資料執行引擎；不讀取/轉換/寫入資料集，不連線資料倉儲，不排程任務，亦不支援重試或並行。
- **範圍聲明**：`etl_run` 使用內建 no-op 處理器並將計畫步驟記為成功，暫不支援注入自訂處理器；輸入/輸出路徑皆視為不透明字串。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無外部網路請求，宣告 `tools:register`、`fs:read` 與 `fs:write` 能力。
- **詳細文件**：更多參數與範例見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

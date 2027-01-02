# dsh-workspace-index

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH（DeepSeek Shell）的輕量本地工作區子字串索引外掛，依據呼叫端顯式提供的檔案清單建立可查詢 JSON 索引，並支援依文字、標籤與副檔名快速篩選。

> **獨立性聲明**：本外掛為 PerryLink 維護的獨立社群專案，與 DeepSeek 及 DSH 官方團隊無隸屬關係。

## 核心能力

- **建立本地索引（`index_build`）**：接受內聯 `files` 或 `filesPath`（條目格式 `{ path, size?, tags?, text? }`，`size` 預設取 `text` 之 UTF-8 位元組長度，重複路徑保留最後一筆，路徑相對於 `root` 正規化），寫入預設 `.dsh-workspace-index/index.json` 或自訂 `indexPath`。
- **多條件子字串查詢（`index_query`）**：針對已儲存索引檔或內聯 `index` 物件，依 `{ text, tag, ext, limit }` 條件快速篩選符合項目。

## 安裝與設定

```bash
dsh plugin --profile <name> add dsh-workspace-index
# 或從本地 monorepo 複製路徑安裝
dsh plugin --profile <name> add ./packages/dsh-workspace-index
```

權限聲明：`tools:register`、`fs:read`、`fs:write`。相容性：DSH `>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。

## 使用範例

```json
{
  "tool": "index_build",
  "arguments": {
    "root": "/workspace/demo",
    "files": [
      { "path": "/workspace/demo/src/app.js", "tags": ["core"], "text": "export function run() {}" }
    ]
  }
}
```

建立完成後，即可呼叫 `index_query`（如 `{ "text": "export", "ext": ".js", "limit": 20 }`）檢索符合項目。

## 本地儲存與邊界

- **本地儲存**：預設保存於 `.dsh-workspace-index/index.json`，可透過 `indexPath` 參數覆寫。
- **使用邊界**：定位為子字串索引器而非全文搜尋引擎（不提供詞幹還原、斷詞、相關性排序模型或權限過濾）；僅索引呼叫端顯式傳入的文字，絕不自動走訪檔案系統、讀取磁碟檔案、跟隨符號連結、排除機密資訊或監聽檔案變更；工作區異動後須重新建立，大型工作區會產生體積較大的 JSON 檔。

## 文件與授權

- 詳細技術說明：`docs/DETAIL.md`
- 市場與展示素材：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- 開源授權：Apache-2.0

# dsh-lab-notebook

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向實驗記錄的本地 JSONL 日誌、檢索與 Markdown 匯出 DSH 外掛（版本 `0.1.3`）。

> 獨立第三方外掛（由 `perrylink` 維護），與 DSH 核心專案或任何官方實驗管理平台無隸屬或背書關係。

## 功能概覽

`dsh-lab-notebook` 將實驗條目追加寫入本地 `.dsh-lab/notebook.jsonl`，並提供三個工具：

- `lab_add`：追加一條包含 `{ id, ts, title, body, tags, attachments }` 的實驗記錄；自動規範化標籤與附件清單，遇重複 `id` 時附加後綴，省略 `ts` 時預設使用目前時間。
- `lab_query`：依精確標籤、全文關鍵字與起訖 ISO 日期區間（閉區間）篩選記錄，回傳最新匹配結果並依時間順序排列。
- `lab_export`：將整本日誌依時間順序匯出為 Markdown（預設寫入 `.dsh-lab/notebook.md`）並回傳正文。

## 安裝與環境需求

```bash
dsh plugin --profile <name> add dsh-lab-notebook
```

或在 monorepo 中透過本地路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-lab-notebook
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 宣告能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 呼叫 `lab_add` 寫入實驗標題、正文、標籤與附件路徑參照。
2. 呼叫 `lab_query` 依標籤、關鍵字或日期範圍檢索歷史實驗記錄。
3. 呼叫 `lab_export` 產生依時間排序的 Markdown 彙整文件。

## 邊界與限制

- 底層為純本地 JSONL 檔案（`.dsh-lab/notebook.jsonl`），無檔案鎖機制，多宿主併發寫入可能交錯。
- 不提供電子簽章、加密、存取控制或防竄改稽核；附件欄位僅儲存路徑參照，不複製檔案內容。
- 查詢採全檔掃描方式，適合輕量本地實驗日誌場景。

## 文件與授權條款

- [詳細說明](docs/DETAIL.md) · [市場介紹（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截圖分鏡](docs/SCREENSHOT-STORYBOARD.md)
- 授權條款：Apache-2.0（[LICENSE](LICENSE)）

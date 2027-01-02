# dsh-litigation-timeline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向訴訟案卷文本的日期事件抽取、階段缺口分析與 Markdown/CSV 匯出 DSH 外掛（版本 `0.1.2`）。

> 獨立第三方外掛（由 `perrylink` 維護），與 DSH 核心專案或任何法院／電子卷宗系統無隸屬或背書關係。

## 功能概覽

`dsh-litigation-timeline` 預設不寫入狀態檔（僅於指定 `outputPath` 時寫出），註冊三個工具：

- `timeline_extract`：掃描 `text` 或 `textPath`，依時間順序回傳 `{ date, text, raw, line, index }`；支援 `2026-01-02`、`2026年1月2日`、`Jan 2, 2026`、`2 January 2026`，略過無效日曆日期（如 `2026-02-30`），單行多日期自動拆分。
- `timeline_gaps`：依 `timeline`/`timelinePath` 與選填 `stages` 計算相鄰間隔、最大間隔、匹配／缺失階段與階段覆蓋率；預設階段為 `filing`/`service`/`answer`/`discovery`/`trial`/`judgment`（含中文別名：立案／送達／答辯／證據交換／開庭／判決）。
- `timeline_export`：匯出 `md` 或 `csv`；僅傳入 `outputPath` 時寫檔並自動建立父目錄；CSV 對公式前綴儲存格自動加 `'` 防護。

## 安裝與環境需求

```bash
dsh plugin --profile <name> add dsh-litigation-timeline
```

或在 monorepo 中透過本地路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-litigation-timeline
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 宣告能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 用 `timeline_extract` 從案情紀要或檔案抽取日期事件。
2. 用 `timeline_gaps` 檢視階段覆蓋率與最大間隔。
3. 用 `timeline_export` 匯出 Markdown 或 CSV 時間軸。

## 邊界與免責聲明

- 僅為逐行、顯式日期驅動的起草輔助工具，不構成法律意見或法院卷宗。
- 不支援相對日期、日期區間或法定期間規則；階段比對採關鍵字；間隔僅以自然日計算。

## 文件與授權條款

- [詳細說明](docs/DETAIL.md) · [市場介紹（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截圖分鏡](docs/SCREENSHOT-STORYBOARD.md)
- 授權條款：Apache-2.0（[LICENSE](LICENSE)）

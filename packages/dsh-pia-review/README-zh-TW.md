# @perrylink/dsh-pia-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向個人資訊處理方案的 PIPL/GDPR 隱私影響初篩與八項控制清單 DSH 外掛（套件名 `@perrylink/dsh-pia-review`，版本 `0.1.1`）。

> 獨立第三方外掛（由 `perrylink` 維護），與 DSH 核心專案或任何監管機構、律所無隸屬或背書關係。

## 功能概覽

`@perrylink/dsh-pia-review` 不寫入狀態檔、不發起網路請求（僅讀取選填 `inputPath`），註冊兩個工具：

- `privacy_assess`：接收 `input` 或 `inputPath`（`dataTypes`、`purpose`、`retentionDays`、`crossBorder`、`consent`、`thirdParties`），回傳 `risk`、`score`、`findings`、`missingControls`、`recommendations` 與 `summary`，篩查欄位缺失、敏感個資未取得單獨同意、跨境傳輸缺路徑、第三方缺 DPA 與 DPIA 觸發條件。
- `privacy_checklist`：回傳八項控制清單及各項應索取證據與法規錨點。

## 安裝與環境需求

```bash
dsh plugin --profile <name> add @perrylink/dsh-pia-review
```

或在 monorepo 中透過本地路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-pia-review
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 宣告能力：`tools:register`

## 快速上手

1. 用 `privacy_assess` 篩查個人資料處理方案 JSON，檢視風險發現與缺失控制。
2. 用 `privacy_checklist` 取得八項核查清單以備法務或 DPO 審閱。

## 邊界與免責聲明

- 僅為初篩輔助工具，不構成法律意見，分數亦不代表 PIPL/GDPR 合規證明。
- 基於輸入欄位與關鍵字啟發式判別，無法查核真實同意書、合約或安全措施；實際處理活動請諮詢專業隱私律師或 DPO。

## 文件與授權條款

- [詳細說明](docs/DETAIL.md) · [市場介紹（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截圖分鏡](docs/SCREENSHOT-STORYBOARD.md)
- 授權條款：Apache-2.0（[LICENSE](LICENSE)）

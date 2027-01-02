# dsh-mes-connector

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向扁平 JSON 記錄的離線 MES/ERP 宣告式欄位映射與規則檢核 DSH 外掛（版本 `0.1.3`）。

> 獨立第三方外掛（由 `perrylink` 維護），與 DSH 核心專案或任何 MES/ERP/SCADA 廠商無隸屬或背書關係。

## 功能概覽

`dsh-mes-connector` 不寫入狀態檔，僅讀取本地 JSON 輸入，註冊兩個工具：

- `mes_map`：接收 `records`/`recordsPath` 與 `mapping`/`mappingPath`，套用轉換規則並回傳 `ok`、`summary`、映射後 `records`、`errors`、`mappingErrors` 與 `warnings`。支援 `direct`、`number`（去除逗號轉 JSON 數值）、`date`（UTC ISO 8601）與 `uppercase`；欄位須於 `sourceFields`/`targetFields` 宣告，重複目標欄位會報錯（執行時首條規則生效）。
- `mes_validate`：僅驗證內聯 `mapping` 結構，回傳 `ok`、`errors`、`warnings` 與結構 `summary`，不讀取記錄。

## 安裝與環境需求

```bash
dsh plugin --profile <name> add dsh-mes-connector
```

或在 monorepo 中透過本地路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-mes-connector
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 宣告能力：`tools:register`

## 快速上手

1. 用 `mes_validate` 檢核 `sourceFields`、`targetFields` 與 `rules` 定義。
2. 用 `mes_map` 轉換本地 JSON 記錄並檢視行級錯誤與警告。

## 邊界與限制

- 僅為離線映射與檢核輔助，不建立即時 MES/ERP/SCADA/OPC 連線，不驗證身分亦不外傳資料。
- 僅支援頂層扁平鍵，不支援巢狀物件／陣列路徑、自動探索 schema 或單位換算；`number` 不處理貨幣符號。

## 文件與授權條款

- [詳細說明](docs/DETAIL.md) · [市場介紹（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截圖分鏡](docs/SCREENSHOT-STORYBOARD.md)
- 授權條款：Apache-2.0（[LICENSE](LICENSE)）

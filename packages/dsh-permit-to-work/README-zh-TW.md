# dsh-permit-to-work

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向高風險作業許可（Permit-to-Work）JSON 台帳的離線控制項檢核、審批記錄與有效期判定 DSH 外掛（版本 `0.1.3`）。

> 獨立第三方外掛（由 `perrylink` 維護），與 DSH 核心專案或任何 EHS/MES/門禁系統無隸屬或背書關係。

## 功能概覽

`dsh-permit-to-work` 註冊兩個工具：

- `permit_check`（唯讀）：接收 `permit`/`permitPath` 與選填 `now`，檢核必填欄位、六類高風險作業內建控制項（`hot-work`/`confined-space`/`working-at-height`/`electrical`/`excavation`/`lifting`，支援中英文別名）、必備審批角色（`area-authority` 與 `safety`）及有效期視窗，回傳 `ok`、`decision`、`phase`、`findings`、`missingControls`、`missingApprovals` 與 `summary`。
- `permit_approve`：接收 `permitPath`、`approval` 與選填 `outPath`（省略時原地更新），記錄審批並回傳最新判定；拒絕重複角色、未來時間審批、過期／終態許可、無效日期及缺控制項阻塞之許可。

## 安裝與環境需求

```bash
dsh plugin --profile <name> add dsh-permit-to-work
```

或在 monorepo 中透過本地路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-permit-to-work
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 宣告能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 用 `permit_check` 檢核高風險作業控制項、審批角色與有效期。
2. 補齊控制措施後，用 `permit_approve` 記錄區域負責人與安全員審批。

## 邊界與免責聲明

- 僅為清單核對與記錄輔助工具，非正式簽發系統，亦不構成法律、合規或安全核准。
- 控制項與角色採子字串比對且屬範例；不驗證簽章、訓練紀錄、氣體讀數或身分，不連線即時 EHS/MES 系統。

## 文件與授權條款

- [詳細說明](docs/DETAIL.md) · [市場介紹（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截圖分鏡](docs/SCREENSHOT-STORYBOARD.md)
- 授權條款：Apache-2.0（[LICENSE](LICENSE)）

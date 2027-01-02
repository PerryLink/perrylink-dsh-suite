# dsh-legal-hold

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向訴訟保全／法律保留台帳的本地登記、完整性核查與解除記錄 DSH 外掛（版本 `0.1.3`）。

> 獨立第三方外掛（由 `perrylink` 維護），與 DSH 核心專案或任何司法／取證平台無隸屬或背書關係。

## 功能概覽

`dsh-legal-hold` 將法律保留記錄儲存於本地 `.dsh-legal-hold/holds.json`（`{ "version": 1, "holds": [] }`，可透過 `path` 覆寫），並註冊三個工具：

- `hold_create`：建立包含 `{ id, matter, custodians, sources, startedAt, releasedAt, status, notes }` 的保留記錄並追加寫入台帳。
- `hold_check`：檢核單筆內聯記錄、指定 `id` 或全部已存記錄，回報 `missing-matter`、`missing-custodians`、`missing-sources`、`missing-startedAt` 與 `invalid-startedAt`。
- `hold_release`：依 `id` 解除指定保留記錄，寫入解除時間與選填備註（冪等操作）。

## 安裝與環境需求

```bash
dsh plugin --profile <name> add dsh-legal-hold
```

或在 monorepo 中透過本地路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-legal-hold
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 宣告能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 呼叫 `hold_create` 登記案件名稱（`matter`）、保管人（`custodians`）、資料來源（`sources`）及開始時間。
2. 呼叫 `hold_check` 批次檢核欄位完整性與時間戳有效性。
3. 結案或調整範圍後，呼叫 `hold_release` 記錄解除時間與備註。

## 邊界與免責聲明

- 僅為本地台帳記錄輔助工具，不構成法律意見，亦非電子取證或證據保全系統。
- 不會實際下發保全指令、不會通知保管人，也不會凍結任何資料系統。
- 本地 JSON 檔案不提供併發鎖或防竄改稽核鏈。

## 文件與授權條款

- [詳細說明](docs/DETAIL.md) · [市場介紹（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截圖分鏡](docs/SCREENSHOT-STORYBOARD.md)
- 授權條款：Apache-2.0（[LICENSE](LICENSE)）

# dsh-audit-workpaper

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 稽核工作底稿外掛。** 本機紀錄稽核科目、樣本、證據與結論，執行完整性、交叉索引與重大性（`material` / `materiality`）覆蓋率核查，並匯出 Markdown / CSV 底稿。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-audit-workpaper
# 或從本機目錄安裝
dsh plugin --profile <name> add ./packages/dsh-audit-workpaper
```

在對話中建立並核查底稿，例如：

> 使用 `workpaper_create` 建立應收帳款底稿並關聯樣本與證據，再執行 `workpaper_check` 檢查交叉索引與重大性覆蓋率。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-audit-workpaper
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `workpaper_create` | 建立或儲存稽核工作底稿 | 紀錄科目、樣本、證據與結論並寫入本機儲存 |
| `workpaper_check` | 核查底稿完整性與覆蓋率 | 檢查必填項、交叉索引一致性與 `material` / `materiality` 覆蓋率 |
| `workpaper_export` | 匯出底稿檔案 | 匯出 Markdown 或 CSV 格式至 `.dsh-audit-wp/exports/` |

## 儲存與邊界

- **本機狀態**：底稿儲存在 `.dsh-audit-wp/workpapers.json`，匯出檔案寫入 `.dsh-audit-wp/exports/`。
- **結構化核查**：自動檢查樣本與證據索引是否閉環，以及重大項目的抽樣覆蓋比例。
- **範圍聲明**：僅提供結構化底稿清單與核查輔助，**不構成**法定稽核意見；本機 JSON 儲存未加並行檔案鎖。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無外部網路請求；明確宣告 `tools:register`、`fs:read` 與 `fs:write` 用於讀寫 `.dsh-audit-wp/`。
- **詳細文件**：更多欄位與範例詳見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

# dsh-data-guard

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 本地敏感資料偵測與去識別化外掛。** 在文本儲存、分享或送往其他工具前，本地正規掃描手機號、信箱、身分證號、銀行卡號與 API key，並依類型替換為 `[REDACTED:TYPE]`；全程離線執行，資料不離開本機。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-data-guard
# 或從本地目錄安裝
dsh plugin --profile <name> add ./packages/dsh-data-guard
```

在對話中觸發掃描與去識別化，例如：

> 使用 `data_scan` 檢查 `./notes/export.txt` 中的敏感資訊，再用 `data_redact` 輸出遮蔽後的文本與替換次數。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-data-guard
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `data_scan` | 偵測文本中的敏感識別資訊 | 輸入內聯 `text` 或 `textPath`；回傳 `{ type, severity, start, end, match }` 清單、依類型/嚴重級別計數及最高嚴重級別 |
| `data_redact` | 將命中的敏感內容替換為 `[REDACTED:TYPE]` | 輸入內聯 `text` 或 `textPath`；回傳遮蔽後文本與替換次數 |

## 規則、設定與邊界

- **內建規則與優先順序**：內建 `phone`、`email`、`id_card`、`api_key`、`bank_card`（預設等級：`id_card`/`api_key` critical，`phone`/`bank_card` high，`email` medium）；重疊命中依規則順序裁決（`id_card` 優先於 `bank_card`）。
- **自訂規則包**：選填唯讀檔案 `.dsh-dataguard/rules.json`；存在時整體替換內建規則，自動補上 `g` 旗標並保留 `i`/`m`/`s`/`u`，無效規則自動略過；外掛不寫入任何檔案。
- **範圍聲明**：屬啟發式正規防護，可能漏檢加空白/連字號/國際格式或誤報相似數字；不做證件校驗碼或 Luhn 校驗，不掃描圖片/PDF/試算表，也不自動攔截文本；請人工複核後再視為合規。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無狀態唯讀、無外部網路請求，僅宣告 `tools:register` 能力。
- **詳細文件**：更多參數與範例見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

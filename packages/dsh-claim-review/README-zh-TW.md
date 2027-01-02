# dsh-claim-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 醫療與保險理賠預審外掛。** 依確定性規則核查理賠單的必備材料、理賠類型、金額邊界、日期邏輯與診斷比對，並支援批次彙總統計。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-claim-review
# 或從本機目錄安裝
dsh plugin --profile <name> add ./packages/dsh-claim-review
```

在對話中預審理賠單，例如：

> 使用 `claim_check` 核查 `./claims/claim-001.json` 的必備材料、金額區間與診斷編碼，再用 `claim_summary` 彙總整批理賠通過率。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-claim-review
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `claim_check` | 單筆理賠預審檢查 | 輸入 `claim` / `claimPath` 與可選 `rules` / `rulesPath`；存在 `critical` / `high` / `medium` 項時回傳 `ok: false` |
| `claim_summary` | 批次理賠彙總統計 | 輸入 `claims` / `claimsPath`；輸出批次通過率、嚴重層級分布與異常彙總 |

## 核查規則與邊界

- **可設定規則欄位**：支援 `requiredDocuments`、`allowedTypes`、`requireDiagnosis`、`diagnosisPatterns`、`diagnosisWhitelist`、`minAmount`、`maxAmount` 與 `maxSubmissionLagDays`。
- **分級判定**：發現 `critical`、`high` 或 `medium` 層級差異時自動標記 `ok: false`。
- **範圍聲明**：僅供確定性**預審清單**，**不構成**保險理賠裁決或醫療審核結論；若需偵測重複理賠或疑似竄改，請搭配 `dsh-fraud` 使用。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無狀態唯讀、無外部網路請求，僅宣告 `tools:register` 能力。
- **詳細文件**：更多規則設定與範例詳見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

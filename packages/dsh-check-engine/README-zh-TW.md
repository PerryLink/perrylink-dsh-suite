# dsh-check-engine

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 宣告式規則包核查引擎。** 使用內建（`tender`、`ehs`）或自訂 `*.json` 規則包核查文字文件與 JSON 物件，輸出結構化差異清單及可選 SARIF 2.1.0 報告。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-check-engine
# 或從本機目錄安裝
dsh plugin --profile <name> add ./packages/dsh-check-engine
```

在對話中呼叫規則包核查，例如：

> 先用 `check_packs` 檢視可用規則包，再用 `check_run` 使用 `tender` 規則包核查標書文字並輸出 SARIF 2.1.0 結果。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-check-engine
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `check_run` | 依規則包核查文字或 JSON | 輸入 `packId` / `packPath`、`text` / `data`、可選 `format: "sarif"`；輸出命中差異與 SARIF 2.1.0 |
| `check_packs` | 列出內建與本機規則包 | 回傳內建 `tender`、`ehs` 及目錄中自訂 `*.json` 規則包清單 |

## 規則模式與邊界

- **文字規則模式**：支援 `required`（必含）、`forbidden`（禁含）與 `extract`（欄位擷取）。
- **JSON 欄位規則**：支援 `required`、`min`、`max`、`equals` 與 `pattern` 校驗。
- **範圍聲明**：輸出僅供**提示人工複核**，不取代招投標法務、EHS 合規審核或權威認證結論。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無狀態唯讀、無外部網路請求，僅宣告 `tools:register` 能力。
- **詳細文件**：更多規則包格式詳見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

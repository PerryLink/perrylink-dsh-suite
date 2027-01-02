# dsh-clinical-trial

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 臨床試驗文件預檢外掛。** 在人工複核前檢查 GCP / CTMS 試驗文件清單齊備性、知情同意簽署、日期邏輯、不良事件（AE）通報與監查偏離項。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-clinical-trial
# 或從本地目錄安裝
dsh plugin --profile <name> add ./packages/dsh-clinical-trial
```

在對話中觸發預檢，例如：

> 使用 `trial_check` 預檢 `./data/trial.json` 的 GCP 文件清單與不良事件紀錄，並用 `trial_summary` 彙整齊備度與問題嚴重級別。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-clinical-trial
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `trial_check` | 核查 GCP / CTMS 文件清單、日期與 AE 邏輯 | 輸入內聯 `trial` 或 `trialPath`；檢查 `protocol`/`icf`/`consent`/`aeLog`/`monitoring`/`deviation` 缺失、未簽署/未核准、非法或未來日期、知情同意早於 ICF 版本日期、嚴重 AE 缺通報日或早於發生日、逾期監查與未關閉偏離 |
| `trial_summary` | 輸出試驗文件齊備度彙整 | 輸入內聯 `trial` 或 `trialPath`；回傳已齊/缺失數量、完整度百分比、缺失文件清單與各嚴重級別計數 |

## 核查規則與邊界

- **結構與邏輯檢查**：涵蓋 6 類核心文件的存在性、顯式 `signed: false` / `approved: false`、版本/核准/訪視順序、知情同意與 ICF 版本日期先後、AE 必填術語與日期以及嚴重 AE 通報時序。
- **路徑僅做存在性校驗**：文件紀錄中引用的檔案路徑僅檢查是否填寫，**不會**開啟、解析或驗證外部 PDF/掃描件內容。
- **範圍聲明**：僅用於人工複核前的清單預檢，**不構成** GCP 合規結論、監管核查意見或臨床醫學建議。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無狀態唯讀、無外部網路請求，僅宣告 `tools:register` 能力。
- **詳細文件**：更多參數與範例見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

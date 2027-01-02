# dsh-compliance-evidence

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 合規證據整理外掛。** 掃描本地 `*.jsonl` 稽核紀錄並對應至 SOC 2、ISO 27001 與等保 2.0（MLPS）控制項，產生具逐筆與整包 SHA-256 雜湊的證據包及缺口報告。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-compliance-evidence
# 或從本地目錄安裝
dsh plugin --profile <name> add ./packages/dsh-compliance-evidence
```

在對話中觸發證據整理，例如：

> 使用 `evidence_collect` 掃描 `./audit-logs` 產生帶 SHA-256 雜湊的合規證據包，並用 `evidence_gaps` 查看已覆蓋、部分覆蓋與缺失控制項。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-compliance-evidence
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `evidence_collect` | 掃描 `*.jsonl` 並產生帶雜湊證據包 | 輸入 `evidenceDir`、選填 `controlsPath` 與 `outputPath`；對應 `type`/`action`/`evidenceType`/`types` 至 8 項內建範例控制項（SOC 2 / ISO 27001 / 等保 2.0），輸出含逐筆 SHA-256 的 `items`、整包 `sha256`、統計計數、`gaps` 與 `markdown` |
| `evidence_gaps` | 評估證據包對控制項的覆蓋缺口 | 輸入 `evidencePath` 與選填 `controlsPath`；輸出已覆蓋、部分覆蓋與缺失控制項清單 |

## 規則、狀態檔案與邊界

- **控制項設定**：預設建議自訂控制項路徑為 `.dsh-compliance-evidence/controls.json`；未傳入 `outputPath` 時不寫入任何本地狀態檔案。
- **內建範例與比對規則**：內建 8 條跨 SOC 2 / ISO 27001 / 等保 2.0 的範例控制項，採用全部 `evidenceTypes` 均須滿足的規則，正式使用前請依組織控制矩陣替換。
- **範圍聲明**：僅用於本地證據歸集與雜湊摘要，**不構成**認證結論或稽核意見；不提供數位簽章、可信時間戳記（TSA）或留存期強制執行。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無外部網路請求，宣告 `tools:register`、`fs:read` 與 `fs:write` 能力。
- **詳細文件**：更多參數與範例見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

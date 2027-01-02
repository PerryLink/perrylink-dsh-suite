# dsh-8d

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 8D / CAPA 報告完整性檢查外掛。** 逐項核對 D1–D8 八個步驟與關鍵要素，產出 0–100 分彙總、缺失項清單與 `ready` 就緒判定。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-8d
# 或從本機目錄安裝
dsh plugin --profile <name> add ./packages/dsh-8d
```

在對話中觸發檢查，例如：

> 使用 `eightd_check` 檢查 `./reports/8d-2026-04.md` 是否涵蓋全部 D1–D8 步驟，並列出缺失要素。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-8d
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `eightd_check` | 核查 8D / CAPA 報告完整性 | 輸入 `input` / `inputPath` / `text` / `textPath`；輸出 D1–D8 分步狀態、`findings`、`summary`（0–100 分）與 `ready` |
| `eightd_template` | 產生標準 8D / CAPA 報告骨架 | 輸出涵蓋 D1–D8 必填欄位的結構化範本 |

## 核查規則與邊界

- **逐項 D1–D8 檢查**：涵蓋 D1（團隊）、D2（問題描述）、D3（臨時圍堵）、D4（根本原因）、D5（永久糾正措施）、D6（實施與驗證）、D7（預防再發生）、D8（團隊表彰與結案）。
- **詞法關鍵字比對**：基於確定性規則與關鍵字偵測，可離線穩定重現，適合提交前快速自檢。
- **範圍聲明**：僅供文件完整性預檢，**不構成**品質稽核結論、IATF 16949 認證判定或醫療器材 CAPA 法定表單。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無狀態、無外部網路請求，僅宣告 `tools:register` 能力。
- **詳細文件**：更多參數與範例詳見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

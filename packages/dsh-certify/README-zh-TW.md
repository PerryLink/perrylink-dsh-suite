# dsh-certify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 外掛套件靜態品質評分外掛。** 對本機外掛目錄執行 7 項加權打包核查，輸出 0–100 分評分卡、等級（A≥90 / B≥80 / C≥70 / D≥60 / F<60）與詳細發現。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-certify
# 或從本機目錄安裝
dsh plugin --profile <name> add ./packages/dsh-certify
```

在對話中對本機外掛目錄評分，例如：

> 使用 `certify_plugin` 檢查 `./packages/dsh-8d`，給出各維度得分、等級與改進建議。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-certify
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `certify_plugin` | 對本機外掛套件執行靜態打包評分 | 輸入 `pluginDir`；輸出 0–100 分總分、等級（A–F）、7 項分值與 `findings` |

## 評分維度與邊界

- **7 項加權檢查（總分 100）**：`package.json`（25）、`README`（15）、`LICENSE`（10）、測試（15）、圖示（10）、語言資源 `locale`（10）、`cordis.patch.yml`（15）。
- **等級劃分**：A（≥90）、B（≥80）、C（≥70）、D（≥60）、F（<60）。
- **範圍聲明**：純靜態**打包品質評分卡**，不執行程式碼、不追蹤符號連結，**不構成**安全稽核或惡意程式檢測。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無狀態唯讀、無外部網路請求，僅宣告 `tools:register` 能力。
- **詳細文件**：更多評分細則詳見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

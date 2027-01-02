# dsh-cost-router

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 本地模型成本路由與記帳外掛。** 依自訂價格/品質策略與剩餘預算，給出本次呼叫應選用的模型與預估費用，並將估算開銷附加紀錄至本地 JSONL 日誌；不發起模型呼叫、不讀取金鑰、不修改設定檔。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-cost-router
# 或從本地目錄安裝
dsh plugin --profile <name> add ./packages/dsh-cost-router
```

在對話中觸發路由與記帳，例如：

> 使用 `route_model` 結合剩餘預算與 `complexity: "high"` 選擇合適模型，再呼叫 `cost_record` 將本次 token 估算開銷記入日誌。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-cost-router
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `route_model` | 依品質要求與剩餘預算推薦模型 | 輸入 `tokensIn`、`tokensOut`、`complexity`（`low`/`medium`/`high` 對應 2/3/4 或數字 1–5）、`budgetLeft` 與選填 `policyPath`；回傳 `model`、`estimatedCost`、`reason` 與 `alternatives` |
| `cost_record` | 依策略估算並附加一筆用量日誌 | 輸入 `model`、`tokensIn`、`tokensOut` 與選填 `recordsPath`/`policyPath`；依每千 token 價格計費並附加寫入 JSONL（未知模型記為 `0` 並標記未定價） |

## 策略、狀態檔案與邊界

- **路由優先順序**：優先選取滿足品質門檻且不超預算的最便宜模型；否則選取可負擔的最高品質模型；仍不足時選最便宜模型並標註超支原因；清單為空時回退 `default` 且費用為 `0`。
- **預設狀態檔案**：`.dsh-cost/policy.json`（缺失視同空策略）與 `.dsh-cost/records.jsonl`（僅附加日誌），皆可於呼叫時覆寫；價格以每千 token 計且不做幣別換算。
- **範圍聲明**：價格與品質分均為使用者自訂，非即時報價；**不會**強制執行供應商端預算、不攔截其他工具呼叫、也不會自動彙總歷史開銷至 `budgetLeft`，JSONL 亦無防竄改簽章。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無外部網路請求，宣告 `tools:register`、`fs:read` 與 `fs:write` 能力。
- **詳細文件**：更多參數與範例見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

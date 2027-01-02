# dsh-approval-rules

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 宣告式審批規則評估外掛。** 依據 `.dsh-approval/rules.json` 對工具呼叫按 **deny > ask > allow**（預設 `ask`）優先順序輸出審批判定。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-approval-rules
# 或從本機目錄安裝
dsh plugin --profile <name> add ./packages/dsh-approval-rules
```

在對話中評估工具呼叫審批策略，例如：

> 使用 `approval_evaluate` 評估工具 `wire_transfer`、風險等級 `high`、金額 `25000` 是否需要審批，並回傳命中的規則。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-approval-rules
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `approval_evaluate` | 評估單次工具呼叫審批結論 | 輸入 `{ tool, risk, amount }`；按 `deny > ask > allow` 回傳決策與命中規則清單 |
| `approval_rules` | 檢視目前生效的審批規則 | 讀取並列出 `.dsh-approval/rules.json` 中的全部規則 |

## 規則語意與邊界

- **優先順序與預設值**：多條規則命中時嚴格遵循 `deny > ask > allow`；未命中或設定檔缺失時預設回傳 `ask`。
- **篩選條件（邏輯 AND）**：支援 `tool`（錨定萬用字元 `*` / `?`）、`risk`（最低風險門檻）與 `amountOver`（嚴格大於金額下限）。
- **範圍聲明**：純**建議性**決策引擎，唯讀 `.dsh-approval/rules.json`，不直接攔截或強制執行宿主工具呼叫。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、唯讀設定、無外部網路請求，僅宣告 `tools:register` 能力。
- **詳細文件**：更多規則範例詳見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

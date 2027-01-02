# dsh-egress

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 出站策略與 JSONL 稽核外掛。** 依網域、路徑前綴與 HTTP 方法評估 URL 出站策略並回傳 `allow | deny | ask` 判定，同時附加紀錄可核驗的本地 JSONL 稽核日誌；本外掛為策略判定工具，而非網路代理。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-egress
# 或從本地目錄安裝
dsh plugin --profile <name> add ./packages/dsh-egress
```

在對話中觸發策略評估與稽核彙整，例如：

> 使用 `egress_check` 檢查目標 URL 與 HTTP 方法是否符合 `.dsh-egress/policy.json`，並用 `egress_audit` 彙整近期出站決策與高頻網域。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-egress
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `egress_check` | 依工作區策略判定 URL 與方法是否放行 | 輸入 `{ url, method }` 與選填 `dryRun`；比對 `.dsh-egress/policy.json` 回傳 `allow`/`deny`/`ask` 與命中規則 ID，並附加一筆稽核紀錄（`dryRun` 除外） |
| `egress_audit` | 彙整本地出站稽核日誌 | 讀取 `.dsh-egress/audit.jsonl`；輸出依動作統計、高頻主機、方法分佈與近期判定 |

## 策略、狀態檔案與邊界

- **裁決優先順序**：任一命中的 `deny` 優先，其次 `ask`，再次 `allow`，均未命中則回退 `default`；萬用網域如 `*.example.org` 同時比對 `example.org` 與任意子網域。
- **狀態檔案**：策略檔 `.dsh-egress/policy.json` 與附加日誌 `.dsh-egress/audit.jsonl`。
- **範圍聲明**：本版本**不攔截** shell 子行程流量、DNS 查詢或模型服務商請求，僅提供策略判定與稽核軌跡；強制執行需由 Agent 或封裝工具在請求前主動呼叫 `egress_check`。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無外部網路請求，宣告 `tools:register`、`fs:read` 與 `fs:write` 能力。
- **詳細文件**：更多參數與範例見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

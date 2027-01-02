# dsh-agent-passport

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 智慧體身分與授權稽核外掛。** 為每個 Agent 登記作用域、工具白名單（支援 `*` 及前綴/後綴萬用字元如 `db_*`）與有效期，並將每次授權校驗記入 JSONL 稽核日誌。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-agent-passport
# 或從本機目錄安裝
dsh plugin --profile <name> add ./packages/dsh-agent-passport
```

在對話中繫結並檢查身分，例如：

> 使用 `identity_bind` 為 `analyst-bot` 繫結唯讀作用域與 `db_*` 白名單，再呼叫 `identity_check` 校驗其呼叫 `db_query` 的授權結果。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-agent-passport
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `identity_bind` | 登記或更新 Agent 身分 | 繫結 Agent ID、作用域、工具白名單（如 `*`、`db_*`）與有效期 |
| `identity_check` | 校驗某次工具呼叫授權 | 回傳 `allow` / `deny` / `expired` 判定並附加稽核紀錄 |
| `identity_list` | 列出已登記身分 | 回傳目前註冊表中的 Agent 清單與狀態摘要 |

## 狀態檔案與邊界

- **本機狀態**：身分註冊表儲存在 `.dsh-identity/registry.json`，授權校驗日誌附加寫入 `.dsh-identity/audit.jsonl`。
- **萬用字元比對**：支援全量 `*` 及前綴/後綴模式（如 `db_*`），到期後自動判定為 `expired`。
- **範圍聲明**：僅提供**建議性**身分與授權檢查，不包含加密、數位簽章或雜湊鏈防竄改，且信任本機系統時鐘。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無外部網路請求；明確宣告 `tools:register`、`fs:read` 與 `fs:write` 用於讀寫 `.dsh-identity/`。
- **詳細文件**：更多參數與範例詳見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

# dsh-audit-stream

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 雜湊鏈稽核流水外掛。** 以唯附加的 SHA-256 雜湊鏈 JSONL 紀錄關鍵操作事件，支援鏈完整性校驗、尾部讀取以及 JSONL / 簡化 CEF 匯出。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-audit-stream
# 或從本機目錄安裝
dsh plugin --profile <name> add ./packages/dsh-audit-stream
```

在對話中寫入並校驗稽核紀錄，例如：

> 使用 `audit_append` 紀錄一筆部署審批事件，隨後用 `audit_tail` 讀取最近 5 筆並校驗雜湊鏈完整性。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-audit-stream
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `audit_append` | 附加 SHA-256 雜湊鏈紀錄 | 寫入事件酬載並連結前一筆 `prevHash`（創世列 64 個零） |
| `audit_tail` | 讀取尾部紀錄並校驗鏈條 | 回傳最近 N 筆紀錄與雜湊鏈校驗結果 |
| `audit_export` | 匯出稽核流水 | 支援匯出為 JSONL 或簡化 CEF 格式 |

## 儲存格式與邊界

- **預設流水路徑**：`.dsh-audit/stream.jsonl`（可透過 `streamPath` 指定自訂路徑）。
- **防竄改偵測（Tamper-evident）**：每列計算 SHA-256 摘要並參照前一列雜湊，便於發現歷史列遭修改。
- **範圍聲明**：屬於防竄改**可察覺**而非絕對不可竄改——不包含私鑰簽章、遠端錨定或檔案鎖，末尾截斷刪除無法僅靠本機鏈條察覺。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無外部網路請求；明確宣告 `tools:register`、`fs:read` 與 `fs:write` 用於讀寫 `.dsh-audit/`。
- **詳細文件**：更多參數與格式詳見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

# dsh-data-repro

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 資料與程式碼輸入可重現清單外掛。** 為分析任務的資料與程式碼輸入產生帶 SHA-256 雜湊、環境資訊與指令清單的紀錄，並比對目前目錄以回報檔案缺失、雜湊變更與新增漂移。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-data-repro
# 或從本地目錄安裝
dsh plugin --profile <name> add ./packages/dsh-data-repro
```

在對話中觸發打包與核驗，例如：

> 使用 `repro_pack` 掃描 `./analysis` 產生帶 SHA-256 雜湊的清單，再於複審前呼叫 `repro_check` 核驗是否存在缺失、變更或額外檔案。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-data-repro
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `repro_pack` | 掃描目錄或顯式檔案清單產生帶雜湊清單 | 輸入 `dir`（或顯式 `files` 清單）、選填清單路徑與報告選項；寫入 `{ files, env, commands }`（每檔 SHA-256）並可選輸出 Markdown 報告 |
| `repro_check` | 比對清單與目前目錄偵測輸入漂移 | 輸入 `manifestPath` 或內聯 `manifest`；回傳 `missing`、`changed`、`extra` 與嚴格的 `ok` 判定 |

## 清單、狀態檔案與邊界

- **路徑規範與排除**：路徑相對掃描目錄排序並以正斜線儲存；預設略過 `.git`、`node_modules` 與 `.dsh-*` 目錄，`maxFiles` 預設上限 `5000`（超限標記 `truncated`）。
- **預設狀態檔案**：`repro_pack` 預設寫入 `.dsh-repro/manifest.json`，所有路徑均可透過工具參數覆寫。
- **範圍聲明**：僅作輸入完整性核驗，**不構成**完整可重現證明；不擷取系統套件、容器映像、資料庫快照、隨機種子或外部服務回應，亦不執行指令；`extra` 為嚴格模式，請以窄化 `dir` 或顯式 `files` 排除輸出物。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無外部網路請求，宣告 `tools:register`、`fs:read` 與 `fs:write` 能力。
- **詳細文件**：更多參數與範例見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

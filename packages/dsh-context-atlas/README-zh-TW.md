# dsh-context-atlas

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 對話上下文構成圖譜外掛。** 分析單份對話紀錄的 token 分佈、角色與章節佔比、重複段落及歷史壓縮事件，輸出唯讀診斷報告與裁剪建議，不改寫原始紀錄。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-context-atlas
# 或從本地目錄安裝
dsh plugin --profile <name> add ./packages/dsh-context-atlas
```

在對話中觸發分析，例如：

> 使用 `context_atlas` 分析 `./data/transcript.json`（`top: 10`），列出各角色與章節 token 佔比、重複段落、壓縮事件及裁剪建議。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-context-atlas
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `context_atlas` | 產生單份對話紀錄的上下文構成報告 | 輸入內聯 `transcript` 或 `transcriptPath` 及選填 `top`（預設 `10`）；輸出 `totalChars`、`totalTokens`（`chars / 4` 無條件進位）、`byRole`、`bySection`、`duplicates`（前 5 筆重複段落）、`compactionEvents` 與至少 3 條 `recommendations` |

## 統計規則與邊界

- **輸入相容性**：`messages[].content` 支援字串、數值或區塊陣列（如 `[{ "type": "text", "text": "..." }]`）；自動辨識 `events` 中類型包含 `compact` / `summar` / `truncat` / `prune` / `compress` / `condens` 的壓縮事件。
- **啟發式估算邊界**：token 數採 `chars / 4` 估算而非模型分詞器，對 CJK 文本、程式碼或長識別字可能有顯著誤差；章節僅依 Markdown 標題切分，無標題段落歸入角色桶；重複偵測僅比對空白正規化後 ≥40 字元的完全重複段落，不辨識改寫。
- **唯讀原則**：僅輸出構成報告與建議，**不會**修改、壓縮或重寫任何對話紀錄。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無狀態唯讀、無外部網路請求，僅宣告 `tools:register` 能力。
- **詳細文件**：更多參數與範例見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

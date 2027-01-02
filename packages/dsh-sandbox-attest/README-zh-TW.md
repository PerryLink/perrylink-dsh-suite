# dsh-sandbox-attest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向沙箱設定快照的規範化 JSON 證明、SHA-256 摘要產生、環境雜湊與頂層欄位漂移偵測外掛。PerryLink 社群第三方外掛，與 DSH 官方無隸屬關係。

- **版本**：`0.1.2`
- **相容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **權限**：`tools:register`、`fs:read`、`fs:write`
- **授權條款**：Apache-2.0

## 為什麼需要這個外掛

在稽核或多環境部署 Agent 沙箱時，團隊需要把宣告的沙箱策略固化為可比對的規範化快照，且在不暴露原始環境變數的情況下核對設定是否漂移。`dsh-sandbox-attest` 會將輸入設定規範化並產生確定性 SHA-256 摘要，並在兩份快照間依 6 個頂層欄位檢查漂移。

## 核心能力與工具

| 工具 | 用途 | 關鍵輸入與輸出 |
| --- | --- | --- |
| `sandbox_attest` | 產生規範化沙箱證明與 SHA-256 摘要 | 接收內聯 `config` 或 `configPath` 及可選 `outPath`；回傳規範化 `attestation`、規範 JSON、SHA-256 `hash` 與校驗警示；指定 `outPath` 時寫出 `{ attestation, canonical, hash }` |
| `sandbox_drift` | 比對基準與目前沙箱快照的頂層漂移 | 接收 `baseline`/`baselinePath` 與 `current`/`currentPath`（皆相容原始證明或封裝信封）；回傳變更的頂層欄位（`sandboxMode`、`network`、`filesystem`、`allowedTools`、`deniedTools`、`envHash`）、前後值與雙方合法性 |

規範化規則：`network`/`filesystem` 相容簡寫並統一為 `mode` + 排序清單；`allowedTools`/`deniedTools` 自動去重排序（雜湊對陣列順序不敏感）；`envHash` 為 `config.env` 規範 JSON 的 SHA-256，原始 `env` 永不寫入證明（顯式提供的 `envHash` 會保留並校驗）。

## 安裝與啟用

```bash
dsh plugin --profile <name> add dsh-sandbox-attest
```

或從本機 monorepo 目錄安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-sandbox-attest
```

## 快速上手與設定

1. **產生基準證明**：呼叫 `sandbox_attest` 傳入 `config`（或 `configPath`）與自訂 `outPath`（如 `.dsh-sandbox-attest/attestation.json`）。
2. **偵測設定漂移**：呼叫 `sandbox_drift` 比對基準與目前快照，檢視變更欄位與前後值。

外掛無寫死狀態路徑，僅在呼叫方指定 `outPath` 時寫入檔案。

## 邊界、安全與文件

- **僅為建議性帳冊，非沙箱強制執行**：不啟動、不檢查亦不修改執行中的真實沙箱，也不讀取真實程序環境變數（僅對傳入的 `config.env` 計算雜湊）；若傳入虛假快照仍會產出格式合法的證明。
- **比對與信任邊界**：`sandbox_drift` 僅在 6 個頂層欄位粒度比對（不做巢狀逐鍵 diff），且不含數位簽章、PKI 或防竄改儲存。
- **更多文件**：詳見 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 與 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

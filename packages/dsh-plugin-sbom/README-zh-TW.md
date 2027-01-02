# dsh-plugin-sbom

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 外掛目錄的確定性檔案級 SBOM 產生與 SHA-256 雜湊驗證外掛（版本 `0.1.3`）。

> 獨立第三方外掛（由 `perrylink` 維護），與 DSH 核心專案或任何供應鏈簽章／漏洞平台無隸屬或背書關係。

## 功能概覽

`dsh-plugin-sbom` 不硬編碼狀態路徑（`outPath` 由呼叫端指定），註冊兩個工具：

- `sbom_generate`：對 `pluginDir` 內常規檔案（排除 `node_modules`、`.git`、`.hg`、`.svn` 與符號連結）計算 SHA-256，輸出確定性 `DSH-Plugin-SBOM`（無時間戳、含 `rootHash` 與排序 `components`），並可寫入 `outPath`。
- `sbom_verify`：比對 `pluginDir` 與內聯 `sbom` 或 `sbomPath`，回傳 `missing`、`changed`、`extra` 與 `verified`（若 `sbomPath` 位於目錄內會自動忽略自身）。

## 安裝與環境需求

```bash
dsh plugin --profile <name> add dsh-plugin-sbom
```

或在 monorepo 中透過本地路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-plugin-sbom
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 宣告能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 呼叫 `sbom_generate` 為外掛目錄產生檔案級 SBOM 並存檔。
2. 呼叫 `sbom_verify` 檢查檔案遺失、雜湊變更或額外檔案。

## 邊界與限制

- 僅為未簽章的檔案級 SBOM，不掃描相依套件內容或漏洞，亦不含簽章、PKI 或透明日誌。
- `sbom_verify` 僅比對檔名與 SHA-256，用於偵測意外漂移而非防禦惡意竄改。

## 文件與授權條款

- [詳細說明](docs/DETAIL.md) · [市場介紹（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截圖分鏡](docs/SCREENSHOT-STORYBOARD.md)
- 授權條款：Apache-2.0（[LICENSE](LICENSE)）

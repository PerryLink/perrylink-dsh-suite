# dsh-vuln-scan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH（DeepSeek Shell）的完全離線唯讀相依套件漏洞比對外掛，依據本地維護的公告庫對顯式傳入的相依清單進行版本比對與嚴重等級彙總。

> **獨立性聲明**：本外掛為 PerryLink 維護的獨立社群專案，與 DeepSeek 及 DSH 官方團隊無隸屬關係。

## 核心能力

- **離線相依掃描（`vuln_scan`）**：對照預設 `.dsh-vuln/advisories.json` 或自訂 `dbPath` 掃描內聯 `deps` 或 `depsPath`，輸出命中清單、依嚴重等級計數、最高嚴重等級以及命中公告最多的套件清單。
- **本地公告庫檢視（`vuln_db`）**：列出本地公告庫條目，支援依精確套件名稱篩選與 `limit` 限制。
- **多型態輸入與版本比較**：接受 `[{ name, version }]`、`["name@version"]`、`package.json` 形態之 `{ dependencies, devDependencies, optionalDependencies }` 或純名稱對版本對應表；版本運算式支援 `*`、精確版本以及 `<=`、`>=`、`<`、`>`、`=`（依數字分段比較）。

## 安裝與設定

```bash
dsh plugin --profile <name> add dsh-vuln-scan
# 或從本地 monorepo 複製路徑安裝
dsh plugin --profile <name> add ./packages/dsh-vuln-scan
```

權限聲明：`tools:register`。相容性：DSH `>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。

## 使用範例

```json
{
  "tool": "vuln_scan",
  "arguments": {
    "depsPath": "package.json",
    "dbPath": ".dsh-vuln/advisories.json"
  }
}
```

可先呼叫 `vuln_db` 確認本地公告庫中已維護的套件規則，再執行 `vuln_scan` 進行批次比對。

## 資料輸入與邊界

- **唯讀預設庫**：預設讀取可選檔案 `.dsh-vuln/advisories.json`（缺失時視為空庫並回傳 0 筆命中且不報錯），外掛不寫入任何檔案。
- **使用邊界**：完全離線運作，絕不抓取 OSV 或 npm 線上來源；僅做本地版本比對，不解析 `~`、`^`、`||` 或複雜 npm 範圍集，不解析遞移相依、鎖定檔、peer 相依、套件別名，亦不驗證公告準確性；不可替代 `npm audit` 或 OSV-Scanner。

## 文件與授權

- 詳細技術說明：`docs/DETAIL.md`
- 市場與展示素材：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- 開源授權：Apache-2.0

# dsh-grant-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 的本地科研基金申報書形式預檢外掛：依據可設定規則清單對純文字與預算資料執行章節、正則與加總核對，不寫入狀態檔案。

> **非官方與非隸屬聲明**：`dsh-grant-check` 由 PerryLink 獨立維護，屬於社群外掛，與 DSH 官方專案及國家自然科學基金委員會（NSFC）等任何資助機構無官方隸屬、背書或授權關係。

## 核心能力

- **申報書形式核查（`grant_check`）**：接收純文字 `text`/`textPath`、選填預算資料 `data`/`dataPath` 與自訂規則 `checklistPath`，輸出逐條 `findings` 與含通過／失敗／略過計數及總分的 `summary`。
- **內建範例規則集（`checklists/nsfc.json`）**：隨套件附帶 8 條非官方 NSFC 風格範例規則：`NSFC-01` 立項依據（≥80 字）、`NSFC-02` 研究內容（≥60 字）、`NSFC-03` 研究基礎（≥40 字）、`NSFC-04` 預算加總、`NSFC-05` 倫理正則、`NSFC-06` 時間線正則、`NSFC-07` 參考文獻章節、`NSFC-08` 簽字蓋章正則。
- **三類通用校驗規則**：支援 `section`（含 `aliases`、`minChars`）、`regex`（`required` / `forbidden`）與 `sum`（`itemsField`、`totalField`、`amountKeys`、`tolerance`；缺少預算資料時記為 `no-data` 略過）。
- **零寫入無狀態**：全程僅讀取輸入與規則檔案，不向工作空間寫入任何狀態。

## 安裝方式

```bash
dsh plugin --profile <name> add dsh-grant-check
```

從本地 Monorepo 路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-grant-check
```

## 工具與規則清單

- **`grant_check`**：對申報書純文字及選填結構化預算資料執行規則預檢並回傳分項結論與總分。
- **`checklists/nsfc.json`**：內建非官方範例清單，可透過 `checklistPath` 替換為自訂資助專案清單。

## 執行環境與權限

- **DSH 版本**：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件版本**：`0.1.2`
- **聲明權限**：`tools:register`

## 使用邊界與授權條款

本外掛僅作提交前詞法與結構自查：不解析 PDF/DOCX，不核驗內容真實性、印章或掃描件，不構成法律、財務或資助機構官方意見，得分 `100/100` 亦不保證受理。本專案採用 Apache-2.0 授權條款。

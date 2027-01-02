# dsh-contract-obligation

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 合約義務抽取與到期台帳外掛。** 本地掃描合約文本中的義務條款與期限，辨識責任方、正規化到期日，並將條目登記至本地 JSON 台帳以便隨時查詢臨期與逾期項目。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-contract-obligation
# 或從本地目錄安裝
dsh plugin --profile <name> add ./packages/dsh-contract-obligation
```

在對話中觸發抽取與登記，例如：

> 使用 `obligation_extract` 抽取 `./contracts/vendor.txt` 中的義務與期限，再呼叫 `obligation_ledger`（`action: "add"` 與 `"due"`）登記並查詢未來 14 天到期項目。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-contract-obligation
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `obligation_extract` | 唯讀抽取合約義務與期限條款 | 輸入 `text` 或 `textPath`；回傳每條義務的 `party`、`obligation`、`deadline`、`clause` 與 1-based `line` |
| `obligation_ledger` | 管理本地合約義務台帳並查詢臨期項 | 輸入 `action`（`add`/`list`/`due`）、選填 `ledgerPath`；`add` 去重寫入，`due` 依 `now` 與 `days`（預設 `14`）回傳臨期及逾期項（依 `daysLeft` 排序） |

## 規則、狀態檔案與邊界

- **抽取與去重規則**：以中英文義務詞（排除 `供应`/`响应`/`适应`/`应用`/`应急` 等非義務詞）與相對/絕對日期正規表達式比對；預設台帳路徑為 `.dsh-contract/ledger.json`（首次 `add` 時建立，支援 `ledgerPath` 覆寫），依 `party + obligation + deadline` 去重。
- **解析限制**：正規抽取可能遺漏改寫或誤抓非義務句；責任方取首個比對主體，不處理共同義務或別名；相對期限依登記時間錨定且工作日以日曆日換算。
- **範圍聲明**：`due` 僅為查詢篩選，不發送提醒或通知；不支援 PDF/DOCX/OCR 與簽章驗證，結果僅作核對清單，**不構成**法律意見。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無外部網路請求，宣告 `tools:register`、`fs:read` 與 `fs:write` 能力。
- **詳細文件**：更多參數與範例見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

# dsh-data-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness JSON 資料契約校驗與版本比對外掛。** 依欄位型別、必填項、數值範圍、正規表達式與列舉規則校驗 JSON 物件或物件陣列，並在發佈前比對兩份契約版本的增刪改差異。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-data-contract
# 或從本地目錄安裝
dsh plugin --profile <name> add ./packages/dsh-data-contract
```

在對話中觸發校驗與比對，例如：

> 使用 `contract_validate` 校驗 `./data/users.json` 是否符合 `.dsh-data-contract/contract.json`，並用 `contract_diff` 比對 `v1.json` 與 `v2.json` 的欄位變更。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-data-contract
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `contract_validate` | 依欄位契約校驗 JSON 物件或陣列 | 輸入 `data`/`dataPath` 與 `contract`/`contractPath`（預設 `.dsh-data-contract/contract.json`）；回傳違規 `findings` 與分類統計彙整 |
| `contract_diff` | 比對兩份資料契約版本的欄位差異 | 輸入 `a`/`aPath` 與 `b`/`bPath`；回傳新增、移除與變更的欄位清單 |

## 契約規則與邊界

- **支援的約束**：支援 `integer` / `number` / `string` / `boolean`、`required`、`min` / `max`（數值與整數）、`pattern`（字串正規）與 `enum`（純量列舉）；必填欄位缺失、`null` 或空字串記為 `missing`。
- **預設設定**：`contract_validate` 預設讀取 `.dsh-data-contract/contract.json`，外掛不寫入狀態檔案。
- **範圍聲明**：目前版本僅校驗頂層欄位，**不支援**巢狀契約、完整 JSON Schema、型別轉換、唯一性或跨欄位約束，亦不回寫修復資料；未知欄位會被忽略而非拒絕。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無狀態唯讀、無外部網路請求，僅宣告 `tools:register` 能力。
- **詳細文件**：更多參數與範例見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

# dsh-entity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 輕量級實體解析與歸併外掛。** 對姓名、信箱、電話與組織欄位進行正規化，依精確比對與加權詞項 Jaccard 相似度將重複紀錄分群，並把每個群組合併為帶別名的規範實體。獨立社群外掛，**與 DeepSeek 官方無關**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-entity
# 或從本地目錄安裝
dsh plugin --profile <name> add ./packages/dsh-entity
```

在對話中觸發分群與歸併，例如：

> 使用 `entity_resolve` 對 `.dsh-entity/records.json` 進行重複紀錄分群（`threshold: 0.7`），再用 `entity_merge` 輸出規範實體與別名清單。

移除外掛：

```bash
dsh plugin --profile <name> remove dsh-entity
```

## 註冊工具

| 工具 | 用途 | 核心輸入 / 輸出 |
| --- | --- | --- |
| `entity_resolve` | 兩兩評分並分群疑似重複紀錄 | 輸入 `records`/`recordsPath`（預設 `.dsh-entity/records.json`）與選填 `threshold`（預設 `0.7`）；回傳分群 `clusters` 與比對連線 |
| `entity_merge` | 將每個群組合併為帶別名的規範實體 | 輸入 `clusters` 與同一份紀錄集；回傳規範實體清單、別名對應與未比對 ID |

## 比對規則與邊界

- **評分與遞移合併**：信箱精確一致 ≥ `0.95`、電話精確一致 `0.85`、正規化姓名一致 `0.80`；其餘依姓名（`0.7`）、組織（`0.2`）、信箱前綴（`0.1`）加權詞項 Jaccard 計算，達門檻的連線採遞移合併。
- **預設輸入**：支援陣列或 `{ "records": [...] }`，預設讀取 `.dsh-entity/records.json`，從不改寫來源紀錄。
- **範圍聲明**：僅作確定性詞法比對，**不處理**編輯距離錯字、拼音/音譯、暱稱或國碼等價；同名或共用信箱/電話可能過度合併，且全量兩兩比對不適合超大資料集，合併前請人工複核分群結果。

## 相容性與安全邊界

- **宿主與執行環境**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核驗 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架構與權限**：純 Host-only、無狀態唯讀、無外部網路請求，僅宣告 `tools:register` 能力。
- **詳細文件**：更多參數與範例見 [`docs/DETAIL.md`](docs/DETAIL.md) 與 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 開發與授權條款

```bash
pnpm test
```

授權條款：Apache-2.0，詳見 [`LICENSE`](LICENSE)。

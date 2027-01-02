# dsh-llm-jury

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向多模型評審投票收集、信心加權計票與分歧統計的本地 DSH 外掛（版本 `0.1.1`）。

> 獨立第三方外掛（由 `perrylink` 維護），與 DSH 核心專案或任何模型供應商無隸屬或背書關係。

## 功能概覽

`dsh-llm-jury` 使用本地 `.dsh-vote/votes.json`（原子替換寫入，可透過 `path` 覆寫）記錄投票並註冊兩個工具：

- `vote_collect`：向指定問題追加一條 `{ model, answer, confidence, weight? }` 投票；拒絕空白問題或空白答案，`confidence` 範圍 `0..1`（預設 `0.5`），`weight` 非負（預設 `1`）。
- `vote_tally`（唯讀）：忽略大小寫與多餘空白將等價答案分群，計算勝出答案、有效權重（`weight × confidence`）佔比、`agreement`、`disagreement = 1 - agreement` 與異議清單，並回報共識等級：`unanimous`（僅 1 組）、`strong`（≥75%）、`lean`（≥50%）、`split`（<50%）、`none`（無投票）。

## 安裝與環境需求

```bash
dsh plugin --profile <name> add dsh-llm-jury
```

或在 monorepo 中透過本地路徑安裝：

```bash
dsh plugin --profile <name> add ./packages/dsh-llm-jury
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 宣告能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 對同一評審問題多次呼叫 `vote_collect` 寫入各模型答案、信心值與權重。
2. 呼叫 `vote_tally` 檢視加權勝出項、共識等級（`unanimous`/`strong`/`lean`/`split`/`none`）與異議明細。

## 邊界與限制

- 僅對自報資料進行加權算術統計，不代表事實真值或權威裁決。
- 不驗證答案正確性、不偵測重複投票，亦不對模型身分進行驗證。

## 文件與授權條款

- [詳細說明](docs/DETAIL.md) · [市場介紹（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截圖分鏡](docs/SCREENSHOT-STORYBOARD.md)
- 授權條款：Apache-2.0（[LICENSE](LICENSE)）

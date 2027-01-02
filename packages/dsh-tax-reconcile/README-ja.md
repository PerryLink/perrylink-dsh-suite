# dsh-tax-reconcile

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH（DeepSeek Shell）向けの読み取り専用 3 者税務照合プラグインです。請求書・税務申告・総勘定元帳の構造化レコードを請求書番号（`no`）で突合し、未申告・未計上や金額・税額の差異を検出します。

> **独立性に関する注記**：本プラグインは PerryLink が保守する独立したコミュニティプロジェクトであり、DeepSeek および DSH 公式チームとは関係ありません。

## 主な機能

- **3 者突合（`tax_reconcile`）**：インライン配列（`invoices` / `filings` / `ledger`）またはファイルパス（`invoicesPath` / `filingsPath` / `ledgerPath`）を受け付け、`format: "json" | "csv"` で出力します。
- **差異レポート**：`{ no, date, amount, tax }` を読み込み、請求書を基準に `no` で照合し、`matched`、`missingInFiling`、`missingInLedger`、`amountDiffs`、`taxDiffs`（符号付き差分、既定許容差 `0.01`）を返します。
- **孤立件数とデータ品質集計**：`orphanFilings`、`orphanLedger`、不正レコード件数、重複請求書番号件数を集計します。

## インストールと設定

```bash
dsh plugin --profile <name> add dsh-tax-reconcile
# またはローカルの monorepo クローンから導入
dsh plugin --profile <name> add ./packages/dsh-tax-reconcile
```

権限：`tools:register`。互換性：DSH `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で検証済み）、Node.js `^24.22.3 || >=26.13.1`。

## 使用例

```json
{
  "tool": "tax_reconcile",
  "arguments": {
    "invoicesPath": ".dsh-tax/invoices.json",
    "filingsPath": ".dsh-tax/filings.json",
    "ledgerPath": ".dsh-tax/ledger.json",
    "format": "json"
  }
}
```

インライン配列での単発照合や、`format: "csv"` によるレビュー用出力にも対応しています。

## 入力と境界

- **読み取り専用の既定パス**：既定で `.dsh-tax/invoices.json`、`.dsh-tax/filings.json`、`.dsh-tax/ledger.json` を読み込みます（配列本体または対応キー/`records` オブジェクト形式に対応、欠損ファイルは空配列扱い）。ファイル書き込みは行いません。
- **境界**：`no` のみで突合します（`date` は保持しますが比較しません）。請求書側を基準とするため孤立レコードは件数のみ集計し個別返却しません。重複番号は先頭レコードを採用します。純数値のみを扱い、通貨換算・端数処理・税率計算・PDF/Office 取込は非対応です。レビュー補助用途であり税務助言ではありません。

## ドキュメントとライセンス

- 技術詳細：`docs/DETAIL.md`
- マーケット資料：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- ライセンス：Apache-2.0

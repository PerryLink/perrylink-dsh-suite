# dsh-fraud

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

6 種の検出器とルール検証を備えた DSH 向けステートレスなローカル取引異常ヒューリスティック検査プラグイン。

> **非公式・非提携の表明**：`dsh-fraud` は PerryLink が独自に保守するコミュニティプラグインであり、DSH 公式プロジェクトとの公式な提携・承認関係はありません。

## 主な機能

- **取引ヒューリスティック検査（`fraud_scan`）**：インライン `txns` または `txnsPath` と任意の `rules`/`rulesPath` を受け取り、`findings`、0–100 のトリアージ `score`、`summary`、適用ルール元を返します。数値でない `amount` 行はスキップされ `summary.skipped` に計上されます。
- **6 種の内蔵検出器**：重複請求（同一 `invoiceId` または同一ベンダー+金額+日付）、端数のない整数額（`>= roundMinAmount`）、週末・祝日（土日または `holidays` の `YYYY-MM-DD`）、分割取引（`splitWindowDays` 内に各 `< splitThreshold` の支払が `>= splitMinCount` 件かつ合計 `>= splitThreshold`）、ベンダー＝従業員名（正規化英数字一致）、上限超過（`abs(amount) > overThreshold`、`0` で無効）。
- **ルール一覧・検証（`fraud_rules`）**：既定の `action: "list"` で有効ルールを表示し、`action: "validate"` で `errors` と `warnings` を検査します。
- **トリアージ重み付けスコア**：`critical: 30`、`high: 15`、`medium: 8`、`low: 3`、`info: 0` を合算し上限 `100` とします（確率ではなく優先確認用の指標です）。

## インストール

```bash
dsh plugin --profile <name> add dsh-fraud
```

モノレポローカルパスから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-fraud
```

## 提供ツールとルール参照元

- **`fraud_scan`**：状態を書き込まずに検査を実行します。`.dsh-fraud/rules.json` が存在すれば読み込み、なければ内蔵既定ルールを使用します。
- **`fraud_rules`**：有効ルールの一覧表示またはカスタムルールの検証を行います。

## 動作要件と権限

- **DSH バージョン**：`>=0.3.0-rc.4 <0.5.0-0`（検証済み：`0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージバージョン**：`0.1.2`
- **権限**：`tools:register`

## 適用境界とライセンス

本プラグインはヒューリスティックによる一次スクリーニング専用であり、不正の証拠や支払停止・懲戒・法的措置の単独根拠として使用しないでください。ライセンスは Apache-2.0 です。

# dsh-claim-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向け医療・保険請求の決定論的事前チェックリストプラグイン。** 必須書類、請求種別、金額上下限、日付整合性、診断コード一致を検証し、バッチ集計も提供します。独立コミュニティプラグイン（**DeepSeek 公式とは無関係**）。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-claim-review
# ローカルチェックアウトから導入する場合
dsh plugin --profile <name> add ./packages/dsh-claim-review
```

会話で請求書を事前チェックします：

> `claim_check` で `./claims/claim-001.json` の必須書類・金額範囲・診断コードを確認し、`claim_summary` でバッチ通過率を集計してください。

プラグインの削除：

```bash
dsh plugin --profile <name> remove dsh-claim-review
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `claim_check` | 単一請求の事前チェック | `claim` / `claimPath` と任意 `rules` / `rulesPath` を受け取り、`critical` / `high` / `medium` 検出時は `ok: false` を返却 |
| `claim_summary` | バッチ請求の集計 | `claims` / `claimsPath` から通過率・重要度内訳・異常集計を出力 |

## 検証ルールと境界

- **設定可能ルール**：`requiredDocuments`、`allowedTypes`、`requireDiagnosis`、`diagnosisPatterns`、`diagnosisWhitelist`、`minAmount`、`maxAmount`、`maxSubmissionLagDays` に対応。
- **重要度ゲート**：`critical`、`high`、`medium` の所見がある場合は `ok: false` を返します。
- **適用範囲**：決定論的な**事前チェックリスト**専用であり、保険査定や医療審査の最終判断ではありません。重複・改ざん検知には `dsh-fraud` を併用してください。

## 互換性とセキュリティ境界

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.1-alpha.1` 検証済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成と権限**：純 Host-only、ステートレス読み取り専用、外部通信なし、`tools:register` のみ宣言。
- **詳細ドキュメント**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

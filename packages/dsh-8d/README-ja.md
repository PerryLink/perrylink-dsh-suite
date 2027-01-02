# dsh-8d

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向け 8D / CAPA レポート網羅性チェックプラグイン。** D1–D8 の各ステップと必須要素を検証し、ステップ別状態、`findings`、0–100 の `summary` スコアおよび `ready` 判定を返します。独立コミュニティプラグイン（**DeepSeek 公式とは無関係**）。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-8d
# ローカルチェックアウトから導入する場合
dsh plugin --profile <name> add ./packages/dsh-8d
```

会話でチェックを実行します：

> `eightd_check` を使って `./reports/8d-2026-04.md` が D1–D8 を網羅しているか確認し、不足要素を一覧化してください。

プラグインの削除：

```bash
dsh plugin --profile <name> remove dsh-8d
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `eightd_check` | 8D / CAPA レポートの網羅性チェック | `input` / `inputPath` / `text` / `textPath` を受け取り、D1–D8 状態、`findings`、0–100 `summary`、`ready` を返却 |
| `eightd_template` | 標準 8D / CAPA テンプレート生成 | D1–D8 の必須項目を備えた構造化雛形を出力 |

## 検証ルールと適用範囲

- **D1–D8 ステップ網羅**：D1（チーム）、D2（問題定義）、D3（暫定対策）、D4（根本原因）、D5（恒久対策）、D6（実施と検証）、D7（再発防止）、D8（完了と承認）を点検します。
- **決定論的語彙マッチング**：オフラインで再現可能なキーワード・構造チェックにより提出前の事前確認を支援します。
- **適用範囲**：網羅性の事前確認専用であり、品質監査の最終判定や IATF 16949 / 医療機器 CAPA の法定様式を代替しません。

## 互換性とセキュリティ境界

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.1-alpha.1` 検証済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成と権限**：純 Host-only、ステートレス、外部通信なし、`tools:register` のみを宣言。
- **詳細ドキュメント**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

# dsh-approval-rules

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向け宣言的承認ルール評価プラグイン。** `.dsh-approval/rules.json` に基づき、**deny > ask > allow**（既定値 `ask`）の優先順位でツール呼び出しを判定します。独立コミュニティプラグイン（**DeepSeek 公式とは無関係**）。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-approval-rules
# ローカルチェックアウトから導入する場合
dsh plugin --profile <name> add ./packages/dsh-approval-rules
```

会話で承認ルールを評価します：

> `approval_evaluate` を使ってツール `wire_transfer`、リスク `high`、金額 `25000` の承認判定と一致ルールを確認してください。

プラグインの削除：

```bash
dsh plugin --profile <name> remove dsh-approval-rules
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `approval_evaluate` | 単一呼び出しの承認判定 | `{ tool, risk, amount }` を入力し、`deny > ask > allow` の判定と一致ルールを返却 |
| `approval_rules` | 現行承認ルールの一覧取得 | `.dsh-approval/rules.json` から全ルールを読み取り返却 |

## ルール仕様と境界

- **優先順位と既定値**：複数ルール一致時は `deny > ask > allow` を厳格適用。未一致や設定ファイル不在時は `ask` を返します。
- **フィルタ条件（論理 AND）**：`tool`（アンカー付き glob `*` / `?`）、`risk`（最小リスク閾値）、`amountOver`（排他的下限）をサポートします。
- **適用範囲**：**助言的**な判定エンジンのみであり、`.dsh-approval/rules.json` を読み取るだけでホストのツール実行を強制遮断しません。

## 互換性とセキュリティ境界

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.1-alpha.1` 検証済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成と権限**：純 Host-only、読み取り専用設定、外部通信なし、`tools:register` のみ宣言。
- **詳細ドキュメント**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

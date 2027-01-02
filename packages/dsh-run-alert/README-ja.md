# dsh-run-alert

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 実行メトリクススナップショットに対する読み取り専用の単時点アラート評価およびルール検証プラグイン。PerryLink コミュニティ製のサードパーティプラグインであり、DSH 公式プロジェクトとは無関係です。

- **バージョン**: `0.1.2`
- **互換性**: DSH `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で検証済み）、Node.js `^24.22.3 || >=26.13.1`
- **権限**: `tools:register`
- **ライセンス**: Apache-2.0

## このプラグインが必要な理由

バッチ実行や CI チェックの完了後、監視基盤を立ち上げずに失敗率・コスト・実行時間・トークン数のしきい値超過を判定したい場面に最適です。`dsh-run-alert` は `.dsh-alert/rules.json` を読み取り専用で読み込み、指定された `metrics` の直近ウィンドウ平均を単時点で評価し、発火済み・未発火（理由付き）・無効ルールを明確に返します。

## 主な機能とツール

| ツール | 用途 | 主な入力と出力 |
| --- | --- | --- |
| `alert_check` | ルールセットで実行メトリクススナップショットを評価 | `metrics`（スカラー、配列、`{ values }`、`{ samples }`）と任意のルールパスを受け取り、`triggered`、理由付きの `untriggered`、非致命的にスキップした `invalid`、`summary` を返却 |
| `alert_rules` | ルールファイルの一覧表示・検証 | `action: "list"` または `"validate"` を受け取り、ルール一覧または検証結果を返却 |

対応ルール項目：`metric`（`failureRate` 0–1、`cost`、`durationMs`、`tokens`）、`op`（`>`、`<`、`>=`）、有限値の `threshold`、正の整数 `window`（既定 `1`、末尾 `window` 個の数値サンプル平均を算出；スカラーは常に `samples: 1`）。無効ルールは理由を添えてスキップされ、全体の評価を中断しません。

## インストールと有効化

```bash
dsh plugin --profile <name> add dsh-run-alert
```

ローカルの monorepo ディレクトリから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-run-alert
```

## クイックスタートと設定

1. **ルールの検証**：`.dsh-alert/rules.json` を用意し、`alert_rules`（`action: "validate"` または `"list"`）で確認します。
2. **アラート評価の実行**：`alert_check` に実行結果の `metrics` を渡し、`triggered`、`untriggered`、`invalid`、`summary` を確認します。

`.dsh-alert/rules.json` を読み取り専用で参照し（欠損や不正 JSON 時は解決済みパスを含むエラーを送出）、ディスクには一切書き込みません。

## 境界・安全性・ドキュメント

- **単時点評価のみ**：履歴保持、クールダウン、重複排除、ヒステリシス、最大値・パーセンタイル（max/percentile）ルールには対応しません。
- **外部通知なし**：Slack、メール、Webhook 送信は行わず、構造化結果のみを返します。
- **詳細ドキュメント**：[docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md)、[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) を参照してください。

# dsh-run-trace

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> エージェント実行トレースの読み取り専用サマリーおよび失敗分類プラグイン。PerryLink コミュニティ製のサードパーティプラグインであり、DSH 公式プロジェクトとは無関係です。

- **バージョン**: `0.1.2`
- **互換性**: DSH `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で検証済み）、Node.js `^24.22.3 || >=26.13.1`
- **権限**: `tools:register`
- **ライセンス**: Apache-2.0

## このプラグインが必要な理由

長いエージェントトレースを 1 行ずつ確認していては、遅延ツールやトークン消費、失敗傾向を素早く把握できません。`dsh-run-trace` はトレースファイルやインラインイベントを読み取り専用で解析し、総計・遅延上位 5 ツール・分類済み失敗一覧を出力します。

## 主な機能とツール

| ツール | 用途 | 主な入力と出力 |
| --- | --- | --- |
| `trace_summarize` | 所要時間・トークン・ツール呼び出し・ステータス分布を集計 | `tracePath` またはインライン `events`、任意の `limit`（直近 N 件のみ対象）を受け取り、`total`、`durationMs`、`tokensIn`、`tokensOut`、`toolCalls`、`failures`、`byStatus`、上位 5 件の `slowestTools` を返却 |
| `trace_failures` | 失敗イベントを抽出しカテゴリ別に集計 | `tracePath` またはインライン `events`、任意の `limit`（既定 `20`）を受け取り、各項目に `category`（`timeout`/`permission`/`tool`/`model`/`context`/`unknown`）と `byCategory` を返却 |

JSON 配列、`{ events }`、単一イベント、JSONL に対応し、破損行は `malformed` として計上してスキップします。

## インストールと有効化

```bash
dsh plugin --profile <name> add dsh-run-trace
```

ローカルの monorepo ディレクトリから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-run-trace
```

## クイックスタートと設定

1. **トレース集計**：`.dsh-run-trace/trace.jsonl`（または `tracePath`/`events`）を対象に `trace_summarize` を実行します。
2. **失敗の一次切り分け**：`trace_failures` で `timeout`/`permission`/`tool`/`model`/`context`/`unknown` の内訳を確認します。

既定の読み取りパスは `.dsh-run-trace/trace.jsonl`（上書き可能）で、ファイル書き込みは行いません。

## 境界・安全性・ドキュメント

- **キーワードベースの一次分類**：失敗分類はキーワード一致によるトリアージ補助であり、根本原因分析ではありません。
- **読み取り専用**：トレース収集、親子スパン関連付け、プロバイダー請求情報の取得は行いません。トークン精度はトレース内容に依存します。
- **詳細ドキュメント**：[docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md)、[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) を参照してください。

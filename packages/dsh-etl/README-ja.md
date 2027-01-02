# dsh-etl

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向け宣言的 ETL パイプライン計画・実行台帳・リネージプラグイン。** 依存グラフのトポロジカルソートと循環検出を行い、ローカル JSONL 実行台帳への記録および出力→入力リネージの可視化を提供します。独立コミュニティプラグインであり、**DeepSeek 公式とは無関係です**。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-etl
# またはローカルディレクトリからインストール
dsh plugin --profile <name> add ./packages/dsh-etl
```

会話から次のように呼び出します：

> `etl_plan` で `.dsh-etl/pipelines.json` をトポロジカルソートし、`etl_lineage` でリネージ辺を確認してください。

アンインストール：

```bash
dsh plugin --profile <name> remove dsh-etl
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `etl_plan` | パイプラインの正規化・トポロジカルソート・依存検証 | パイプラインまたは `.dsh-etl/pipelines.json`（任意 `pipelineId`）；実行順と循環・不正依存エラーを返却 |
| `etl_run` | 既定の no-op ハンドラで実行し台帳へ追記 | パイプライン・任意 `dryRun`；ステップ状態を `.dsh-etl/runs.jsonl` へ追記（`dryRun: true` 除外） |
| `etl_lineage` | ノードと依存/データリネージ辺を返却 | パイプラインノード、依存辺、出力→入力エッジを返却 |

## 状態ファイルと境界

- **既定ファイル**：`.dsh-etl/pipelines.json` と `.dsh-etl/runs.jsonl`。
- **計画・台帳専用**：実データ処理エンジンでは**ありません**。データセットの読み書き・DWH 接続・スケジューリング・リトライ・並列実行は行いません。
- **適用範囲**：`etl_run` は no-op ハンドラで各ステップを成功記録し、カスタムハンドラ注入は未対応です。入出力パスは不透明文字列として扱われます。

## 互換性とセキュリティ

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` 確認済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成・権限**：Host-only、外部通信なし。宣言権限は `tools:register`・`fs:read`・`fs:write`。
- **詳細資料**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照してください。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

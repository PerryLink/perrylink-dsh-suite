# dsh-run-replay

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> エージェントのトレースから再生可能なツール呼び出し手順計画を抽出し、SHA-256 結果ハッシュで実際の実行と比較するプラグイン。PerryLink コミュニティ製のサードパーティプラグインであり、DSH 公式プロジェクトとは無関係です。

- **バージョン**: `0.1.2`
- **互換性**: DSH `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で検証済み）、Node.js `^24.22.3 || >=26.13.1`
- **権限**: `tools:register`、`fs:read`、`fs:write`
- **ライセンス**: Apache-2.0

## このプラグインが必要な理由

エージェントのツール連携を回帰検証する際は、過去のトレースを再現確認用の計画に落とし込み、新しい実行の順序や出力が一致するかを検証する必要があります。`dsh-run-replay` はツール手順と正規化 SHA-256 ハッシュを抽出し、欠落・順序違い・不一致・予期しない呼び出しを明確に報告します。

## 主な機能とツール

| ツール | 用途 | 主な入力と出力 |
| --- | --- | --- |
| `replay_plan` | トレースから再生用ツール手順計画を作成 | `tracePath` またはインライン `events` を受け取り、`tool`、`eventIndex`、`ts`、`args`（`keys`/`chars`/`preview`/`hash`）、`expected`（`status`/`resultHash`/`errorHash`）を生成；`dryRun: true` でなければ `.dsh-run-replay/plan.json` へ保存 |
| `replay_diff` | 計画と実際のツール呼び出し・イベントを比較 | `planPath`/インライン `plan` と `actualPath`/インライン `actual` を受け取り、`ok`、件数、`missing`、`order`、`mismatch`、`unexpected` を返却（結果ハッシュ期待時に実結果がなければ `missing-result`） |

JSON 配列、`{ events }`、単一イベント、JSONL に対応し、破損エントリは件数加算のうえスキップします。ハッシュはキー順ソート済み JSON の SHA-256 です。

## インストールと有効化

```bash
dsh plugin --profile <name> add dsh-run-replay
```

ローカルの monorepo ディレクトリから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-run-replay
```

## クイックスタートと設定

1. **計画の生成**：基準トレースを `.dsh-run-replay/trace.jsonl` に配置（または `tracePath`/`events` を指定）し、`replay_plan` で `.dsh-run-replay/plan.json` を作成します。
2. **実実行との比較**：呼び出し側でツールを再実行して `.dsh-run-replay/actual.json` に保存（または `actualPath`/`actual` を指定）し、`replay_diff` で差分を確認します。

既定の状態ファイル：`.dsh-run-replay/trace.jsonl`、`.dsh-run-replay/plan.json`、`.dsh-run-replay/actual.json`（いずれも上書き可能）。

## 境界・安全性・ドキュメント

- **ツール自体は再実行しない**：計画作成と比較のみを行い、実行は呼び出し側の責務です。環境変数の取得やネットワーク／DB 呼び出しの冪等性保証も行いません。
- **構造ハッシュの制約**：引数サマリーのみ保存するため計画単体から完全な呼び出しは復元できません。型差（`1` と `"1"`）も別ハッシュになります。
- **詳細ドキュメント**：[docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md)、[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) を参照してください。

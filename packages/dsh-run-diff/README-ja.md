# dsh-run-diff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 2 つの実行ログ間でステップ数・トークン数・所要時間・ツール利用・失敗の集計差分を比較する読み取り専用プラグイン。PerryLink コミュニティ製のサードパーティプラグインであり、DSH 公式プロジェクトとは無関係です。

- **バージョン**: `0.1.2`
- **互換性**: DSH `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で検証済み）、Node.js `^24.22.3 || >=26.13.1`
- **権限**: `tools:register`
- **ライセンス**: Apache-2.0

## このプラグインが必要な理由

プロンプト更新やモデル切替、ツール構成変更のたびに生のトレースを目視比較するのは手間がかかります。`dsh-run-diff` はインライン配列・`{ events }`・JSON・JSONL を読み取り専用で比較し、主要メトリクスの増減と絶対変化量順の `topChanges` を即座に提示します。

## 主な機能とツール

| ツール | 用途 | 主な入力と出力 |
| --- | --- | --- |
| `diff_runs` | 2 つの実行の集計値・ツール分布・失敗変化を比較 | `a`/`aPath` と `b`/`bPath`（既定 `.dsh-run-diff/a.json`、`.dsh-run-diff/b.json`）を受け取り、`steps`・`tokensIn`・`tokensOut`・`durationMs` の差分、`tools.{added,removed,changed,unchanged}`、`failures.{added,removed,changed}`、絶対差分順の `topChanges` を返却 |

耐障害性：解析できない JSONL 行は処理を中断せず `malformed` として計上し、負数・非数値は `0` として扱います。

## インストールと有効化

```bash
dsh plugin --profile <name> add dsh-run-diff
```

ローカルの monorepo ディレクトリから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-run-diff
```

## クイックスタートと設定

1. **既定ファイルで比較**：`.dsh-run-diff/a.json` と `.dsh-run-diff/b.json` を配置し、`diff_runs` を呼び出します。
2. **任意の入力で比較**：`a`/`aPath` と `b`/`bPath` に JSON、JSONL、配列、または `{ events }` を渡して差分と `topChanges` を確認します。

完全な読み取り専用でグローバル設定は不要、ディスク書き込みも一切行いません。

## 境界・安全性・ドキュメント

- **集計統計の比較のみ**：トレースの再実行や再開、イベント ID での対応付け、タイムスタンプ整列、プロンプト／出力テキストの差分、ツール単位のトークン帰属、リグレッション判定は行いません。
- **書き込みゼロ**：指定入力を読むのみで、元ファイルやローカル状態を変更しません。
- **詳細ドキュメント**：[docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md)、[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) を参照してください。

# dsh-permission-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Claude Code の `allow`/`deny`/`ask` 権限ルールを DSH 形式オブジェクトへ静的変換・検証する読み取り専用 DSH プラグイン（バージョン `0.1.3`）。

> `perrylink` が保守する独立したサードパーティプラグインです。DSH コアプロジェクトや Anthropic / Claude Code とは提携していません。

## 主な機能

`dsh-permission-migrate` は状態ファイルを書き出さずプロファイルも変更せず、2 つのツールを登録します。

- `permission_migrate`: インライン `settings` または `settingsPath` を `{ action, tool, pattern, raw }` へ変換し、アクション別件数・警告・`format: "json" | "yaml"` を返します。ツール名とパターン（`:*` 記法含む）は保持し、裸のツール名は `pattern: "*"` とします。
- `permission_validate`: `rules`・`rulesPath` または設定入力を検証し、未知アクション・空フィールド・非オブジェクト・同一 `tool(pattern)` 間の矛盾（エラー）、`raw` 欠損や重複ルール（警告）を報告します。

## インストールと動作要件

```bash
dsh plugin --profile <name> add dsh-permission-migrate
```

モノレポからローカルパスで追加する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-permission-migrate
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で確認済み）
- Node.js: `^24.22.3 || >=26.13.1`
- 必要権限: `tools:register`

## クイックスタート

1. `permission_migrate` で Claude Code 設定から JSON/YAML 草案を生成します。
2. `permission_validate` で空欄・重複・競合を確認し、レビュー後に適用します。

## 制限事項

- 静的構文変換器のみであり強制実行層ではありません。ルール適用やプロファイル変更は行いません。
- ツール実在確認や hooks・sandbox・環境変数・モデル・MCP 設定の移行は対象外です。競合検知は同一 `tool(pattern)` のみです。

## ドキュメントとライセンス

- [詳細リファレンス](docs/DETAIL.md) · [マーケット概要 (EN)](docs/MARKET-en.md) · [マーケット概要 (ZH)](docs/MARKET-zh.md) · [スクリーンショット構成](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス: Apache-2.0 ([LICENSE](LICENSE))

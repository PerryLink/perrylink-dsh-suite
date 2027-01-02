# dsh-mcp-tool-policy

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

`.dsh-mcp/policy.json` に基づく読み取り専用の MCP ツールポリシー評価・検証 DSH プラグイン（バージョン `0.1.3`）。

> `perrylink` が保守する独立したサードパーティプラグインです。DSH コアプロジェクトや MCP プロキシ製品とは提携していません。

## 主な機能

`dsh-mcp-tool-policy` は `.dsh-mcp/policy.json` を読み取るだけで状態を書き込まず、2 つのツールを登録します。

- `mcp_policy_check`: `{ server, tool }` を評価し、勝者アクション（`allow`/`ask`/`deny`）、一致ルール ID、理由、既定値、既定値使用有無を返します。`server` は完全一致または `*`、`tool` は完全一致または省略/`*`、大文字小文字無視、優先順位は **deny > ask > allow**（同順位は宣言順）。ファイル不在時は既定 `ask` の空ポリシー、不正 JSON はエラー、不正アクションは正規化時にフェイルクローズとなります。
- `mcp_policy_rules`: `mode: "list"`（既定）で正規化ルールと件数、`mode: "validate"` で `valid`・`errors`・`warnings` を返します。

## インストールと動作要件

```bash
dsh plugin --profile <name> add dsh-mcp-tool-policy
```

モノレポからローカルパスで追加する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-tool-policy
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で確認済み）
- Node.js: `^24.22.3 || >=26.13.1`
- 必要権限: `tools:register`

## クイックスタート

1. `.dsh-mcp/policy.json` にルールを定義します。
2. `mcp_policy_rules`（`validate` / `list`）でルールを検証・一覧確認します。
3. `mcp_policy_check` で `{ server, tool }` の判定結果を確認します。

## 制限事項

- 助言的なポリシー判定ツールのみであり、MCP プロキシや強制実行レイヤではありません。
- 署名・改ざん検知・UI・ライブリロードは提供しません。

## ドキュメントとライセンス

- [詳細リファレンス](docs/DETAIL.md) · [マーケット概要 (EN)](docs/MARKET-en.md) · [マーケット概要 (ZH)](docs/MARKET-zh.md) · [スクリーンショット構成](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス: Apache-2.0 ([LICENSE](LICENSE))

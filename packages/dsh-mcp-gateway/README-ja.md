# dsh-mcp-gateway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

ローカル MCP サーバー台帳・事前可否チェック・JSONL 監査ログを提供するアドバイザリ DSH プラグイン（バージョン `0.1.3`）。

> `perrylink` が保守する独立したサードパーティプラグインです。DSH コアプロジェクトや MCP プロキシ製品とは提携していません。

## 主な機能

`dsh-mcp-gateway` は `.dsh-mcp/registry.json` と `.dsh-mcp/audit.jsonl` を管理し、2 つのツールを登録します。

- `mcp_registry`: `action: "list"` で台帳を読み取り、`action: "add"` で `transport`（`stdio`/`http`）・接続情報・`tools`・`*` グロブ対応の `allow`/`deny`・`risk` を登録／置換します。
- `mcp_check`: `{ server, tool }` を評価して `.dsh-mcp/audit.jsonl` に追記し、`action`（`allow | deny | ask`）・`matched`・`reason`・`risk` を返します。優先順位: (1) 明示 `deny` で拒否、(2) 明示 `allow` で高リスクでも許可、(3) `tools` 空なら `ask`、(4) `tools` 外なら `deny`、(5) 宣言済み `low` は `allow`、`medium`/`high`/`critical` は `ask`。

## インストールと動作要件

```bash
dsh plugin --profile <name> add dsh-mcp-gateway
```

モノレポからローカルパスで追加する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-gateway
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で確認済み）
- Node.js: `^24.22.3 || >=26.13.1`
- 必要権限: `tools:register`, `fs:read`, `fs:write`

## クイックスタート

1. `mcp_registry`（`action: "add"`）でサーバーとルール・リスク等級を登録します。
2. `mcp_check` で `{ server, tool }` の事前判定と監査ログ追記を行います。

## 制限事項

- 事前助言チェックのみであり MCP プロキシではありません（トラフィックの傍受・起動・中継は行いません）。
- 監査ログは未署名 JSONL です。OAuth・シークレット保管・リモート同期はなく、リスク等級は運用者申告に依存します。

## ドキュメントとライセンス

- [詳細リファレンス](docs/DETAIL.md) · [マーケット概要 (EN)](docs/MARKET-en.md) · [マーケット概要 (ZH)](docs/MARKET-zh.md) · [スクリーンショット構成](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス: Apache-2.0 ([LICENSE](LICENSE))

# dsh-mcp-broker

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

ローカル MCP リース台帳の発行・失効・一覧確認を行うアドバイザリ DSH プラグイン（バージョン `0.1.3`）。

> `perrylink` が保守する独立したサードパーティプラグインです。DSH コアプロジェクトや各種シークレット管理製品とは提携していません。

## 主な機能

`dsh-mcp-broker` は `.dsh-mcp/leases.json` にリース台帳を保持し、3 つのツールを登録します（また `lib/logic.js` から純粋関数 `validateLease(broker, { id, server?, scopes? })` をエクスポートします）。

- `mcp_broker_issue`: `{ server, scopes, ttlSeconds?, id? }` を追記します。TTL 既定は `900` 秒（`1–86400` 秒に制限）、スコープ重複を除去し `*` で任意スコープを包含します。
- `mcp_broker_revoke`: 指定リースを `revoked` に更新します（べき等）。
- `mcp_broker_list`: 実効状態 `active | revoked | expired`、任意の `server`/`status` フィルタと件数を返します。不正・欠損 `expiresAt` は `expired`、未知の保存状態はフェイルクローズで `revoked` 扱いとなります。

## インストールと動作要件

```bash
dsh plugin --profile <name> add dsh-mcp-broker
```

モノレポからローカルパスで追加する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-broker
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で確認済み）
- Node.js: `^24.22.3 || >=26.13.1`
- 必要権限: `tools:register`, `fs:read`, `fs:write`

## クイックスタート

1. `mcp_broker_issue` でスコープ付きローカルリースを発行します。
2. `mcp_broker_list` で有効・期限切れ・失効済みリースを確認します。
3. 不要になったリースを `mcp_broker_revoke` で失効させます。

## 制限事項

- ローカルの助言的リース台帳のみであり、Vault や 1Password 等のシークレット管理基盤には接続しません。
- 認証情報やトークンの生成・保管、暗号署名、改ざん検知、集中失効、MCP トラフィック制御は行いません。

## ドキュメントとライセンス

- [詳細リファレンス](docs/DETAIL.md) · [マーケット概要 (EN)](docs/MARKET-en.md) · [マーケット概要 (ZH)](docs/MARKET-zh.md) · [スクリーンショット構成](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス: Apache-2.0 ([LICENSE](LICENSE))

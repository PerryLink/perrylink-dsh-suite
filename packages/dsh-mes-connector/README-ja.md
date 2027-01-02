# dsh-mes-connector

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

フラットな JSON レコード向けのオフライン MES/ERP フィールドマッピング・検証 DSH プラグイン（バージョン `0.1.3`）。

> `perrylink` が保守する独立したサードパーティプラグインです。DSH コアプロジェクトや MES/ERP/SCADA ベンダーとは提携していません。

## 主な機能

`dsh-mes-connector` は状態を書き出さずローカル JSON のみを扱い、2 つのツールを登録します。

- `mes_map`: `records`/`recordsPath` と `mapping`/`mappingPath` を受け取り、`ok`・`summary`・変換後 `records`・`errors`・`mappingErrors`・`warnings` を返します。変換は `direct`、`number`（カンマ除去し数値化）、`date`（UTC ISO 8601）、`uppercase` の 4 種で、`sourceFields`/`targetFields` に宣言されたトップレベルキーを対象とします（重複ターゲットはエラー、継続時は先頭ルール優先）。
- `mes_validate`: インライン `mapping` の構造のみを検証し、`ok`・`errors`・`warnings`・`summary` を返します。

## インストールと動作要件

```bash
dsh plugin --profile <name> add dsh-mes-connector
```

モノレポからローカルパスで追加する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-mes-connector
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で確認済み）
- Node.js: `^24.22.3 || >=26.13.1`
- 必要権限: `tools:register`

## クイックスタート

1. `mes_validate` で宣言的マッピング定義を検証します。
2. `mes_map` でローカル JSON レコードを変換し、行エラーと警告を確認します。

## 制限事項

- オフラインの変換・検証補助ツールであり、MES/ERP/SCADA/OPC へのライブ接続・認証・ネットワーク送信は行いません。
- トップレベルキーのみ対応（ネストパス・スキーマ自動検出・単位換算なし）。`number` は通貨記号を扱いません。

## ドキュメントとライセンス

- [詳細リファレンス](docs/DETAIL.md) · [マーケット概要 (EN)](docs/MARKET-en.md) · [マーケット概要 (ZH)](docs/MARKET-zh.md) · [スクリーンショット構成](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス: Apache-2.0 ([LICENSE](LICENSE))

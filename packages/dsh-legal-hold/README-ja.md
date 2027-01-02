# dsh-legal-hold

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

ローカルのリーガルホールド台帳登録・整合性チェック・解除記録向け DSH プラグイン（バージョン `0.1.3`）。

> `perrylink` が保守する独立したサードパーティプラグインです。DSH コアプロジェクトや eDiscovery プラットフォームとは提携していません。

## 主な機能

`dsh-legal-hold` は `.dsh-legal-hold/holds.json`（`{ "version": 1, "holds": [] }`、`path` で変更可）にホールド記録を保存し、3 つのツールを登録します。

- `hold_create`: `{ id, matter, custodians, sources, startedAt, releasedAt, status, notes }` を作成し台帳に追記します。
- `hold_check`: インライン定義、指定 `id`、または全記録を検証し、`missing-matter`・`missing-custodians`・`missing-sources`・`missing-startedAt`・`invalid-startedAt` を報告します。
- `hold_release`: 指定ホールドに解除時刻と任意メモを記録します（べき等）。

## インストールと動作要件

```bash
dsh plugin --profile <name> add dsh-legal-hold
```

モノレポからローカルパスで追加する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-legal-hold
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で確認済み）
- Node.js: `^24.22.3 || >=26.13.1`
- 必要権限: `tools:register`, `fs:read`, `fs:write`

## クイックスタート

1. `hold_create` で案件名・カストディアン・対象ソース・開始日時を登録します。
2. `hold_check` で必須項目と日時の妥当性を点検します。
3. 保全終了時に `hold_release` で解除を記録します。

## 制限事項と免責

- 記録管理の補助ツールであり、法的助言や証拠保全システムではありません。
- 実際のホールド適用、カストディアン通知、データ凍結、ロックや改ざん防止監査ログは提供しません。

## ドキュメントとライセンス

- [詳細リファレンス](docs/DETAIL.md) · [マーケット概要 (EN)](docs/MARKET-en.md) · [マーケット概要 (ZH)](docs/MARKET-zh.md) · [スクリーンショット構成](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス: Apache-2.0 ([LICENSE](LICENSE))

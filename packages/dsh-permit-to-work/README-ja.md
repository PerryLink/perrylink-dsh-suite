# dsh-permit-to-work

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

オフライン作業許可（Permit-to-Work）JSON チェック・承認記録・有効期限判定向け DSH プラグイン（バージョン `0.1.3`）。

> `perrylink` が保守する独立したサードパーティプラグインです。DSH コアプロジェクトや EHS/MES ベンダーとは提携していません。

## 主な機能

`dsh-permit-to-work` は 2 つのツールを登録します。

- `permit_check`（読み取り専用）: `permit`/`permitPath` と任意 `now` から必須項目、高リスク作業（`hot-work`/`confined-space`/`working-at-height`/`electrical`/`excavation`/`lifting`、英中別名対応）の標準対策、必須承認（`area-authority`・`safety`）、有効期間を検査し `ok`・`decision`・`phase`・`findings`・`missingControls`・`missingApprovals`・`summary` を返します。
- `permit_approve`: `permitPath` に承認を 1 件記録し `outPath`（省略時は上書き）へ保存します。重複ロール、未来日時、期限切れ／終了済み、無効日付、対策不足によるブロック許可を拒否します。

## インストールと動作要件

```bash
dsh plugin --profile <name> add dsh-permit-to-work
```

モノレポからローカルパスで追加する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-permit-to-work
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で確認済み）
- Node.js: `^24.22.3 || >=26.13.1`
- 必要権限: `tools:register`, `fs:read`, `fs:write`

## クイックスタート

1. `permit_check` で作業許可 JSON の対策・承認・有効期限を確認します。
2. `permit_approve` でエリア責任者・安全担当の承認を記録します。

## 制限事項と免責

- チェックリストおよび記録補助ツールであり、正式な作業許可発行システムや法的・安全承認ではありません。
- 対策とロール照合は部分文字列一致の例示セットです。署名・教育履歴・ガス測定値・本人認証や EHS/MES 連携は行いません。

## ドキュメントとライセンス

- [詳細リファレンス](docs/DETAIL.md) · [マーケット概要 (EN)](docs/MARKET-en.md) · [マーケット概要 (ZH)](docs/MARKET-zh.md) · [スクリーンショット構成](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス: Apache-2.0 ([LICENSE](LICENSE))

# @perrylink/dsh-pia-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

個人データ処理計画の PIPL/GDPR プライバシー影響事前スクリーニングと 8 項目チェックリストを提供する DSH プラグイン（パッケージ `@perrylink/dsh-pia-review`、バージョン `0.1.1`）。

> `perrylink` が保守する独立したサードパーティプラグインです。DSH コアプロジェクトや規制当局・法律事務所とは提携していません。

## 主な機能

`@perrylink/dsh-pia-review` は状態を書き出さず通信も行わず（任意 `inputPath` のみ読込）、2 つのツールを登録します。

- `privacy_assess`: `input` または `inputPath`（`dataTypes`・`purpose`・`retentionDays`・`crossBorder`・`consent`・`thirdParties`）を評価し、`risk`・`score`・`findings`・`missingControls`・`recommendations`・`summary` を返します。項目欠落、要配慮個人情報の個別同意不足、越境移転の根拠欠如、DPA 未締結の第三者提供、DPIA 誘発条件を検査します。
- `privacy_checklist`: 証拠要件と法的根拠付きの 8 項目チェックリストを返します。

## インストールと動作要件

```bash
dsh plugin --profile <name> add @perrylink/dsh-pia-review
```

モノレポからローカルパスで追加する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-pia-review
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で確認済み）
- Node.js: `^24.22.3 || >=26.13.1`
- 必要権限: `tools:register`

## クイックスタート

1. `privacy_assess` で処理計画 JSON のリスク・不足対策を確認します。
2. `privacy_checklist` で法務・DPO レビュー前に必要な証跡を整理します。

## 制限事項と免責

- 事前スクリーニング補助ツールであり、法的助言や PIPL/GDPR 適合認証ではありません。
- 入力フィールドとキーワードによるヒューリスティック判定のため、同意記録・契約・安全対策の実態は検証できません。実務では弁護士・DPO に相談してください。

## ドキュメントとライセンス

- [詳細リファレンス](docs/DETAIL.md) · [マーケット概要 (EN)](docs/MARKET-en.md) · [マーケット概要 (ZH)](docs/MARKET-zh.md) · [スクリーンショット構成](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス: Apache-2.0 ([LICENSE](LICENSE))

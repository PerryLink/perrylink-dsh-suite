# dsh-llm-jury

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

複数モデルの投票収集・信頼度加重集計・少数意見レポート向けローカル DSH プラグイン（バージョン `0.1.1`）。

> `perrylink` が保守する独立したサードパーティプラグインです。DSH コアプロジェクトや各モデル提供元とは提携していません。

## 主な機能

`dsh-llm-jury` は `.dsh-vote/votes.json`（アトミック置換、`path` で変更可）に投票を保存し、2 つのツールを登録します。

- `vote_collect`: 指定質問に `{ model, answer, confidence, weight? }` を追記します。空白の質問・回答は拒否し、`confidence`（`0..1`）既定値 `0.5`、非負 `weight` 既定値 `1` を使用します。
- `vote_tally`（読み取り専用）: 大文字小文字と空白を無視して同等回答をクラスタリングし、勝者・有効重み（`weight × confidence`）比率・`agreement`・`disagreement = 1 - agreement`・反対意見、および合意ラベル（`unanimous` 1 群、`strong` ≥75%、`lean` ≥50%、`split` <50%、`none` 回答なし）を返します。

## インストールと動作要件

```bash
dsh plugin --profile <name> add dsh-llm-jury
```

モノレポからローカルパスで追加する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-llm-jury
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で確認済み）
- Node.js: `^24.22.3 || >=26.13.1`
- 必要権限: `tools:register`, `fs:read`, `fs:write`

## クイックスタート

1. `vote_collect` で各モデルの回答・信頼度・重みを記録します。
2. `vote_tally` で加重勝者・合意レベル・少数意見を確認します。

## 制限事項

- 自己申告データの算術集計のみを行い、真偽判定やオラクルではありません。
- 回答の事実確認、二重投票の検知、モデル身元認証は行いません。

## ドキュメントとライセンス

- [詳細リファレンス](docs/DETAIL.md) · [マーケット概要 (EN)](docs/MARKET-en.md) · [マーケット概要 (ZH)](docs/MARKET-zh.md) · [スクリーンショット構成](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス: Apache-2.0 ([LICENSE](LICENSE))

# dsh-litigation-timeline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

訴訟記録テキストからの日付イベント抽出、ステージ欠落・間隔分析、Markdown/CSV エクスポート向け DSH プラグイン（バージョン `0.1.3`）。

> `perrylink` が保守する独立したサードパーティプラグインです。DSH コアプロジェクトや裁判所システムとは提携していません。

## 主な機能

`dsh-litigation-timeline` は既定では状態を書き出さず（`outputPath` 指定時のみ出力）、3 つのツールを登録します。

- `timeline_extract`: `text` / `textPath` を走査し `{ date, text, raw, line, index }` を時系列順で返します。`2026-01-02`・`2026年1月2日`・`Jan 2, 2026`・`2 January 2026` に対応し、`2026-02-30` のような無効日付を除外、1 行複数日付を分割します。
- `timeline_gaps`: `timeline` / `timelinePath` と任意 `stages` から連続間隔・最大間隔・一致／欠落ステージ・カバレッジを算出します（既定: `filing`/`service`/`answer`/`discovery`/`trial`/`judgment`、中国語別名対応）。
- `timeline_export`: `md` または `csv` を出力します。`outputPath` 指定時のみ親ディレクトリ作成後に書き出し、CSV の数式先頭セルには `'` を付与します。

## インストールと動作要件

```bash
dsh plugin --profile <name> add dsh-litigation-timeline
```

モノレポからローカルパスで追加する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-litigation-timeline
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で確認済み）
- Node.js: `^24.22.3 || >=26.13.1`
- 必要権限: `tools:register`, `fs:read`, `fs:write`

## クイックスタート

1. `timeline_extract` でメモやファイルから日付付きイベントを抽出します。
2. `timeline_gaps` でステージ網羅性と最大間隔を確認します。
3. `timeline_export` で Markdown または CSV を出力します。

## 制限事項と免責

- 行単位・明示日付ベースの起案補助ツールであり、法的助言や公式裁判記録ではありません。
- 相対日付・期間範囲・法定期限ルールは解釈せず、ステージ照合はキーワード一致、間隔は暦日計算のみです。

## ドキュメントとライセンス

- [詳細リファレンス](docs/DETAIL.md) · [マーケット概要 (EN)](docs/MARKET-en.md) · [マーケット概要 (ZH)](docs/MARKET-zh.md) · [スクリーンショット構成](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス: Apache-2.0 ([LICENSE](LICENSE))

# dsh-lab-notebook

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

ローカル JSONL 形式の実験ノート記録・検索・Markdown エクスポート向け DSH プラグイン（バージョン `0.1.3`）。

> `perrylink` が保守する独立したサードパーティプラグインです。DSH コアプロジェクトや公式 ELN プラットフォームとは提携していません。

## 主な機能

`dsh-lab-notebook` は `.dsh-lab/notebook.jsonl` に実験エントリを追記し、3 つのツールを登録します。

- `lab_add`: `{ id, ts, title, body, tags, attachments }` の 1 エントリを追記します。タグ・添付一覧を正規化し、重複 `id` にはサフィックスを付与、未指定の `ts` には現在時刻を設定します。
- `lab_query`: 完全一致タグ、フリーテキスト、ISO 日付範囲（両端含む）で絞り込み、最新の一致結果を時系列順で返します。
- `lab_export`: ノート全体を時系列の Markdown（既定 `.dsh-lab/notebook.md`）として書き出し、本文を返します。

## インストールと動作要件

```bash
dsh plugin --profile <name> add dsh-lab-notebook
```

モノレポからローカルパスで追加する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-lab-notebook
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で確認済み）
- Node.js: `^24.22.3 || >=26.13.1`
- 必要権限: `tools:register`, `fs:read`, `fs:write`

## クイックスタート

1. `lab_add` で実験のタイトル、本文、タグ、添付参照を記録します。
2. `lab_query` でタグ・キーワード・日付範囲から過去記録を検索します。
3. `lab_export` で時系列 Markdown ファイルを出力します。

## 制限事項

- ファイルロックのない単純なローカル JSONL（`.dsh-lab/notebook.jsonl`）のため、複数ホストの同時書き込みで内容が混ざる可能性があります。
- 署名・暗号化・アクセス制御・添付ファイルのコピーは行いません（参照パスのみ保持）。
- 検索はファイル全体を走査します。

## ドキュメントとライセンス

- [詳細リファレンス](docs/DETAIL.md) · [マーケット概要 (EN)](docs/MARKET-en.md) · [マーケット概要 (ZH)](docs/MARKET-zh.md) · [スクリーンショット構成](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス: Apache-2.0 ([LICENSE](LICENSE))

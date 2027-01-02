# dsh-hybrid-retrieval

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

BM25 風スコア・CJK 単字＋隣接バイグラム索引・タイトル 2× 加重・タグ絞り込みを備えた DSH 向けローカル字句検索プラグイン。

> **非公式・非提携の表明**：`dsh-hybrid-retrieval` は PerryLink が独自に保守するコミュニティプラグインであり、DSH 公式プロジェクトとの公式な提携・承認関係はありません。

## 主な機能

- **全量インデックス構築（`retrieval_index`）**：`docsPath` またはインライン `docs`（JSON 配列、`{ "docs": [...] }`、単一オブジェクト、JSONL）から JSON 索引を構築・永続化し、索引パス・文書数・語彙数・平均長・スキップ／重複件数を返します。
- **字句検索と説明出力（`retrieval_query`）**：永続化済み `indexPath` を検索するか `docsPath` をメモリ上で索引化し、`total`、`limit`、順位付き結果（`id`、`title`、`tags`、`score`、`snippet`、`matchedTerms`、任意 `explain: true`）を返します。
- **BM25 風スコアと CJK 対応**：CJK 連続文字列を単字＋隣接バイグラムで索引化（外部形態素解析不要）。タイトルは 2× 加重され、大文字小文字を区別しないタグ絞り込み（`tagMode`: 既定 `any` または `all`）に対応します。
- **平文 JSON 状態ファイル**：既定で `.dsh-hybrid-retrieval/index.json`（未暗号化 JSON）と `.dsh-hybrid-retrieval/docs.json` を使用します。

## インストール

```bash
dsh plugin --profile <name> add dsh-hybrid-retrieval
```

モノレポローカルパスから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-hybrid-retrieval
```

## 提供ツールと状態ファイル

- **`retrieval_index`**：呼び出しごとに全量再構築し `.dsh-hybrid-retrieval/index.json` を更新します。
- **`retrieval_query`**：順位付き字句検索を実行します。空クエリは結果 0 件となり、スコアは同一クエリ内でのみ比較可能です。

## 動作要件と権限

- **DSH バージョン**：`>=0.3.0-rc.4 <0.5.0-0`（検証済み：`0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージバージョン**：`0.1.2`
- **権限**：`tools:register`、`fs:read`、`fs:write`

## 適用境界とライセンス

純粋な字句検索専用であり、埋め込みベクトル・ステミング・類義語展開・リランカーは含みません。永続化索引は未暗号化 JSON です。ライセンスは Apache-2.0 です。

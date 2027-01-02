# dsh-citation-graph

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けローカル引用グラフ・関連研究ギャップ検出プラグイン。** 入次数・出次数・無向連結成分を備えた引用ネットワークを構築し、必須引用漏れ（`required`）、未解決参照、孤立文献、年号欠落、年代ギャップを検出します。独立コミュニティプラグイン（**DeepSeek 公式とは無関係**）。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-citation-graph
# ローカルチェックアウトから導入する場合
dsh plugin --profile <name> add ./packages/dsh-citation-graph
```

会話で引用ネットワークを解析します：

> `.dsh-citation-graph/refs.json` に `citation_graph` を実行し、`citation_gaps` で未解決参照・孤立文献・年代ギャップを抽出してください。

プラグインの削除：

```bash
dsh plugin --profile <name> remove dsh-citation-graph
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `citation_graph` | 引用ネットワーク構築と構造集計 | ノード、エッジ、入/出次数、無向連結成分、欠落 ID を返却 |
| `citation_gaps` | 関連研究・引用ギャップ検出 | 必須 `required` 漏れ、未解決参照、孤立文献、年号未記載、年代ギャップを検出 |

## データファイルと境界

- **ローカルデータ**：既定で `.dsh-citation-graph/refs.json` を読み込みます。
- **オフライン決定論解析**：再現可能なローカルグラフ走査と集合検証を行います。
- **適用範囲**：DOI / arXiv / Crossref / OpenAlex からのオンライン取得、重複排除、PageRank 計算は行いません。

## 互換性とセキュリティ境界

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.1-alpha.1` 検証済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成と権限**：純 Host-only、外部通信なし、`tools:register` のみ宣言。
- **詳細ドキュメント**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

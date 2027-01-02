# dsh-context-atlas

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けコンテキスト構成マッププラグイン。** 単一トランスクリプト内のロール別・セクション別トークン消費、重複段落、記録済み圧縮イベントを解析し、削減提案を含む読み取り専用レポートを返します。独立コミュニティプラグインであり、**DeepSeek 公式とは無関係です**。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-context-atlas
# またはローカルディレクトリからインストール
dsh plugin --profile <name> add ./packages/dsh-context-atlas
```

会話から次のように呼び出します：

> `context_atlas` で `./data/transcript.json`（`top: 10`）を解析し、ロール別・見出し別のトークン消費と重複・圧縮イベントをまとめてください。

アンインストール：

```bash
dsh plugin --profile <name> remove dsh-context-atlas
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `context_atlas` | トランスクリプトの構成と削減提案を解析 | インライン `transcript` または `transcriptPath`、任意 `top`（既定 `10`）；`totalChars`、`totalTokens`（`chars / 4` 切り上げ）、`byRole`、`bySection`、`duplicates`（上位 5 件）、`compactionEvents`、3 件以上の `recommendations` を返却 |

## 集計ルールと境界

- **入力形式**：`messages[].content` は文字列・数値・ブロック配列に対応し、`events` の `compact`/`summar`/`truncat`/`prune`/`compress`/`condens` を圧縮イベントとして検出します。
- **ヒューリスティックの限界**：トークン数は `chars / 4` 推定であり、CJK テキストやコードでは実トークナイザと乖離する場合があります。見出しなし本文はロール単位に集約され、重複検出は空白正規化後 40 文字以上の完全一致のみを対象とします。
- **読み取り専用**：トランスクリプトを編集・圧縮することはありません。

## 互換性とセキュリティ

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` 確認済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成・権限**：Host-only、ステートレス読み取り専用、外部通信なし。宣言権限は `tools:register` のみ。
- **詳細資料**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照してください。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

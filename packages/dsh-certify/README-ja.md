# dsh-certify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けプラグイン静的品質スコアカード。** ローカルのプラグインディレクトリを 7 つの重み付け項目で検査し、0–100 点スコア、ランク（A≥90 / B≥80 / C≥70 / D≥60 / F<60）と所見を返します。独立コミュニティプラグイン（**DeepSeek 公式とは無関係**）。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-certify
# ローカルチェックアウトから導入する場合
dsh plugin --profile <name> add ./packages/dsh-certify
```

会話でローカルプラグインを評価します：

> `certify_plugin` で `./packages/dsh-8d` を検査し、項目別スコア、ランク、改善点を提示してください。

プラグインの削除：

```bash
dsh plugin --profile <name> remove dsh-certify
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `certify_plugin` | プラグインの静的パッケージ評価 | `pluginDir` を受け取り、0–100 スコア、ランク（A–F）、7 項目内訳、`findings` を返却 |

## 採点基準と境界

- **7 つの重み付け項目（計 100 点）**：`package.json`（25）、`README`（15）、`LICENSE`（10）、テスト（15）、アイコン（10）、`locale`（10）、`cordis.patch.yml`（15）。
- **ランク区分**：A（≥90）、B（≥80）、C（≥70）、D（≥60）、F（<60）。
- **適用範囲**：静的な**パッケージ品質スコアカード**専用であり、コード実行やシンボリックリンク追跡を行わず、セキュリティ監査の代替にはなりません。

## 互換性とセキュリティ境界

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.1-alpha.1` 検証済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成と権限**：純 Host-only、ステートレス読み取り専用、外部通信なし、`tools:register` のみ宣言。
- **詳細ドキュメント**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

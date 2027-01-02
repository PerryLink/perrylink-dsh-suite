# dsh-check-engine

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向け宣言的ルールパック検査エンジン。** 組み込み（`tender`, `ehs`）または独自の `*.json` ルールパックで文書や JSON を検証し、所見一覧と任意の SARIF 2.1.0 を出力します。独立コミュニティプラグイン（**DeepSeek 公式とは無関係**）。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-check-engine
# ローカルチェックアウトから導入する場合
dsh plugin --profile <name> add ./packages/dsh-check-engine
```

会話でルールパックを実行します：

> `check_packs` で利用可能なパックを確認し、`check_run` の `tender` パックと `format: "sarif"` で提案書を検査してください。

プラグインの削除：

```bash
dsh plugin --profile <name> remove dsh-check-engine
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `check_run` | ルールパックによるテキスト / JSON 検査 | `packId` / `packPath`、`text` / `data`、任意 `format: "sarif"` を受け取り、所見または SARIF 2.1.0 を返却 |
| `check_packs` | 組み込み・ローカルルールパック一覧 | `tender`、`ehs` および `*.json` パック一覧を返却 |

## ルール種別と境界

- **テキストルール**：`required`、`forbidden`、`extract` に対応。
- **JSON フィールドルール**：`required`、`min`、`max`、`equals`、`pattern` に対応。
- **適用範囲**：出力は**人間レビューの補助**専用であり、法務・EHS・公式認証の判断を代替しません。

## 互換性とセキュリティ境界

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.1-alpha.1` 検証済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成と権限**：純 Host-only、ステートレス読み取り専用、外部通信なし、`tools:register` のみ宣言。
- **詳細ドキュメント**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

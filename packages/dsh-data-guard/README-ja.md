# dsh-data-guard

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向け機密データ検出・マスキングプラグイン。** 保存・共有前に電話番号・メールアドレス・身分証番号・銀行カード番号・API キーをローカル正規表現で検出し `[REDACTED:TYPE]` に置換します。外部送信は一切ありません。独立コミュニティプラグインであり、**DeepSeek 公式とは無関係です**。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-data-guard
# またはローカルディレクトリからインストール
dsh plugin --profile <name> add ./packages/dsh-data-guard
```

会話から次のように呼び出します：

> `data_scan` で `./notes/export.txt` の機密情報を検出し、`data_redact` でマスキング済みテキストと置換件数を返してください。

アンインストール：

```bash
dsh plugin --profile <name> remove dsh-data-guard
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `data_scan` | テキスト内の機密識別子を検出 | インライン `text` または `textPath`；`{ type, severity, start, end, match }` 一覧、種別・重要度別件数、最高重要度を返却 |
| `data_redact` | 検出箇所を `[REDACTED:TYPE]` に置換 | インライン `text` または `textPath`；マスキング済みテキストと置換件数を返却 |

## ルール・設定・境界

- **組み込みルール**：`phone`・`email`・`id_card`・`api_key`・`bank_card` を内蔵（`id_card`/`api_key` critical、`phone`/`bank_card` high、`email` medium）。重複一致はルール順で解決されます（`id_card` が `bank_card` に優先）。
- **カスタムルール**：任意の読み取り専用ファイル `.dsh-dataguard/rules.json` が存在すると組み込みパックを置き換えます。`g` フラグを自動付与し `i`/`m`/`s`/`u` を保持、不正ルールはスキップ。ファイル書き込みは行いません。
- **適用範囲**：ヒューリスティック正規表現ガードであり、チェックサム/Luhn 検証・画像/PDF 走査・自動傍受は非対応です。出力をコンプライアンス済みとみなす前に人手で確認してください。

## 互換性とセキュリティ

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` 確認済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成・権限**：Host-only、ステートレス読み取り専用、外部通信なし。宣言権限は `tools:register` のみ。
- **詳細資料**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照してください。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

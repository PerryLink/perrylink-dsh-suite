# dsh-clinical-trial

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向け臨床試験ドキュメント事前点検プラグイン。** 人手レビュー前に GCP / CTMS 必須文書の網羅性、同意取得、日付整合性、有害事象（AE）ログ、モニタリング期限、未解決逸脱を点検します。独立コミュニティプラグインであり、**DeepSeek 公式とは無関係です**。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-clinical-trial
# またはローカルディレクトリからインストール
dsh plugin --profile <name> add ./packages/dsh-clinical-trial
```

会話から次のように呼び出します：

> `trial_check` で `./data/trial.json` の GCP 文書と AE ログを点検し、`trial_summary` で網羅率と重要度件数をまとめてください。

アンインストール：

```bash
dsh plugin --profile <name> remove dsh-clinical-trial
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `trial_check` | GCP / CTMS チェックリスト・日付・AE 整合性点検 | インライン `trial` または `trialPath` を入力；`protocol`/`icf`/`consent`/`aeLog`/`monitoring`/`deviation` 欠落、`signed: false`/`approved: false`、不正・未来日付、ICF 版日前の同意、SAE 報告欠落・逆転、期限超過モニタリング、未解決逸脱を検出 |
| `trial_summary` | 試験文書の網羅率サマリー出力 | インライン `trial` または `trialPath` を入力；揃い/欠落件数、網羅率（%）、欠落文書一覧、重要度別件数を返却 |

## 検証ルールと境界

- **構造・日付チェック**：6 種コア文書の存在、署名/承認フラグ、版・承認・来院の時系列、同意日と ICF 版日の前後関係、AE/SAE の必須項目と報告順序を確認します。
- **パスは存在確認のみ**：参照パスは記述の有無のみを確認し、外部ファイルを開いて解析することは**ありません**。
- **適用範囲**：人手レビュー前のチェックリスト事前点検専用であり、GCP 適合結論や規制監査意見では**ありません**。

## 互換性とセキュリティ

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` 確認済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成・権限**：Host-only、ステートレス読み取り専用、外部通信なし。宣言権限は `tools:register` のみ。
- **詳細資料**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照してください。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

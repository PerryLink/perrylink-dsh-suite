# dsh-clinical-pathway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けクリニカルパス検証プラグイン。** 標準パスと実績記録を比較し、完了率・手順順序・日数差異を集計し、未記入のバリアンス理由にプレースホルダーを付与します。独立コミュニティプラグインであり、**DeepSeek 公式とは無関係です**。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-clinical-pathway
# またはローカルディレクトリからインストール
dsh plugin --profile <name> add ./packages/dsh-clinical-pathway
```

会話から次のように呼び出します：

> `pathway_check` で `./data/pathway.json` と `./data/actual.json` を照合し、`pathway_variance` で日数差異を算出してください。

アンインストール：

```bash
dsh plugin --profile <name> remove dsh-clinical-pathway
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `pathway_check` | 完了率・欠落・順序矛盾の検証 | `pathway`/`pathwayPath` と `actual`/`actualPath` を入力；完了・欠落・任意欠落・想定外項目、`orderIssues`、遅延ステップ、完了率、`ok` を返却 |
| `pathway_variance` | 予定日数との差異と理由プレースホルダー集計 | `pathway`/`pathwayPath`、`actual`/`actualPath`、任意 `toleranceDays`（既定 `0`）を入力；`on-time`/`delayed`/`early`、`reasonPlaceholder`、`unexplained`、`totalDeviationDays`、`totalDelayDays` を返却 |

## 検証ルールと境界

- **判定ロジック**：必須ステップ欠落・順序矛盾・未知の `stepId` がある場合に `ok: false` を返します。遅延のみでは `ok` は `false` になりません。
- **日数差異と理由**：Day 0 を起点に予定日数を計算し、理由未記入には `reasonPlaceholder: "<variance reason not recorded>"` を付与して `unexplained` を加算します。符号付き合計 `totalDeviationDays` と正の遅延合計 `totalDelayDays` を区別します。
- **適用範囲**：管理上の記録差異チェック専用であり、臨床判断や医療助言では**ありません**。分岐パスやシフトカレンダーには非対応です。

## 互換性とセキュリティ

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` 確認済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成・権限**：Host-only、ステートレス読み取り専用、外部通信なし。宣言権限は `tools:register` のみ。
- **詳細資料**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照してください。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

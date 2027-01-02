# dsh-entity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向け軽量エンティティ名寄せ・統合プラグイン。** 氏名・メール・電話・組織を正規化し、完全一致と重み付き Jaccard 類似度で重複候補をクラスタリングし、別名付き正規エンティティへ統合します。独立コミュニティプラグインであり、**DeepSeek 公式とは無関係です**。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-entity
# またはローカルディレクトリからインストール
dsh plugin --profile <name> add ./packages/dsh-entity
```

会話から次のように呼び出します：

> `entity_resolve` で `.dsh-entity/records.json`（`threshold: 0.7`）をクラスタリングし、`entity_merge` で正規エンティティと別名を出力してください。

アンインストール：

```bash
dsh plugin --profile <name> remove dsh-entity
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `entity_resolve` | 全ペア採点による重複レコードのクラスタリング | `records`/`recordsPath`（既定 `.dsh-entity/records.json`）・任意 `threshold`（既定 `0.7`）；`clusters` と一致リンクを返却 |
| `entity_merge` | 各クラスタを別名付き正規エンティティに統合 | `clusters` とレコード群を入力；正規エンティティ・別名・未一致 ID を返却 |

## 照合ルールと境界

- **スコアと推移統合**：メール一致 ≥ `0.95`、電話一致 `0.85`、正規化氏名一致 `0.80`。それ以外は氏名（`0.7`）・組織（`0.2`）・メールローカル部（`0.1`）の重み付き Jaccard で計算し、閾値以上を推移的に統合します。
- **既定入力**：配列または `{ "records": [...] }` 形式の `.dsh-entity/records.json` を読み込み、元データは変更しません。
- **適用範囲**：決定的な字句照合のみであり、編集距離・ピンイン/翻字・愛称・国番号等価には非対応です。全ペア比較のため小規模データ向けであり、統合前にクラスタを人手確認してください。

## 互換性とセキュリティ

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` 確認済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成・権限**：Host-only、ステートレス読み取り専用、外部通信なし。宣言権限は `tools:register` のみ。
- **詳細資料**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照してください。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

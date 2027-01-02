# dsh-data-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向け JSON データ契約検証・差分比較プラグイン。** フィールド規則に従って JSON オブジェクトや配列を検証し、リリース前に 2 つの契約バージョンの差分を比較します。独立コミュニティプラグインであり、**DeepSeek 公式とは無関係です**。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-data-contract
# またはローカルディレクトリからインストール
dsh plugin --profile <name> add ./packages/dsh-data-contract
```

会話から次のように呼び出します：

> `contract_validate` で `./data/users.json` を `.dsh-data-contract/contract.json` に対して検証し、`contract_diff` で `v1.json` と `v2.json` の差分を確認してください。

アンインストール：

```bash
dsh plugin --profile <name> remove dsh-data-contract
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `contract_validate` | フィールド契約で JSON オブジェクト/配列を検証 | `data`/`dataPath` と `contract`/`contractPath`（既定 `.dsh-data-contract/contract.json`）；`findings` とカテゴリ集計を返却 |
| `contract_diff` | 2 つの契約バージョンの差分を比較 | `a`/`aPath` と `b`/`bPath`；追加・削除・変更フィールド一覧を返却 |

## 検証ルールと境界

- **対応制約**：`integer`/`number`/`string`/`boolean`、`required`、`min`/`max`、`pattern`、`enum` に対応します。必須項目の欠落・`null`・空文字は `missing` として報告されます。
- **既定パス**：既定の契約ファイルは `.dsh-data-contract/contract.json` で、状態ファイルの書き込みは行いません。
- **適用範囲**：トップレベル項目のみ検証します。ネスト契約・JSON Schema・型変換・一意性・項目間ルール・自動修復は非対応であり、未定義項目は無視されます。

## 互換性とセキュリティ

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` 確認済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成・権限**：Host-only、ステートレス読み取り専用、外部通信なし。宣言権限は `tools:register` のみ。
- **詳細資料**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照してください。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

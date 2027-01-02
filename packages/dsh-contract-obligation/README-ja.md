# dsh-contract-obligation

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向け契約義務抽出・期限台帳プラグイン。** 契約テキストから義務条項と期限を抽出し、担当当事者と期日（`dueAt`）を推定してローカル JSON 台帳で期限管理します。独立コミュニティプラグインであり、**DeepSeek 公式とは無関係です**。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-contract-obligation
# またはローカルディレクトリからインストール
dsh plugin --profile <name> add ./packages/dsh-contract-obligation
```

会話から次のように呼び出します：

> `obligation_extract` で `./contracts/vendor.txt` の義務条項を抽出し、`obligation_ledger`（`add` / `due`）で登録と 14 日以内の期限確認を行ってください。

アンインストール：

```bash
dsh plugin --profile <name> remove dsh-contract-obligation
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `obligation_extract` | 契約義務・期限条項の読み取り専用抽出 | `text` または `textPath` を入力；各条項の `party`・`obligation`・`deadline`・`clause`・1 始まりの `line` を返却 |
| `obligation_ledger` | ローカル JSON 台帳への登録・一覧・期限抽出 | `action`（`add`/`list`/`due`）、任意 `ledgerPath`；`add` は重複除外、`due` は `days`（既定 `14`）以内の未完了・期限超過項目を `daysLeft` 順で返却 |

## ルール・状態ファイル・境界

- **抽出と台帳**：中英語の義務表現と相対/絶対日付を正規表現で検出し、既定の `.dsh-contract/ledger.json` に保存します（初回 `add` 時に作成、`ledgerPath` で変更可能）。
- **解析の限界**：言い換え表現の見落としや非義務文の誤検出が起こり得ます。当事者は最初に出現した名称を採用し、相対期限は登録時基準で営業日を暦日として計算します。
- **適用範囲**：`due` は読み取り時フィルタのみで通知は行いません。PDF/DOCX/OCR・署名検証には非対応であり、法的助言では**ありません**。

## 互換性とセキュリティ

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` 確認済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成・権限**：Host-only、外部通信なし。宣言権限は `tools:register`・`fs:read`・`fs:write`。
- **詳細資料**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照してください。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

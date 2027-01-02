# dsh-compliance-evidence

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けコンプライアンス証跡整理プラグイン。** ローカルの `*.jsonl` 監査ログを SOC 2・ISO 27001・MLPS 統制項目へマッピングし、SHA-256 ハッシュ付き証跡パックとギャップ一覧を生成します。独立コミュニティプラグインであり、**DeepSeek 公式とは無関係です**。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-compliance-evidence
# またはローカルディレクトリからインストール
dsh plugin --profile <name> add ./packages/dsh-compliance-evidence
```

会話から次のように呼び出します：

> `evidence_collect` で `./audit-logs` から SHA-256 ハッシュ付き証跡パックを作成し、`evidence_gaps` で充足・不足統制を確認してください。

アンインストール：

```bash
dsh plugin --profile <name> remove dsh-compliance-evidence
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `evidence_collect` | `*.jsonl` を走査しハッシュ付き証跡パックを作成 | `evidenceDir`、任意 `controlsPath`・`outputPath` を入力；`type`/`action`/`evidenceType`/`types` を SOC 2 / ISO 27001 / MLPS の 8 例示統制へ対応付け、各レコード SHA-256 付き `items`・パック `sha256`・件数・`gaps`・`markdown` を返却 |
| `evidence_gaps` | 証跡パックの統制充足ギャップを抽出 | `evidencePath` と任意 `controlsPath` を入力；充足・部分充足・欠落統制を返却 |

## ルール・状態ファイル・境界

- **統制定義と書き込み**：既定のカスタム統制ファイル候補は `.dsh-compliance-evidence/controls.json` です。`outputPath` 未指定時はローカルへの書き込みを行いません。
- **例示統制**：同梱の 8 件は全 `evidenceTypes` 必須の例示であり、実監査では自社統制マトリクスに置き換えてください。
- **適用範囲**：証跡整理専用であり、認証判定や監査意見では**ありません**。電子署名・タイムスタンプ局（TSA）・保管期限強制は非対応です。

## 互換性とセキュリティ

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` 確認済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成・権限**：Host-only、外部通信なし。宣言権限は `tools:register`・`fs:read`・`fs:write`。
- **詳細資料**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照してください。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

# dsh-agent-passport

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けエージェント ID 台帳・認可監査プラグイン。** エージェントごとにスコープ、ツール許可リスト（`*` や `db_*` などのワイルドカード対応）、有効期限を登録し、認可チェック結果を JSONL 監査ログに記録します。独立コミュニティプラグイン（**DeepSeek 公式とは無関係**）。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-agent-passport
# ローカルチェックアウトから導入する場合
dsh plugin --profile <name> add ./packages/dsh-agent-passport
```

会話で ID を登録・検証します：

> `identity_bind` で `analyst-bot` に読み取り専用スコープと `db_*` 許可リストを登録し、`identity_check` で `db_query` の認可を確認してください。

プラグインの削除：

```bash
dsh plugin --profile <name> remove dsh-agent-passport
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `identity_bind` | エージェント ID の登録・更新 | エージェント ID、スコープ、許可リスト（`*`, `db_*`）、有効期限を登録 |
| `identity_check` | ツール呼び出しの認可チェック | `allow` / `deny` / `expired` を返し監査ログへ追記 |
| `identity_list` | 登録済み ID の一覧取得 | 台帳内のエージェント一覧と状態要約を返却 |

## 状態ファイルと境界

- **ローカル永続化**：ID 台帳は `.dsh-identity/registry.json`、監査ログは `.dsh-identity/audit.jsonl` に保存します。
- **ワイルドカード一致**：`*` および前後方一致（`db_*` など）に対応し、期限切れは自動的に `expired` と判定します。
- **適用範囲**：**助言的**な認可チェック専用であり、暗号化・電子署名・ハッシュチェーンは提供せず、ローカルシステム時刻を信頼します。

## 互換性とセキュリティ境界

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.1-alpha.1` 検証済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成と権限**：純 Host-only、外部通信なし、`.dsh-identity/` 読み書きのため `tools:register`・`fs:read`・`fs:write` を明示宣言。
- **詳細ドキュメント**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

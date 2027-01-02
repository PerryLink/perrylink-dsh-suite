# dsh-egress

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けドメイン・HTTP メソッド送信ポリシー＆JSONL 監査プラグイン。** ワークスペースポリシーに対して URL と HTTP メソッドを評価し `allow | deny | ask` を返却するとともに、ローカル JSONL 監査ログへ記録します。ネットワークプロキシではなくポリシー判定ツールです。独立コミュニティプラグインであり、**DeepSeek 公式とは無関係です**。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-egress
# またはローカルディレクトリからインストール
dsh plugin --profile <name> add ./packages/dsh-egress
```

会話から次のように呼び出します：

> `egress_check` で URL と HTTP メソッドを `.dsh-egress/policy.json` に対して評価し、`egress_audit` で最近の判定と主要ホストを集計してください。

アンインストール：

```bash
dsh plugin --profile <name> remove dsh-egress
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `egress_check` | ワークスペースポリシーで `{ url, method }` を判定 | `{ url, method }`・任意 `dryRun`；`allow`/`deny`/`ask` と一致ルール ID を返却し、`dryRun` でなければ監査レコードを追記 |
| `egress_audit` | ローカル送信監査ログを集計 | `.dsh-egress/audit.jsonl` を読み込み、アクション別件数・上位ホスト・メソッド・直近判定を返却 |

## ポリシー・状態ファイル・境界

- **優先順位**：`deny` > `ask` > `allow` > `default` の順に判定します。`*.example.org` は `example.org` と全サブドメインに一致します。
- **状態ファイル**：`.dsh-egress/policy.json` と `.dsh-egress/audit.jsonl`。
- **適用範囲**：シェル子プロセス通信・DNS・モデル API 通信は**傍受しません**。強制するには取得前にエージェントまたはラッパーから `egress_check` を呼び出す必要があります。

## 互換性とセキュリティ

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` 確認済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成・権限**：Host-only、外部通信なし。宣言権限は `tools:register`・`fs:read`・`fs:write`。
- **詳細資料**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照してください。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

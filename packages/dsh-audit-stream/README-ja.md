# dsh-audit-stream

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けハッシュチェーン監査ストリームプラグイン。** 追記専用の SHA-256 ハッシュチェーン JSONL に操作イベントを記録し、整合性検証・末尾取得・JSONL / 簡易 CEF 出力に対応します。独立コミュニティプラグイン（**DeepSeek 公式とは無関係**）。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-audit-stream
# ローカルチェックアウトから導入する場合
dsh plugin --profile <name> add ./packages/dsh-audit-stream
```

会話で監査ログを記録・検証します：

> `audit_append` でデプロイ承認イベントを追記し、`audit_tail` で直近 5 件の読み取りとハッシュチェーン検証を行ってください。

プラグインの削除：

```bash
dsh plugin --profile <name> remove dsh-audit-stream
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `audit_append` | SHA-256 ハッシュチェーン記録の追記 | 前行 `prevHash`（先頭は 64 個の 0）と連結してイベントを追記 |
| `audit_tail` | 末尾取得とチェーン検証 | 直近 N 件とハッシュチェーン検証結果を返却 |
| `audit_export` | 監査ストリーム出力 | JSONL または簡易 CEF 形式でエクスポート |

## 保存形式と境界

- **既定パス**：`.dsh-audit/stream.jsonl`（`streamPath` で変更可能）。
- **改ざん検知（Tamper-evident）**：各行に SHA-256 と前行ハッシュを含め、過去行の改変を検知可能にします。
- **適用範囲**：改ざん**検知可能**であり改ざん不能ではありません。電子署名・外部アンカリング・ファイルロックは含まず、末尾削除はローカル単体では検知できません。

## 互換性とセキュリティ境界

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.1-alpha.1` 検証済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成と権限**：純 Host-only、外部通信なし、`.dsh-audit/` 用に `tools:register`・`fs:read`・`fs:write` を明示宣言。
- **詳細ドキュメント**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

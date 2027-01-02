# dsh-data-repro

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けデータ・コード再現性マニフェストプラグイン。** 分析入力ファイルごとの SHA-256・実行環境・コマンドをマニフェストに固定し、欠落・改変・追加ファイルのドリフトを検証します。独立コミュニティプラグインであり、**DeepSeek 公式とは無関係です**。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-data-repro
# またはローカルディレクトリからインストール
dsh plugin --profile <name> add ./packages/dsh-data-repro
```

会話から次のように呼び出します：

> `repro_pack` で `./analysis` の SHA-256 マニフェストを作成し、公開前に `repro_check` で欠落・変更・余剰ファイルを検証してください。

アンインストール：

```bash
dsh plugin --profile <name> remove dsh-data-repro
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `repro_pack` | ディレクトリまたは指定ファイル群からハッシュ付きマニフェスト作成 | `dir`（または `files`）、任意のマニフェスト出力先；ファイル別 SHA-256 入り `{ files, env, commands }` と任意 Markdown レポートを出力 |
| `repro_check` | マニフェストと現在ディレクトリを比較 | `manifestPath` またはインライン `manifest`；`missing`・`changed`・`extra` と厳密な `ok` を返却 |

## マニフェスト・状態ファイル・境界

- **走査規則**：相対パスをソートし `/` 区切りで記録します。`.git`・`node_modules`・`.dsh-*` を除外し、`maxFiles`（既定 `5000`）で停止して `truncated` を報告します。
- **状態ファイル**：既定の出力先は `.dsh-repro/manifest.json`（パラメータで変更可）。
- **適用範囲**：入力整合性チェック専用であり完全な再現性証明では**ありません**。OS パッケージ・コンテナ・DB スナップショット・乱数シードは記録せずコマンドも実行しません。`extra` は厳密判定のため生成物は `dir` または `files` で除外してください。

## 互換性とセキュリティ

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` 確認済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成・権限**：Host-only、外部通信なし。宣言権限は `tools:register`・`fs:read`・`fs:write`。
- **詳細資料**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照してください。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

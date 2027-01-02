# dsh-audit-workpaper

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向け監査調書プラグイン。** 勘定科目・サンプル・証憑・結論をローカル保存し、網羅性・相互参照・重要性（`material` / `materiality`）カバレッジを検証して Markdown / CSV 出力します。独立コミュニティプラグイン（**DeepSeek 公式とは無関係**）。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-audit-workpaper
# ローカルチェックアウトから導入する場合
dsh plugin --profile <name> add ./packages/dsh-audit-workpaper
```

会話で調書を作成・検証します：

> `workpaper_create` で売掛金調書とサンプル・証憑を登録し、`workpaper_check` で相互参照と重要性カバレッジを確認してください。

プラグインの削除：

```bash
dsh plugin --profile <name> remove dsh-audit-workpaper
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `workpaper_create` | 監査調書の作成・保存 | 科目・サンプル・証憑・結論をローカルに保存 |
| `workpaper_check` | 網羅性とカバレッジ検証 | 必須項目・相互参照・`material` / `materiality` カバレッジを検査 |
| `workpaper_export` | 調書のエクスポート | `.dsh-audit-wp/exports/` へ Markdown または CSV を出力 |

## 保存形式と境界

- **ローカル保存**：調書は `.dsh-audit-wp/workpapers.json`、出力は `.dsh-audit-wp/exports/` に保存されます。
- **構造化検証**：項目漏れ、未参照証憑、重要性カバレッジ不足を自動検出します。
- **適用範囲**：構造化チェックリスト補助専用であり、法定の監査意見を構成しません。ローカル JSON 保存にファイルロックはありません。

## 互換性とセキュリティ境界

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.1-alpha.1` 検証済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成と権限**：純 Host-only、外部通信なし、`.dsh-audit-wp/` 用に `tools:register`・`fs:read`・`fs:write` を明示宣言。
- **詳細ドキュメント**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

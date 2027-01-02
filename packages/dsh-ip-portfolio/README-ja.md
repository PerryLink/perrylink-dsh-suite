# dsh-ip-portfolio

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

特許・商標・著作権をローカル JSON で管理し、欠損・日付整合・更新期限の点検と Markdown / CSV 出力を行う DSH プラグイン。

> **非公式・非提携の表明**：`dsh-ip-portfolio` は PerryLink が独自に保守するコミュニティプラグインであり、DSH 公式プロジェクトとの公式な提携・承認関係はありません。

## 主な機能

- **資産登録（`ip_add`）**：`patent`／`trademark`／`copyright` を追加します。`id` 省略時は自動生成、重複時は接尾辞を付与し、`status` は `draft`/`pending`/`active`（既定）/`expired`/`abandoned`/`renewed` に対応します。
- **完全性・更新期限チェック（`ip_check`）**：欠損フィールド、無効な日付、日付順序の矛盾、期限切れ、設定ウィンドウ内の更新予定、更新日未設定を検出します。
- **レポート出力（`ip_report`）**：ポートフォリオを Markdown または CSV として整形し、`outPath` 指定時のみファイルへ保存します。
- **平文 JSON 台帳**：既定パスは `.dsh-ip/portfolio.json`（`portfolioPath` で変更可能）。

## インストール

```bash
dsh plugin --profile <name> add dsh-ip-portfolio
```

モノレポローカルパスから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-ip-portfolio
```

## 提供ツールと状態ファイル

- **`ip_add` / `ip_check` / `ip_report`**：`.dsh-ip/portfolio.json` を読み書きし、任意で `outPath` へ Markdown／CSV を書き出します。

## 動作要件と権限

- **DSH バージョン**：`>=0.3.0-rc.4 <0.5.0-0`（検証済み：`0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージバージョン**：`0.1.3`
- **権限**：`tools:register`、`fs:read`、`fs:write`

## 適用境界とライセンス

台帳管理・期限リマインダー補助専用であり法的助言ではありません。公的登録簿の照会・権利確認・更新手続は行わないため、各期限は必ず所管官庁の公式記録で確認してください。ライセンスは Apache-2.0 です。

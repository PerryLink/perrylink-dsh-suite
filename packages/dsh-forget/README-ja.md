# dsh-forget

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH 向けのローカルデータ保持・忘却ルール実行ツール（JSON / JSONL レコードの一括削除・マスク計画と適用）。

> **非公式・非提携の表明**：`dsh-forget` は PerryLink が独自に保守するコミュニティプラグインであり、DSH 公式プロジェクトとの公式な提携・承認関係はありません。

## 主な機能

- **忘却計画の試算（`forget_plan`）**：読み取り専用でルールを評価し、各レコードの判定（`delete` / `redact` / `keep`）、件数集計、`ageDays`、一致したルール ID を返却します。
- **安全な適用とドライラン（`forget_apply`）**：既定で `dryRun: true` で動作します。`dryRun: false` の場合のみ既定の `.dsh-forget/records.applied.json` へ書き出し、元ファイルへの上書きは拒否します。
- **先頭一致のルール評価**：最初に一致したルールを採用し、`keep` ルールで特定レコードを除外できます。`match.type` は文字列・配列・省略に対応し、`olderThanDays` は `now` 基準で `>=` 比較を行います（解析不能なタイムスタンプは不一致、`ageDays: -1`）。
- **メタデータ保持マスク**：`redact` は `id`、`type`、タイムスタンプ、`tags`、`tenant` を保持し、その他のフィールドを `[REDACTED]` に置換した上で `redactedFields` を記録します。

## インストール

```bash
dsh plugin --profile <name> add dsh-forget
```

モノレポローカルパスから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-forget
```

## 提供ツールと入出力

- **`forget_plan`**：JSON 配列、`{ "records": [...] }`、単一オブジェクト、または JSONL を読み込み、削除・マスク・保持の計画レポートを生成します。
- **`forget_apply`**：ルールを適用した出力を生成します。既定状態ファイルは `.dsh-forget/rules.json`、`.dsh-forget/records.json`、`.dsh-forget/records.applied.json` です。

## 動作要件と権限

- **DSH バージョン**：`>=0.3.0-rc.4 <0.5.0-0`（検証済み：`0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージバージョン**：`0.1.2`
- **権限**：`tools:register`、`fs:read`、`fs:write`

## 適用境界とライセンス

本プラグインは構造化レコードの変換・マスク支援ツールであり、バックアップ・スナップショット・ログを含めた完全消去や法的コンプライアンスを保証するものではありません。ライセンスは Apache-2.0 です。

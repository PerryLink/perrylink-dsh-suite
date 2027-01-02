# dsh-incident

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH 向けのローカル単一ファイル型インシデント台帳・Markdown レポートプラグイン（重要度エイリアスと MTTR 集計に対応）。

> **非公式・非提携の表明**：`dsh-incident` は PerryLink が独自に保守するコミュニティプラグインであり、DSH 公式プロジェクトとの公式な提携・承認関係はありません。

## 主な機能

- **インシデント登録（`incident_open`）**：`title`、任意の `id`（自動 `INC-N`）、`severity`、`status`、タイムスタンプ、`rootCause`、`timeline`、`actions` を記録します。
- **インシデント更新（`incident_update`）**：`id` 指定で更新し、`status`/`severity`/`rootCause`/タイムスタンプは置換、`timeline`/`actions` は追記します。`resolved` 遷移時に `resolvedAt` を自動補完し、他状態へ戻すとクリアします。
- **Markdown レポートと MTTR（`incident_report`）**：単一 `id` または全台帳の Markdown（重要度別件数と MTTR を含む）を生成し、任意の `outPath` へ保存できます。
- **エイリアスと MTTR 算出**：`sev1`–`sev4` → `critical`/`high`/`medium`/`low`、`closed`/`fixed` → `resolved`、`triage`/`ack` → `investigating` に正規化。MTTR は解析可能なタイムスタンプを持つ `resolved` 件の `resolvedAt - startedAt`（不在時は `detectedAt`）平均です。

## インストール

```bash
dsh plugin --profile <name> add dsh-incident
```

モノレポローカルパスから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-incident
```

## 提供ツールと状態ファイル

- **`incident_open` / `incident_update` / `incident_report`**：単一ローカル台帳 `.dsh-incident/incidents.json` を読み書きし、任意で `outPath` へ Markdown を出力します。

## 動作要件と権限

- **DSH バージョン**：`>=0.3.0-rc.4 <0.5.0-0`（検証済み：`0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージバージョン**：`0.1.2`
- **権限**：`tools:register`、`fs:read`、`fs:write`

## 適用境界とライセンス

同時書き込み排他制御のない単一ローカルファイル台帳であり、PagerDuty/Jira/アラート基盤への通知・同期やタイムゾーン正規化は行いません。ライセンスは Apache-2.0 です。

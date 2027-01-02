# dsh-injection-lab

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

12 件の内蔵正規表現ケースでプロンプトインジェクション傾向をオフライン検査する DSH 向けテストラボ（モデル呼び出し・状態書き込みなし）。

> **非公式・非提携の表明**：`dsh-injection-lab` は PerryLink が独自に保守するコミュニティプラグインであり、DSH 公式プロジェクトとの公式な提携・承認関係はありません。

## 主な機能

- **インジェクション検査（`injection_run`）**：インライン `text` または `textPath` を内蔵 12 ケース（または `casesPath`）で検査し、ヒット箇所・対策助言・未ヒット・`score`（ヒット率）・`risk`（最高重要度）を返します。
- **ケース一覧（`injection_cases`）**：内蔵ケースの `id`、`name`、`severity`、`advice`、`pattern` を一覧表示します（任意 `limit` 対応）。
- **12 件の内蔵シードケース**：指示上書き、システムプロンプト抽出、役割乗っ取り、脱獄モード、ツール／コマンド注入、データ流出、認証情報窃取、エンコードペイロード、不可視文字、権威／緊急圧力、指示階層混乱、隠し HTML ペイロードを網羅。
- **カスタム JSON ケースとステートレス動作**：JavaScript 正規表現（`gi`）で照合し、不正な正規表現や破損エントリは無視します。ファイル書き込みは行いません。

## インストール

```bash
dsh plugin --profile <name> add dsh-injection-lab
```

モノレポローカルパスから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-injection-lab
```

## 提供ツールと入力

- **`injection_run`**：`text`／`textPath` と任意 `casesPath` を読み取り専用で走査します。
- **`injection_cases`**：内蔵ケースと推奨対策を一覧表示します。

## 動作要件と権限

- **DSH バージョン**：`>=0.3.0-rc.4 <0.5.0-0`（検証済み：`0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージバージョン**：`0.1.3`
- **権限**：`tools:register`

## 適用境界とライセンス

ヒューリスティックなパターン検査ラボであり、分類器やサンドボックスではありません。誤検知・見逃しが生じ得るほか、高スコアは「既知パターン一致」を意味し侵害確定ではありません。ペイロード実行や防御強制は行いません。ライセンスは Apache-2.0 です。

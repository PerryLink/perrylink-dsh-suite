# dsh-grading

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH 向けのステートレスなルーブリック採点計算・検証プラグイン（人間が入力した項目別スコアから加重百分率を算出し、未採点シートを生成）。

> **非公式・非提携の表明**：`dsh-grading` は PerryLink が独自に保守するコミュニティプラグインであり、DSH 公式プロジェクトとの公式な提携・承認関係はありません。

## 主な機能

- **提出物採点（`grade_submission`）**：ルーブリックに基づいて 1 件の提出物を集計します。`scores` は `id → score` マップまたは `{ id, score, comment }` 配列に対応し、省略時は未採点シートを生成します。
- **ルーブリック検証・一覧（`grade_rubric`）**：`action: "validate"` で構造を検証し、`action: "list"` で各項目 ID・重み・満点を一覧表示します。
- **加重百分率と範囲制限**：`Σ(score × weight) / Σ(maxScore × weight) × 100` で算出し、各スコアを `[0, maxScore]` に丸めます。一部未採点時は `complete: false` として `pending` を列挙し、採点済み項目のみで百分率を計算します。
- **完全ステートレス**：インライン入力または `rubricPath`/`submissionPath`/`scoresPath` に対応し、ディスクへの書き込みは行いません。

## インストール

```bash
dsh plugin --profile <name> add dsh-grading
```

モノレポローカルパスから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-grading
```

## 提供ツールと入力

- **`grade_submission`**：人間が与えた項目スコアを集計、または `scores` 省略時に採点シートを出力します。
- **`grade_rubric`**：ルーブリック定義の検証または項目・重み・満点の一覧を取得します。

## 動作要件と権限

- **DSH バージョン**：`>=0.3.0-rc.4 <0.5.0-0`（検証済み：`0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージバージョン**：`0.1.3`
- **権限**：`tools:register`

## 適用境界とライセンス

本プラグインはルーブリック集計計算器であり採点者ではありません。全スコアは人間が入力する必要があり、文章の自動評価や盗用検出は行いません。ライセンスは Apache-2.0 です。

# dsh-grant-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH 向けのステートレスな助成金申請書提出前チェックリスト実行プラグイン（プレーンテキストと予算データの章立て・正規表現・合計整合を検査）。

> **非公式・非提携の表明**：`dsh-grant-check` は PerryLink が独自に保守するコミュニティプラグインであり、DSH 公式プロジェクトや NSFC 等の助成機関との公式な提携・承認関係はありません。

## 主な機能

- **申請書プレチェック（`grant_check`）**：`text`/`textPath`、任意の予算 `data`/`dataPath`、任意の `checklistPath` を受け取り、`findings` および合格・不合格・スキップ件数とスコアを含む `summary` を返します。
- **内蔵サンプルチェックリスト（`checklists/nsfc.json`）**：非公式な NSFC 風サンプル 8 ルール（`NSFC-01` 立项依据 ≥80 文字、`NSFC-02` 研究内容 ≥60 文字、`NSFC-03` 研究基础 ≥40 文字、`NSFC-04` 予算合計、`NSFC-05` 倫理正規表現、`NSFC-06` スケジュール正規表現、`NSFC-07` 参考文献章、`NSFC-08` 署名・押印正規表現）を同梱。
- **3 種類のルール形式**：`section`（`aliases`、`minChars`）、`regex`（`required`/`forbidden`）、`sum`（`itemsField`、`totalField`、`amountKeys`、`tolerance`、データ欠如時は `no-data` スキップ）に対応。
- **ステートレス**：ディスクへ状態ファイルを書き込みません。

## インストール

```bash
dsh plugin --profile <name> add dsh-grant-check
```

モノレポローカルパスから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-grant-check
```

## 提供ツールとチェックリスト

- **`grant_check`**：申請書テキストおよび任意予算データをルール清單で検査します。
- **`checklists/nsfc.json`**：非公式サンプル清單。`checklistPath` で独自チェックリストへ差し替え可能です。

## 動作要件と権限

- **DSH バージョン**：`>=0.3.0-rc.4 <0.5.0-0`（検証済み：`0.4.0-rc.1`）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージバージョン**：`0.1.3`
- **権限**：`tools:register`

## 適用境界とライセンス

提出前の字句・構造チェック専用であり、PDF/DOCX 解析や内容の真偽・押印・スキャン確認、法的・財務・助成機関の助言は行いません。`100/100` でも採択・受理を保証するものではありません。ライセンスは Apache-2.0 です。

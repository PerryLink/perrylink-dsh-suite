# dsh-vuln-scan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH（DeepSeek Shell）向けの完全オフライン・読み取り専用依存脆弱性マッチャープラグインです。ローカルのアドバイザリ DB と明示指定された依存一覧を照合し、深刻度別に集計します。

> **独立性に関する注記**：本プラグインは PerryLink が保守する独立したコミュニティプロジェクトであり、DeepSeek および DSH 公式チームとは関係ありません。

## 主な機能

- **オフラインスキャン（`vuln_scan`）**：インライン `deps` または `depsPath` を `.dsh-vuln/advisories.json`（または `dbPath`）と照合し、検出結果、深刻度別件数、最高深刻度、該当件数上位パッケージを返します。
- **アドバイザリ一覧（`vuln_db`）**：ローカル DB のエントリを一覧表示し、パッケージ名完全一致フィルタと `limit` をサポートします。
- **柔軟な入力とバージョン比較**：`[{ name, version }]`、`["name@version"]`、`package.json` 形式の `{ dependencies, devDependencies, optionalDependencies }`、単純な名前対バージョンマップを受け付けます。比較式は `*`、完全一致、`<=`、`>=`、`<`、`>`、`=`（数値セグメント比較）に対応します。

## インストールと設定

```bash
dsh plugin --profile <name> add dsh-vuln-scan
# またはローカルの monorepo クローンから導入
dsh plugin --profile <name> add ./packages/dsh-vuln-scan
```

権限：`tools:register`。互換性：DSH `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で検証済み）、Node.js `^24.22.3 || >=26.13.1`。

## 使用例

```json
{
  "tool": "vuln_scan",
  "arguments": {
    "depsPath": "package.json",
    "dbPath": ".dsh-vuln/advisories.json"
  }
}
```

事前に `vuln_db` で登録済みルールを確認してから `vuln_scan` でオフライン照合を実行できます。

## 入力と境界

- **読み取り専用の任意 DB**：既定で `.dsh-vuln/advisories.json` を読み込みます（不在時は空 DB 扱い・0 件・エラーなし）。ファイル書き込みは行いません。
- **境界**：完全オフラインであり OSV や npm フィードは取得しません。`~`、`^`、`||` や npm 範囲記法、推移的依存、ロックファイル、peer 依存、エイリアスは解析せず、アドバイザリの正確性も検証しません。`npm audit` や OSV-Scanner の代替ではありません。

## ドキュメントとライセンス

- 技術詳細：`docs/DETAIL.md`
- マーケット資料：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- ライセンス：Apache-2.0

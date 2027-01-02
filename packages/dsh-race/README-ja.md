# dsh-race

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> マルチモデル比較評価（Model Race）のための読み取り専用プランニングおよび重み付きルーブリック採点プラグイン。PerryLink コミュニティ製のサードパーティプラグインであり、DSH 公式プロジェクトとは無関係です。

- **バージョン**: `0.1.3`
- **互換性**: DSH `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で検証済み）、Node.js `^24.22.3 || >=26.13.1`
- **権限**: `tools:register`
- **ライセンス**: Apache-2.0

## このプラグインが必要な理由

複数モデルの横並び評価を行う前には「モデル × プロンプト」の実行数と抽象コストの見積もりが必要であり、実行後には統一された重み付き評価基準で勝者と点差を確定させる必要があります。`dsh-race` は計画展開と採点計算を読み取り専用のローカルツールとして切り出します。

## 主な機能とツール

| ツール | 用途 | 主な入力と出力 |
| --- | --- | --- |
| `race_plan` | レース定義をモデル × プロンプト実行一覧へ展開しコストを集計 | インライン `race` または `path`（既定 `.dsh-race/races.json`）を受け取り、`prompts` 省略時は `task` を使用；実行ごとのコスト、総コスト見積もり、最安モデル、最高品質モデルを返却 |
| `race_score` | 重み付きルーブリックに基づき各モデルを採点・順位付け | `{ model, scores }` 配列と `{ criteria }` または `{ weights, max }` を受け取り、`0..max` にクランプ、欠損・非数値は `0` 扱い、同点は低 `cost`→モデル名順で決定；`winner`、`gap`、`ties`、欠損モデルを返却 |

## インストールと有効化

```bash
dsh plugin --profile <name> add dsh-race
```

ローカルの monorepo ディレクトリから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-race
```

## クイックスタートと設定

1. **実行計画の生成**：`.dsh-race/races.json`（または `path` / インライン `race`）を用意し、`race_plan` で実行マトリクスと総コストを確認します。
2. **重み付き採点**：評価後に `race_score` へスコアとルーブリックを渡し、勝者・点差・同点・未採点モデルを算出します。

既定で `.dsh-race/races.json` を読み取り専用で参照し、ディスク書き込みは一切行いません。

## 境界・安全性・ドキュメント

- **計画と採点専用**：モデルルーターではありません。モデル API 呼び出し、プロンプト実行、レイテンシ計測、回答の正誤検証は行いません。
- **抽象コスト単位**：`cost` は呼び出し側が定義する抽象単位であり、外部ベンダーのリアルタイム料金ではありません。
- **詳細ドキュメント**：[docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md)、[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) を参照してください。

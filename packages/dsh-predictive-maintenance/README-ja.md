# dsh-predictive-maintenance

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 設備資産スナップショットからヒューリスティックな予知保全リスクスコアと保守計画を生成するプラグイン。PerryLink コミュニティ製のサードパーティプラグインであり、DSH 公式プロジェクトとは無関係です。

- **バージョン**: `0.1.2`
- **互換性**: DSH `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で検証済み）、Node.js `^24.22.3 || >=26.13.1`
- **権限**: `tools:register`
- **ライセンス**: Apache-2.0

## このプラグインが必要な理由

稼働時間・サイクル数・温度・振動・前回点検からの経過日数といった現場の設備指標を素早く優先順位付けしたい場面でも、大掛かりなセンサー連携やクラウド基盤なしに整理できます。`dsh-predictive-maintenance` は設定可能なしきい値重みにより、単一または複数設備のスナップショットから 0–100 のリスクスコア、重大度レベル、期間内の保全計画をオフラインで算出します。

## 主な機能とツール

| ツール | 用途 | 主な入力と出力 |
| --- | --- | --- |
| `maintenance_score` | 単一設備スナップショットのリスクを評価 | `asset` または `assetPath` と任意の `thresholds` を受け取り、`id`、`score`（0–100）、`level`（`low`/`moderate`/`high`/`critical`）、`reasons`、`missing`、`summary` を返却 |
| `maintenance_plan` | 複数設備の期間内保守スケジュールを作成 | `assets` または `assetsPath` と任意の `horizonDays`（既定 `30`）を受け取り、期限内の `items`、`warnings`、`deferred`（期間外）や `incomplete` を含む `summary` を返却 |

既定の任意指標と重み（欠損項目はリスク加算せず `incomplete` に計上）：`runtimeHours`（重み 25、警告 6000 / 重大 9000）、`cycles`（重み 20、400000 / 600000）、`temperatureC`（重み 15、70 / 90）、`vibrationMm`（重み 25、3.5 / 6）、`lastServiceDays`（重み 15、120 / 180）。レベル：`low`（<20）、`moderate`（<45）、`high`（<70）、`critical`（≥70）。期限区分：即時（0日、≥70）、緊急（7日、≥45）、計画（30日、≥20）、経過観察（90日、>0）、監視のみ（0）。

## インストールと有効化

```bash
dsh plugin --profile <name> add dsh-predictive-maintenance
```

ローカルの monorepo ディレクトリから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-predictive-maintenance
```

## クイックスタートと設定

1. **単一設備の評価**：`maintenance_score` に `asset`（または `assetPath`）を渡し、必要に応じて `thresholds` でしきい値を上書きします。
2. **一括保守計画の作成**：`maintenance_plan` に `assets`（または `assetsPath`）と `horizonDays`（既定 `30`）を渡し、対象期間の `items`、`warnings`、`deferred` 集計を確認します。

グローバル設定ファイルは不要で、ローカルへの状態書き込みも行いません。

## 境界・安全性・ドキュメント

- **ヒューリスティックなしきい値評価のみ**：学習済み機械学習モデルではなく、時系列解析・残存耐用寿命（RUL）推定・OEM 安全基準の代替は行いません。
- **完全オフライン・ステートレス**：センサー、ヒストリアン、PLC、SCADA、MES やネットワークには接続せず、ディスクへの状態保存も行いません。
- **詳細ドキュメント**：[docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md)、[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) を参照してください。

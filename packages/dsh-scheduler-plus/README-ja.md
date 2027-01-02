# dsh-scheduler-plus

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 公式 DSH `schedule` ツールの外側に重ねるインターバルジョブ台帳プラグイン。依存関係・リトライ・2 段階ディスパッチ追跡を提供します。PerryLink コミュニティ製のサードパーティプラグインであり、DSH 公式プロジェクトとは無関係です。

- **バージョン**: `0.1.3`
- **互換性**: DSH `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で検証済み）、Node.js `^24.22.3 || >=26.13.1`
- **権限**: `tools:register`、`fs:read`、`fs:write`
- **ライセンス**: Apache-2.0

## このプラグインが必要な理由

公式 `schedule` はリマインダーやプロンプト実行に適していますが、データ更新やレポート作成の連鎖パイプラインでは依存関係・リトライ上限・明示的なディスパッチ記録も必要です。`dsh-scheduler-plus` は公式スケジュールに触れず独立したローカル JSON 台帳でこれらを管理します。

## 主な機能とツール

| ツール | 用途 | 主な入力と出力 |
| --- | --- | --- |
| `job_add` | 台帳にインターバルジョブを追加 | `{ intervalMinutes, command, dependsOn, retries }` を受け取り、既定 `id` はコマンド由来・重複 `id` は拒否 |
| `job_list` | 全ジョブの状態とブロッカーを表示 | 状態（`pending`/`ok`/`running`/`failed`/`done`）、次回予定、期限到来フラグ、ブロッカー、失敗回数を返却 |
| `job_run` | 2 段階ディスパッチと結果記録 | 1 回目で期限到来コマンドを返し `running` に更新；2 回目で `id` と `result: "ok" | "failed"` を渡して結果を記録・次回を計算；`id` 明示時は未来予定でも即時ディスパッチ |

依存ジョブは 1 回以上完了（`ok` または `done`）すれば満たされます。失敗のたびにリトライを 1 消費し、上限に達すると `failed` となり台帳を手動編集するまで期限対象外になります。

## インストールと有効化

```bash
dsh plugin --profile <name> add dsh-scheduler-plus
```

ローカルの monorepo ディレクトリから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-scheduler-plus
```

## クイックスタートと設定

1. **ジョブ登録**：`job_add` で `dependsOn` や `retries` を指定し `.dsh-jobs/jobs.json` に登録します。
2. **2 段階実行と結果報告**：`job_run` で実行対象を取得してエージェントや人が実行後、`job_run { id, result: "ok" | "failed" }` で結果を記録します。

既定の台帳ファイル：`.dsh-jobs/jobs.json`（`{ "version": 1, "jobs": [...] }`）。

## 境界・安全性・ドキュメント

- **公式 `schedule` と完全分離**：公式スケジュールの一覧取得・編集・停止・削除は一切行いません。
- **プロセス起動・常駐タイマーなし**：`job_run` はコマンド返却と結果記録のみでシェルは呼びません。期限判定はツール呼び出し時に計算され、クラッシュで `running` に残ったジョブは `job_run { id, result: "failed" }` で解除します。単一 JSON ファイルでロック・マルチホスト調整・cron 解析はありません。
- **詳細ドキュメント**：[docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md)、[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) を参照してください。

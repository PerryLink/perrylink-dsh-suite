# dsh-task-handoff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH（DeepSeek Shell）向けのローカル構造化タスク引き継ぎプラグインです。エージェント間、セッション間、または担当者間で目標・完了事項・残タスク・関連ファイル・意思決定を記録します。

> **独立性に関する注記**：本プラグインは PerryLink が保守する独立したコミュニティプロジェクトであり、DeepSeek および DSH 公式チームとは関係ありません。

## 主な機能

- **引き継ぎ作成（`handoff_create`）**：`{ id, task, from, to, context: { goal, done, pending, files, decisions }, createdAt, status: "pending" }` 形式のレコードを作成してローカルストアへ追記します。
- **引き継ぎ受領（`handoff_accept`）**：指定レコードに `acceptedAt` と `acceptedBy` を記録して受領済みにします。再呼び出し時も冪等に動作します。
- **一覧と検索（`handoff_list`）**：新しい順に一覧表示し、`status`、`to`、`from`、キーワード `q` で絞り込み、読みやすい Markdown 要約を出力します。

## インストールと設定

```bash
dsh plugin --profile <name> add dsh-task-handoff
# またはローカルの monorepo クローンから導入
dsh plugin --profile <name> add ./packages/dsh-task-handoff
```

権限：`tools:register`、`fs:read`、`fs:write`。互換性：DSH `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で検証済み）、Node.js `^24.22.3 || >=26.13.1`。

## 使用例

```json
{
  "tool": "handoff_create",
  "arguments": {
    "task": "リリース前の回帰確認",
    "from": "agent-build",
    "to": "agent-qa",
    "context": {
      "goal": "主要テストの通過を確認",
      "done": ["依存マニフェスト更新済み"],
      "pending": ["スモークテスト実行"],
      "files": ["package.json", "test/smoke.test.js"],
      "decisions": ["メジャーバージョンは据え置き"]
    }
  }
}
```

引き継ぎ先は `handoff_list` で `to` と `status: "pending"` を絞り込み、文脈確認後に `handoff_accept` で受領を記録します。

## ローカル保存と境界

- **保存先**：既定は `.dsh-handoff/handoffs.json`（`{ "version": 1, "handoffs": [] }`）。`path` 引数で上書き可能です。
- **境界**：メッセージバスではなくローカル連携台帳です。受信側への通知、閲覧強制、マシン間同期は行いません。ロックなしのプレーン JSON のため、同時書き込みでは上書きが発生する可能性があります。

## ドキュメントとライセンス

- 技術詳細：`docs/DETAIL.md`
- マーケット資料：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- ライセンス：Apache-2.0

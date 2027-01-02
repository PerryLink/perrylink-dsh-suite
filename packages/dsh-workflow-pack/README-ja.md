# dsh-workflow-pack

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH（DeepSeek Shell）向けの読み取り専用ワークフローテンプレート計画・検証プラグインです。同梱またはカスタムの JSON テンプレートを一覧化し、依存関係に基づく階層計画を生成して循環依存や不正ステップを検出します。

> **独立性に関する注記**：本プラグインは PerryLink が保守する独立したコミュニティプロジェクトであり、DeepSeek および DSH 公式チームとは関係ありません。

## 主な機能

- **テンプレート一覧（`workflow_pack_list`）**：同梱の読み取り専用 `templates/` またはカスタム `templatesDir` を走査し、ステップ数と妥当性を表示します。
- **階層計画生成（`workflow_plan`）**：`templateId`、`templatePath`、インライン `template` から `{ id, name, steps: [{ id, title, dependsOn, inputs }] }` を読み込み、独立ステップを同一層へまとめ、順序付き階層・全体順序・循環・ブロック済みステップを返します。
- **静的検証（`workflow_validate`）**：重複ステップ ID、未知の依存先、依存循環を報告します。不正なテンプレートは報告のみで実行しません。

## インストールと設定

```bash
dsh plugin --profile <name> add dsh-workflow-pack
# またはローカルの monorepo クローンから導入
dsh plugin --profile <name> add ./packages/dsh-workflow-pack
```

権限：`tools:register`。互換性：DSH `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で検証済み）、Node.js `^24.22.3 || >=26.13.1`。

## 使用例

```json
{
  "tool": "workflow_plan",
  "arguments": {
    "templateId": "release-check"
  }
}
```

まず `workflow_pack_list` で `templates/` 内のテンプレートを確認し、`workflow_validate` で検証後、`workflow_plan` で階層計画を取得します。

## テンプレート資産と境界

- **読み取り専用資産**：同梱テンプレートは `templates/` に読み取り専用で配置され、ファイル書き込みは一切行いません。
- **境界**：実行エンジンではなく計画・検証補助ツールです。ステップ実行、ジョブスケジュール、失敗リトライ、コンプライアンス強制、循環の自動修復、所要時間・コスト・リソース競合の見積もりは行いません。

## ドキュメントとライセンス

- 技術詳細：`docs/DETAIL.md`
- マーケット資料：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- ライセンス：Apache-2.0

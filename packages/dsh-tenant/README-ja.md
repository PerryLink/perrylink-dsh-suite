# dsh-tenant

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH（DeepSeek Shell）向けの論理マルチテナントポリシーおよび監査プラグインです。テナントとエージェントの紐付け管理、ワークスペースパスの包含検証、監査ログの使用量集計を行います。

> **独立性に関する注記**：本プラグインは PerryLink が保守する独立したコミュニティプロジェクトであり、DeepSeek および DSH 公式チームとは関係ありません。

## 主な機能

- **エージェント紐付け（`tenant_bind`）**：`.dsh-tenant/registry.json` に `{ tenantId, agentId }` を登録して監査ログへ追記します。同一ペアには冪等であり、別テナントへ紐付け済み・テナント不在・`maxAgents` 上限超過時は拒否します。
- **アクセス判定（`tenant_check`）**：`{ tenantId, agentId, resource }` を評価し、テナント存在・紐付け・`workspaceRoot` 包含を確認して `allow` または `deny`（コードと理由付き）を返します。`dryRun: true` 以外は監査ログに記録します。
- **テナント一覧と集計（`tenant_list`）**：プラン、ワークスペースルート、上限（`maxAgents`、`maxTokensPerDay`、`0` は無制限）、紐付け数、`.dsh-tenant/audit.jsonl` からの集計値を表示します（`maxAgents` は紐付け時に強制、`maxTokensPerDay` は報告のみ）。

## インストールと設定

```bash
dsh plugin --profile <name> add dsh-tenant
# またはローカルの monorepo クローンから導入
dsh plugin --profile <name> add ./packages/dsh-tenant
```

権限：`tools:register`、`fs:read`、`fs:write`。互換性：DSH `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で検証済み）、Node.js `^24.22.3 || >=26.13.1`。

## 使用例

```json
{
  "tool": "tenant_check",
  "arguments": {
    "tenantId": "acme",
    "agentId": "agent-1",
    "resource": "/srv/tenants/acme/reports/q1.json",
    "dryRun": false
  }
}
```

`tenant_bind` で紐付け後、操作前に `tenant_check` を呼び出し、`tenant_list` で上限と監査状況を確認します。

## ローカル保存と境界

- **保存先**：既定で `.dsh-tenant/registry.json` と `.dsh-tenant/audit.jsonl` を使用します（`registryPath` / `auditPath` で上書き可能）。
- **境界**：論理ポリシー層のみであり、OS ユーザー作成や OS・ファイルシステム権限の強制は行いません。`agentId` は自己申告で未認証です。パス包含は文字列正規化のみでシンボリックリンクや Windows 短縮名を解決せず大文字小文字を区別します。プロセス間ロックはありません。

## ドキュメントとライセンス

- 技術詳細：`docs/DETAIL.md`
- マーケット資料：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- ライセンス：Apache-2.0

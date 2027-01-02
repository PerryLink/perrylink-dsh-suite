# dsh-workspace-index

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH（DeepSeek Shell）向けの軽量ローカルワークスペース部分文字列インデックスプラグインです。呼び出し元から明示的に渡されたファイル一覧をもとに JSON インデックスを構築し、文字列・タグ・拡張子で絞り込みます。

> **独立性に関する注記**：本プラグインは PerryLink が保守する独立したコミュニティプロジェクトであり、DeepSeek および DSH 公式チームとは関係ありません。

## 主な機能

- **インデックス構築（`index_build`）**：インライン `files` または `filesPath`（`{ path, size?, tags?, text? }`、`size` の既定値は `text` の UTF-8 バイト長、重複パスは最後の項目を採用、パスは `root` 相対へ正規化）を受け取り、既定の `.dsh-workspace-index/index.json`（または `indexPath`）へ保存します。
- **インデックス検索（`index_query`）**：保存済みインデックスまたはインライン `index` を `{ text, tag, ext, limit }` で絞り込みます。

## インストールと設定

```bash
dsh plugin --profile <name> add dsh-workspace-index
# またはローカルの monorepo クローンから導入
dsh plugin --profile <name> add ./packages/dsh-workspace-index
```

権限：`tools:register`、`fs:read`、`fs:write`。互換性：DSH `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で検証済み）、Node.js `^24.22.3 || >=26.13.1`。

## 使用例

```json
{
  "tool": "index_build",
  "arguments": {
    "root": "/workspace/demo",
    "files": [
      { "path": "/workspace/demo/src/app.js", "tags": ["core"], "text": "export function run() {}" }
    ]
  }
}
```

構築後は `index_query`（例：`{ "text": "export", "ext": ".js", "limit": 20 }`）で該当エントリを検索できます。

## ローカル保存と境界

- **保存先**：既定は `.dsh-workspace-index/index.json`（`indexPath` で上書き可能）。
- **境界**：全文検索エンジンではなく部分文字列インデックスです（ステミング、トークン化、ランキングモデル、権限フィルタは非対応）。呼び出し元が渡したテキストのみを対象とし、ファイルシステム走査・ファイル読み込み・シンボリックリンク追跡・機密除外・変更監視は行いません。変更時は再構築が必要で、大規模ワークスペースでは JSON ファイルが大きくなります。

## ドキュメントとライセンス

- 技術詳細：`docs/DETAIL.md`
- マーケット資料：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- ライセンス：Apache-2.0

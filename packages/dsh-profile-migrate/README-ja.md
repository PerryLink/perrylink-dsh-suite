# dsh-profile-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DSH プロファイルファイルの正規化エクスポート、差分インポート、構造検証を行うプラグイン。PerryLink コミュニティ製のサードパーティプラグインであり、DSH 公式プロジェクトとは無関係です。

- **バージョン**: `0.1.2`
- **互換性**: DSH `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で検証済み）、Node.js `^24.22.3 || >=26.13.1`
- **権限**: `tools:register`、`fs:read`、`fs:write`
- **ライセンス**: Apache-2.0

## このプラグインが必要な理由

複数マシンや環境間で DSH プロファイル JSON を手動コピーすると、ローカルのプラグインバージョンや設定変更を上書きしてしまう恐れがあります。`dsh-profile-migrate` はプロファイルを `version: 1` 形式へ正規化し、インポート前に追加・削除・設定変更・バージョン競合を分類表示して安全に移行できます。

## 主な機能とツール

| ツール | 用途 | 主な入力と出力 |
| --- | --- | --- |
| `profile_export` | プロファイルを正規化・検証してエクスポート | `input` または `inputPath` と任意の `outPath` を受け取り、`{ version: 1, plugins: [...], settings: {} }` に正規化して必要に応じ `outPath` へ出力 |
| `profile_import` | エクスポート済みと現行プロファイルを比較・マージ | `exported`/`exportPath` と `current`/`currentPath` を受け取り、`added`、`removed`、`changed`、`conflict`、`unchanged` を返却；`dryRun: false` かつ `currentPath` 指定時のみ書き込み |
| `profile_check` | プロファイルの構造を検証 | オブジェクトまたはパスを受け取り、`{ path, message }` 形式のエラー配列を返却 |

差分の意味：`changed` は同名・同バージョンで `enabled` または `config` が異なる項目、`conflict` は同名で異なる 2 つの既知バージョンがある項目（人が解決するまで現行バージョンを保持）を指します。

## インストールと有効化

```bash
dsh plugin --profile <name> add dsh-profile-migrate
```

ローカルの monorepo ディレクトリから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-profile-migrate
```

## クイックスタートと設定

1. **検証とエクスポート**：`profile_check` で元ファイルを確認し、`profile_export` に `inputPath` と `outPath` を渡して正規化スナップショットを作成します。
2. **ドライラン後にマージ**：`profile_import` で `exportPath` と `currentPath` の差分を確認し、問題なければ `dryRun: false` を指定して書き込みます。

グローバル設定ファイルは不要で、呼び出し側が明示したパスのみを操作します。

## 境界・安全性・ドキュメント

- **明示パスのみ対象**：DSH の稼働中プロファイルストアの直接読み書き、プラグインのダウンロード、設定（`settings`）競合の自動解決、書き込みロールバックは行いません。
- **競合保護**：バージョン競合時は常に現行バージョンを維持します。
- **詳細ドキュメント**：[docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md)、[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) を参照してください。

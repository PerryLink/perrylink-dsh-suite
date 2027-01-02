# dsh-sandbox-attest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> サンドボックス設定スナップショットの正規化 JSON アテステーション、SHA-256 ダイジェスト生成、環境変数ハッシュ化、トップレベルドリフト検出プラグイン。PerryLink コミュニティ製のサードパーティプラグインであり、DSH 公式プロジェクトとは無関係です。

- **バージョン**: `0.1.3`
- **互換性**: DSH `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で検証済み）、Node.js `^24.22.3 || >=26.13.1`
- **権限**: `tools:register`、`fs:read`、`fs:write`
- **ライセンス**: Apache-2.0

## このプラグインが必要な理由

複数環境でエージェント用サンドボックスを監査する際は、生の環境変数を残さずに宣言済みポリシーを再現可能なスナップショットとして記録し、設定ドリフトを検知できると便利です。`dsh-sandbox-attest` は設定を正規化して SHA-256 ダイジェストを算出し、6 つのトップレベル項目で差分を検出します。

## 主な機能とツール

| ツール | 用途 | 主な入力と出力 |
| --- | --- | --- |
| `sandbox_attest` | 正規化アテステーションと SHA-256 ダイジェストを作成 | インライン `config` または `configPath` と任意の `outPath` を受け取り、正規化済み `attestation`、正規化 JSON、SHA-256 `hash`、検証警告を返却；`outPath` 指定時は `{ attestation, canonical, hash }` を保存 |
| `sandbox_drift` | 基準スナップショットと現行スナップショットの差分を比較 | `baseline`/`baselinePath` と `current`/`currentPath`（生アテステーションまたは封筒形式）を受け取り、変更されたトップレベル項目（`sandboxMode`、`network`、`filesystem`、`allowedTools`、`deniedTools`、`envHash`）と前後値・妥当性を返却 |

正規化ルール：`network`/`filesystem` は短縮形式も受け取り `mode`＋ソート済み配列へ統一；`allowedTools`/`deniedTools` は重複排除・ソート（順序非依存ハッシュ）；`envHash` は `config.env` の正規化 JSON の SHA-256 で、生の `env` は含めません（明示的 `envHash` は保持・検証）。

## インストールと有効化

```bash
dsh plugin --profile <name> add dsh-sandbox-attest
```

ローカルの monorepo ディレクトリから導入する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-sandbox-attest
```

## クイックスタートと設定

1. **基準証明の作成**：`sandbox_attest` に `config`（または `configPath`）と任意の `outPath`（例：`.dsh-sandbox-attest/attestation.json`）を渡します。
2. **ドリフト検出**：`sandbox_drift` で基準と現行を比較し、変更フィールドを確認します。

固定の状態パスは持たず、`outPath` 指定時のみファイル出力します。

## 境界・安全性・ドキュメント

- **記録補助であり強制実行ではない**：稼働中サンドボックスの起動・検査・変更や実プロセス環境変数の読み取りは行いません。虚偽のスナップショットを渡せばそのまま正当な形式の証明が生成されます。
- **比較・信頼の境界**：6 つのトップレベル項目粒度のみ比較（入れ子キー単位の差分なし）し、電子署名・PKI・改ざん防止ストレージは含みません。
- **詳細ドキュメント**：[docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md)、[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md) を参照してください。

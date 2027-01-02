# dsh-plugin-sbom

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH プラグインディレクトリ向けの決定論的ファイル単位 SBOM 生成・SHA-256 検証プラグイン（バージョン `0.1.2`）。

> `perrylink` が保守する独立したサードパーティプラグインです。DSH コアプロジェクトや署名基盤とは提携していません。

## 主な機能

`dsh-plugin-sbom` は固定状態パスを持たず（`outPath` は呼び出し側指定）、2 つのツールを登録します。

- `sbom_generate`: `pluginDir` 内の通常ファイル（`node_modules`・`.git`・`.hg`・`.svn`・シンボリックリンクを除外）を SHA-256 ハッシュ化し、タイムスタンプなしの決定論的 `DSH-Plugin-SBOM`（`rootHash` とソート済み `components`）を返し、任意で `outPath` へ保存します。
- `sbom_verify`: `pluginDir` とインライン `sbom` または `sbomPath` を比較し、`missing`・`changed`・`extra`・`verified` を返します（ディレクトリ内の SBOM 自身は除外）。

## インストールと動作要件

```bash
dsh plugin --profile <name> add dsh-plugin-sbom
```

モノレポからローカルパスで追加する場合：

```bash
dsh plugin --profile <name> add ./packages/dsh-plugin-sbom
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` で確認済み）
- Node.js: `^24.22.3 || >=26.13.1`
- 必要権限: `tools:register`, `fs:read`, `fs:write`

## クイックスタート

1. `sbom_generate` でプラグインディレクトリのファイル単位 SBOM を生成します。
2. `sbom_verify` で欠損・改変・追加ファイルのドリフトを検出します。

## 制限事項

- 未署名のファイル単位 SBOM のみで、依存パッケージの中身ハッシュ化や脆弱性スキャンは行いません。
- `sbom_verify` はファイル名と SHA-256 のみ比較し、偶発的なドリフト検知向けです（署名・PKI・透明性ログ・UI なし）。

## ドキュメントとライセンス

- [詳細リファレンス](docs/DETAIL.md) · [マーケット概要 (EN)](docs/MARKET-en.md) · [マーケット概要 (ZH)](docs/MARKET-zh.md) · [スクリーンショット構成](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス: Apache-2.0 ([LICENSE](LICENSE))

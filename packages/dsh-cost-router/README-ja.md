# dsh-cost-router

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けローカルモデルコストルーティング・記帳プラグイン。** 価格/品質ポリシーと残予算に基づき推奨モデルと概算コストを算出し、ローカル JSONL ログに追記します。モデル呼び出し・認証情報読み取り・プロファイル変更は一切行いません。独立コミュニティプラグインであり、**DeepSeek 公式とは無関係です**。

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-cost-router
# またはローカルディレクトリからインストール
dsh plugin --profile <name> add ./packages/dsh-cost-router
```

会話から次のように呼び出します：

> `route_model` で `complexity: "high"` と残予算に合うモデルを選び、`cost_record` で概算コストを記録してください。

アンインストール：

```bash
dsh plugin --profile <name> remove dsh-cost-router
```

## 登録ツール

| ツール | 用途 | 主な入力 / 出力 |
| --- | --- | --- |
| `route_model` | 品質要件と残予算からモデルを選択 | `tokensIn`・`tokensOut`・`complexity`（`low`/`medium`/`high` → 2/3/4 または 1–5）・`budgetLeft`・任意 `policyPath`；`model`・`estimatedCost`・`reason`・`alternatives` を返却 |
| `cost_record` | ポリシー単価で概算コストを JSONL 追記 | `model`・`tokensIn`・`tokensOut`・任意 `recordsPath`/`policyPath`；1,000 トークン単価で計算（未登録モデルは `0` かつ未設定扱い） |

## ポリシー・状態ファイル・境界

- **選択優先度**：品質要件と予算を満たす最安モデル → 予算内最高品質モデル → 予算超過理由付きの最安モデルの順に選択し、モデル一覧が空なら `default`（コスト `0`）を返します。
- **状態ファイル**：`.dsh-cost/policy.json`（未存在時は空ポリシー）と `.dsh-cost/records.jsonl`（追記専用）。通貨換算は行いません。
- **適用範囲**：価格・品質スコアはユーザー定義の推定値であり、プロバイダ側の予算強制・他ツールの傍受・履歴からの `budgetLeft` 自動差引や改ざん防止署名は行いません。

## 互換性とセキュリティ

- **ホスト・ランタイム**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（`0.4.0-rc.1` 確認済み）、Node.js `^24.22.3 || >=26.13.1`。
- **構成・権限**：Host-only、外部通信なし。宣言権限は `tools:register`・`fs:read`・`fs:write`。
- **詳細資料**：[`docs/DETAIL.md`](docs/DETAIL.md) および [`docs/MARKET-en.md`](docs/MARKET-en.md) を参照してください。

## 開発とライセンス

```bash
pnpm test
```

ライセンス：Apache-2.0（[`LICENSE`](LICENSE)）。

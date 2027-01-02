# dsh-workflow-pack

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH（DeepSeek Shell）的唯讀工作流範本規劃與校驗外掛，支援列舉內建或自訂 JSON 工作流範本、依相依拓撲產生分層執行計畫並偵測循環相依與無效步驟。

> **獨立性聲明**：本外掛為 PerryLink 維護的獨立社群專案，與 DeepSeek 及 DSH 官方團隊無隸屬關係。

## 核心能力

- **列舉工作流範本（`workflow_pack_list`）**：掃描內建唯讀 `templates/` 目錄或自訂 `templatesDir`，輸出各範本的步驟數與合法性狀態。
- **產生分層執行計畫（`workflow_plan`）**：透過 `templateId`、`templatePath` 或內聯 `template` 載入 `{ id, name, steps: [{ id, title, dependsOn, inputs }] }`，將彼此獨立的步驟歸入同一平行層，輸出有序分層、總順序、環清單與受阻步驟。
- **靜態結構校驗（`workflow_validate`）**：偵測重複步驟 ID、未知前置相依與相依環；對非法範本僅回報錯誤，絕不執行。

## 安裝與設定

```bash
dsh plugin --profile <name> add dsh-workflow-pack
# 或從本地 monorepo 複製路徑安裝
dsh plugin --profile <name> add ./packages/dsh-workflow-pack
```

權限聲明：`tools:register`。相容性：DSH `>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。

## 使用範例

```json
{
  "tool": "workflow_plan",
  "arguments": {
    "templateId": "release-check"
  }
}
```

可先呼叫 `workflow_pack_list` 檢視內建 `templates/` 中的可用範本，再以 `workflow_validate` 校驗自訂範本，最後以 `workflow_plan` 產生拓撲分層計畫。

## 範本資產與邊界

- **唯讀資產**：內建範本以唯讀 JSON 保存於套件內 `templates/` 目錄，外掛執行期間不寫入任何檔案。
- **使用邊界**：定位為靜態規劃與校驗輔助工具，而非工作流執行引擎；不會執行步驟、排程工作、重試失敗、強制合規審批或自動修復循環相依，亦不估算耗時、成本或資源競爭。

## 文件與授權

- 詳細技術說明：`docs/DETAIL.md`
- 市場與展示素材：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- 開源授權：Apache-2.0

# dsh-task-handoff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH（DeepSeek Shell）的本地結構化任務交接外掛，用於在不同智能體、會話或輪班協作者之間記錄交接目標、已完成項、待辦事項、關聯檔案與關鍵決策。

> **獨立性聲明**：本外掛為 PerryLink 維護的獨立社群專案，與 DeepSeek 及 DSH 官方團隊無隸屬關係。

## 核心能力

- **建立交接單（`handoff_create`）**：產生結構化交接紀錄 `{ id, task, from, to, context: { goal, done, pending, files, decisions }, createdAt, status: "pending" }` 並附加至本地儲存。
- **確認接手（`handoff_accept`）**：將指定交接單標記為已接手，寫入 `acceptedAt` 與 `acceptedBy`，重複確認保持冪等。
- **條件檢索（`handoff_list`）**：依最新時間倒序顯示交接單，支援以 `status`、`to`、`from` 或關鍵字 `q` 篩選，並輸出易讀的 Markdown 摘要。

## 安裝與設定

```bash
dsh plugin --profile <name> add dsh-task-handoff
# 或從本地 monorepo 複製路徑安裝
dsh plugin --profile <name> add ./packages/dsh-task-handoff
```

權限聲明：`tools:register`、`fs:read`、`fs:write`。相容性：DSH `>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。

## 使用範例

```json
{
  "tool": "handoff_create",
  "arguments": {
    "task": "完成發布前回歸檢查",
    "from": "agent-build",
    "to": "agent-qa",
    "context": {
      "goal": "確認核心鏈路測試全部通過",
      "done": ["已更新相依清單"],
      "pending": ["執行冒煙用例"],
      "files": ["package.json", "test/smoke.test.js"],
      "decisions": ["暫不升級主版本號"]
    }
  }
}
```

接手方可先呼叫 `handoff_list`（以 `to: "agent-qa"` 與 `status: "pending"` 篩選），確認上下文後再呼叫 `handoff_accept` 完成接手登記。

## 本地儲存與邊界

- **本地儲存**：預設保存於 `.dsh-handoff/handoffs.json`（結構 `{ "version": 1, "handoffs": [] }`），支援透過 `path` 參數覆寫路徑。
- **使用邊界**：定位為本地協作交接台帳而非訊息匯流排；不會主動通知接收方、強制對方閱讀或跨主機同步；採用純 JSON 檔案且無並發檔案鎖，多程序同時寫入可能互相覆蓋。

## 文件與授權

- 詳細技術說明：`docs/DETAIL.md`
- 市場與展示素材：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- 開源授權：Apache-2.0

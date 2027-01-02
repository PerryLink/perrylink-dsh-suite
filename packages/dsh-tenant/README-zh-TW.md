# dsh-tenant

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH（DeepSeek Shell）的多租戶邏輯策略與稽核外掛，用於維護租戶與智能體綁定關係、校驗工作區路徑歸屬並彙總稽核使用紀錄。

> **獨立性聲明**：本外掛為 PerryLink 維護的獨立社群專案，與 DeepSeek 及 DSH 官方團隊無隸屬關係。

## 核心能力

- **綁定租戶與智能體（`tenant_bind`）**：於 `.dsh-tenant/registry.json` 綁定 `{ tenantId, agentId }` 並附加稽核日誌；同組重複綁定保持冪等，若智能體已綁定他處、租戶不存在或超出 `maxAgents` 上限則拒絕。
- **資源存取判定（`tenant_check`）**：評估 `{ tenantId, agentId, resource }`，回傳 `allow` 或 `deny` 及代碼與原因，依序核查租戶存在性、智能體綁定關係與 `workspaceRoot` 路徑包含關係；除 `dryRun: true` 外均寫入稽核紀錄。
- **租戶台帳與用量彙總（`tenant_list`）**：列出各租戶方案、工作區根目錄、配額上限（`maxAgents`、`maxTokensPerDay`，`0` 表示無上限）、已綁定智能體數，並彙總 `.dsh-tenant/audit.jsonl` 使用紀錄（`maxAgents` 於綁定時強制執行，`maxTokensPerDay` 僅供彙總呈報）。

## 安裝與設定

```bash
dsh plugin --profile <name> add dsh-tenant
# 或從本地 monorepo 複製路徑安裝
dsh plugin --profile <name> add ./packages/dsh-tenant
```

權限聲明：`tools:register`、`fs:read`、`fs:write`。相容性：DSH `>=0.3.0-rc.4 <0.5.0-0`（已驗證 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。

## 使用範例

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

可先呼叫 `tenant_bind` 完成綁定，再於敏感操作前呼叫 `tenant_check` 校驗歸屬，並以 `tenant_list` 定期核對配額與稽核彙總。

## 本地儲存與邊界

- **本地儲存**：預設讀寫 `.dsh-tenant/registry.json` 與 `.dsh-tenant/audit.jsonl`，可透過 `registryPath` / `auditPath` 參數覆寫。
- **使用邊界**：僅作為邏輯策略層，不會建立作業系統使用者或強制實施作業系統／檔案系統權限隔離；`agentId` 由呼叫端自行聲明且無身分驗證；路徑包含校驗僅做字串正規化（不解析符號連結或 Windows 短檔名，且區分大小寫）；無跨程序檔案鎖。

## 文件與授權

- 詳細技術說明：`docs/DETAIL.md`
- 市場與展示素材：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- 開源授權：Apache-2.0

# dsh-audit-workpaper 市场详情页（中文）

## 解决什么问题
在审计外勤阶段本地结构化记录科目、抽样样本、审计证据与结论，自动核查完整性、交叉索引与重要性覆盖率，并一键导出 Markdown 或 CSV。

## 核心工具
- `workpaper_create`：创建并持久化工作底稿记录。
- `workpaper_check`：检查必填项、证据交叉索引及 `material` / `materiality` 覆盖率。
- `workpaper_export`：将底稿导出为 Markdown 或 CSV 文件。

## 安全与边界
纯 Host-only 运行，数据写入 `.dsh-audit-wp/`，显式声明 `fs:read` 与 `fs:write`。仅作结构化核查辅助，不构成审计意见。

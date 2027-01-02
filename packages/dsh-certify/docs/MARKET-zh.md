# dsh-certify 市场详情页（中文）

## 解决什么问题
发布或验收 DeepSeek Harness 插件包前，快速执行本地 7 项加权静态打包评分，输出 0–100 总分、A–F 等级与缺失清单。

## 核心工具
- `certify_plugin`：按 `package.json`（25）、`README`（15）、`LICENSE`（10）、测试（15）、图标（10）、`locale`（10）与 `cordis.patch.yml`（15）打分。

## 安全与边界
纯 Host-only 无状态只读，不执行代码、不追踪符号链接，仅声明 `tools:register`。仅作打包规范评分卡，不替代安全审计。

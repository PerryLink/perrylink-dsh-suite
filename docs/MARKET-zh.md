# perrylink-dsh-suite 市场详情页（中文）

## 定位与价值
`perrylink-dsh-suite` 是 PerryLink 维护的企业级 Host-only 插件单仓套件，收录 59 个独立发布的 DeepSeek Harness 插件（129 个确定性工具、598 项单测），覆盖安全治理、合规审计、数据工程、科研、医疗、财务与多代理协作。

## 为什么选择按需安装子包
- 零构建步骤、无第三方运行时依赖，直接基于 DSH 宿主运行。
- 全仓 59 个子包已完成 `0.4.1-alpha.1` PTC 默认模式适配，提供严格 `output.schema` 与只读并发安全标记。
- 所有插件默认本地优先运行，不主动外发数据；需要持久化状态的插件显式声明 `fs:read` 与 `fs:write`。

## 安装与使用
在 DSH Desktop 内置市场添加来源或使用 CLI 安装任意子包：

```bash
dsh plugin --profile <name> add dsh-egress
```

## 合规与非官方声明
本套件为独立社区项目，与 DeepSeek 官方无关；审计、医疗、合规与法务插件仅提供确定性预审清单与结构化核查，不替代执业专业判断。

# dsh-task-handoff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH（DeepSeek Shell）的本地结构化任务交接插件，用于在不同智能体、会话或轮班协作者之间记录交接目标、已完成项、待办事项、关联文件与关键决策。

> **独立性声明**：本插件为 PerryLink 维护的独立社区项目，与 DeepSeek 及 DSH 官方团队无隶属关系。

## 核心能力

- **创建交接单（`handoff_create`）**：生成结构化交接记录 `{ id, task, from, to, context: { goal, done, pending, files, decisions }, createdAt, status: "pending" }` 并追加到本地存储。
- **确认接手（`handoff_accept`）**：将指定交接单标记为已接手，写入 `acceptedAt` 与 `acceptedBy`，重复确认保持幂等。
- **按条件检索（`handoff_list`）**：按最新时间倒序展示交接单，支持按 `status`、`to`、`from` 或关键词 `q` 过滤，并输出易读的 Markdown 摘要。

## 安装与配置

```bash
dsh plugin --profile <name> add dsh-task-handoff
# 或从本地 monorepo 克隆路径安装
dsh plugin --profile <name> add ./packages/dsh-task-handoff
```

权限声明：`tools:register`、`fs:read`、`fs:write`。兼容性：DSH `>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。

## 使用示例

```json
{
  "tool": "handoff_create",
  "arguments": {
    "task": "完成发布前回归检查",
    "from": "agent-build",
    "to": "agent-qa",
    "context": {
      "goal": "确认核心链路测试全部通过",
      "done": ["已更新依赖清单"],
      "pending": ["执行冒烟用例"],
      "files": ["package.json", "test/smoke.test.js"],
      "decisions": ["暂不升级主版本号"]
    }
  }
}
```

接手方可先调用 `handoff_list`（按 `to: "agent-qa"` 与 `status: "pending"` 过滤），确认上下文后再调用 `handoff_accept` 完成接手登记。

## 本地存储与边界

- **本地存储**：默认保存在 `.dsh-handoff/handoffs.json`（结构 `{ "version": 1, "handoffs": [] }`），支持通过 `path` 参数覆写路径。
- **使用边界**：定位为本地协作交接台账而非消息总线；不会主动通知接收方、强制对方阅读或跨主机同步；采用纯 JSON 文件且无并发文件锁，多进程并发写入可能相互覆盖。

## 文档与许可

- 详细技术说明：`docs/DETAIL.md`
- 市场与展示素材：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- 开源协议：Apache-2.0

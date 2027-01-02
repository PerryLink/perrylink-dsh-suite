# dsh-workspace-index

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH（DeepSeek Shell）的轻量本地工作区子串索引插件，基于调用方显式提供的文件清单构建可查询 JSON 索引，并支持按文本、标签与扩展名快速筛选。

> **独立性声明**：本插件为 PerryLink 维护的独立社区项目，与 DeepSeek 及 DSH 官方团队无隶属关系。

## 核心能力

- **构建本地索引（`index_build`）**：接受内联 `files` 或 `filesPath`（条目格式 `{ path, size?, tags?, text? }`，`size` 默认取 `text` 的 UTF-8 字节长度，重复路径保留最后一条，路径相对于 `root` 归一化），写入默认 `.dsh-workspace-index/index.json` 或自定义 `indexPath`。
- **多条件子串查询（`index_query`）**：针对已保存索引文件或内联 `index` 对象，按 `{ text, tag, ext, limit }` 条件快速筛选匹配条目。

## 安装与配置

```bash
dsh plugin --profile <name> add dsh-workspace-index
# 或从本地 monorepo 克隆路径安装
dsh plugin --profile <name> add ./packages/dsh-workspace-index
```

权限声明：`tools:register`、`fs:read`、`fs:write`。兼容性：DSH `>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。

## 使用示例

```json
{
  "tool": "index_build",
  "arguments": {
    "root": "/workspace/demo",
    "files": [
      { "path": "/workspace/demo/src/app.js", "tags": ["core"], "text": "export function run() {}" }
    ]
  }
}
```

构建完成后，即可调用 `index_query`（如 `{ "text": "export", "ext": ".js", "limit": 20 }`）检索匹配项。

## 本地存储与边界

- **本地存储**：默认保存在 `.dsh-workspace-index/index.json`，可通过 `indexPath` 参数覆写。
- **使用边界**：定位为子串索引器而非全文搜索引擎（不提供词干提取、分词、相关性排序模型或权限过滤）；仅索引调用方显式传入的文本，绝不自动遍历文件系统、读取磁盘文件、跟随符号链接、过滤敏感信息或监听文件变更；工作区变动后需重新构建，大型工作区会生成体积较大的 JSON 文件。

## 文档与许可

- 详细技术说明：`docs/DETAIL.md`
- 市场与展示素材：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- 开源协议：Apache-2.0

# dsh-context-atlas

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 对话上下文构成图谱插件。** 分析单份会话记录的 token 分布、角色与章节占比、重复段落及历史压缩事件，输出只读诊断报告与裁剪建议，不改写原始记录。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-context-atlas
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-context-atlas
```

在对话中触发分析，例如：

> 使用 `context_atlas` 分析 `./data/transcript.json`（`top: 10`），列出各角色与章节 token 占比、重复段落、压缩事件及裁剪建议。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-context-atlas
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `context_atlas` | 生成单份会话记录的上下文构成报告 | 输入内联 `transcript` 或 `transcriptPath` 及可选 `top`（默认 `10`）；输出 `totalChars`、`totalTokens`（`chars / 4` 向上取整）、`byRole`、`bySection`、`duplicates`（前 5 条重复段落）、`compactionEvents` 与至少 3 条 `recommendations` |

## 统计规则与边界

- **输入兼容性**：`messages[].content` 支持字符串、数值或块数组（如 `[{ "type": "text", "text": "..." }]`）；自动识别 `events` 中类型包含 `compact` / `summar` / `truncat` / `prune` / `compress` / `condens` 的压缩事件。
- **启发式估算边界**：token 数采用 `chars / 4` 启发式估算而非模型分词器，对中文/CJK 文本、代码或长标识符可能存在明显偏差；章节仅按 Markdown 标题切分，无标题段落归入角色桶；重复检测仅比较空白归一化后 ≥40 字符的完全重复段落，不识别近义改写。
- **只读原则**：仅输出构成报告与建议，**不会**修改、压缩或重写任何会话记录。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无状态只读、无外部网络请求，仅声明 `tools:register` 能力。
- **详细文档**：更多参数与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

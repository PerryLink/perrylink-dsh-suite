# dsh-profile-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DSH 配置文件的规范化导出、差异比对导入与结构校验插件。PerryLink 社区第三方插件，与 DSH 官方无隶属关系。

- **版本**：`0.1.2`
- **兼容性**：DSH `>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`
- **权限**：`tools:register`、`fs:read`、`fs:write`
- **许可证**：Apache-2.0

## 为什么需要这个插件

在多台机器或不同环境间迁移 DSH 配置时，直接复制 JSON 往往容易覆盖本地插件版本或遗漏启用状态与配置项。`dsh-profile-migrate` 将配置规范化为统一的 `version: 1` 快照，在导入前清晰区分新增、移除、配置变更与版本冲突，并默认以只读试运行方式呈现差异，避免误覆盖。

## 核心能力与工具

| 工具 | 用途 | 关键输入与输出 |
| --- | --- | --- |
| `profile_export` | 规范化并导出配置文件快照 | 接收 `input` 或 `inputPath` 及可选 `outPath`；校验并规范化为 `{ version: 1, plugins: [...], settings: {} }`，按需写出到 `outPath` |
| `profile_import` | 比对导出配置与当前配置并按需合并 | 接收 `exported`/`exportPath` 与 `current`/`currentPath`；返回 `added`、`removed`、`changed`、`conflict`、`unchanged`；仅在显式传入 `dryRun: false` 且提供 `currentPath` 时才写入合并结果 |
| `profile_check` | 校验配置文件结构合法性 | 接收配置对象或路径；返回结构化的 `{ path, message }` 错误列表 |

差异语义：`changed` 表示同名同版本插件的 `enabled` 或 `config` 不同；`conflict` 表示同名插件存在两个不同的已知版本（合并时保留当前版本，待人工确认后再处理）。

## 安装与启用

```bash
dsh plugin --profile <name> add dsh-profile-migrate
```

或从本地 monorepo 目录安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-profile-migrate
```

## 快速上手与配置

1. **校验与导出**：调用 `profile_check` 验证源配置，再用 `profile_export` 传入 `inputPath` 与 `outPath` 生成规范化快照。
2. **先演练再合并**：调用 `profile_import` 比对 `exportPath` 与 `currentPath`（默认不写盘），核对 `added`/`changed`/`conflict` 后再以 `dryRun: false` 写入目标文件。

无需全局配置；插件仅操作调用方显式提供的文件路径。

## 边界、安全与文档

- **仅操作显式传入路径**：不自动读写 DSH 运行时的实时配置存储目录，不下载或安装插件包，不自动解决 `settings` 冲突，也不提供写入回滚机制。
- **冲突保护**：版本冲突项默认保留当前版本，交由人工审阅决定。
- **更多文档**：详见 [docs/DETAIL.md](docs/DETAIL.md)、[docs/MARKET-zh.md](docs/MARKET-zh.md)、[docs/MARKET-en.md](docs/MARKET-en.md) 与 [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)。

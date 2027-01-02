# dsh-data-repro

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 数据与代码输入可复现清单插件。** 为分析任务的数据与代码输入生成带 SHA-256 哈希、环境信息与命令列表的清单，并对比当前目录以报告文件缺失、哈希变更与新增漂移。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-data-repro
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-data-repro
```

在对话中触发打包与核验，例如：

> 使用 `repro_pack` 扫描 `./analysis` 生成带 SHA-256 哈希的清单，再在复审前调用 `repro_check` 核验是否存在缺失、篡改或多余文件。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-data-repro
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `repro_pack` | 扫描目录或显式文件列表生成带哈希清单 | 输入 `dir`（或显式 `files` 列表）、可选清单路径与报告选项；写入 `{ files, env, commands }`（每文件 SHA-256）并可选输出 Markdown 报告 |
| `repro_check` | 对比清单与当前目录检测输入漂移 | 输入 `manifestPath` 或内联 `manifest`；返回 `missing`、`changed`、`extra` 与严格的 `ok` 判定 |

## 清单、状态文件与边界

- **路径规范与排除**：清单中的路径相对扫描目录排序并以正斜杠存储；目录遍历默认跳过 `.git`、`node_modules` 与 `.dsh-*` 状态目录，遍历上限 `maxFiles` 默认 `5000`（超限会标记 `truncated`）。
- **默认状态文件**：`repro_pack` 默认写入 `.dsh-repro/manifest.json`，所有路径均可通过工具参数覆盖，可在同一工作区维护多份清单。
- **范围声明**：仅用于输入文件完整性核验，**不构成**完整可复现性证明；不捕获系统包、容器镜像、数据库快照、随机种子或外部服务响应，也不执行命令；`extra` 检查为严格模式，请通过限定 `dir` 或显式 `files` 排除生成产物。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无外部网络请求，声明 `tools:register`、`fs:read` 与 `fs:write` 能力。
- **详细文档**：更多参数与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

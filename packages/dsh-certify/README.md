# dsh-certify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 插件包静态质量评分插件。** 对本地插件目录执行 7 项加权打包核查，输出 0–100 分评分卡、等级（A≥90 / B≥80 / C≥70 / D≥60 / F<60）与详细发现。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-certify
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-certify
```

在对话中对本地插件目录评分，例如：

> 使用 `certify_plugin` 检查 `./packages/dsh-8d`，给出各维度得分、等级与改进建议。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-certify
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `certify_plugin` | 对本地插件包执行静态打包评分 | 输入 `pluginDir`；输出 0–100 分总分、等级（A–F）、7 项分值与 `findings` |

## 评分维度与边界

- **7 项加权检查（总分 100）**：`package.json`（25）、`README`（15）、`LICENSE`（10）、测试（15）、图标（10）、语言资源 `locale`（10）、`cordis.patch.yml`（15）。
- **等级划分**：A（≥90）、B（≥80）、C（≥70）、D（≥60）、F（<60）。
- **范围声明**：纯静态**打包质量评分卡**，不执行代码、不追踪符号链接，**不构成**安全审计或恶意代码检测。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无状态只读、无外部网络请求，仅声明 `tools:register` 能力。
- **详细文档**：更多评分细则见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

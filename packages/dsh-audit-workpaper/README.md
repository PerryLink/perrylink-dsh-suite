# dsh-audit-workpaper

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 审计工作底稿插件。** 本地记录审计科目、样本、证据与结论，执行完整性、交叉索引与重要性（`material` / `materiality`）覆盖率核查，并导出 Markdown / CSV 底稿。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-audit-workpaper
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-audit-workpaper
```

在对话中建立并核查底稿，例如：

> 使用 `workpaper_create` 创建应收账款底稿并关联样本与证据，再运行 `workpaper_check` 检查交叉索引与重要性覆盖率。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-audit-workpaper
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `workpaper_create` | 创建或保存审计工作底稿 | 记录科目、样本、证据与结论并写入本地存储 |
| `workpaper_check` | 核查底稿完整性与覆盖率 | 检查必填项、交叉索引一致性与 `material` / `materiality` 覆盖率 |
| `workpaper_export` | 导出底稿文件 | 导出 Markdown 或 CSV 格式到 `.dsh-audit-wp/exports/` |

## 存储与边界

- **本地状态**：底稿保存在 `.dsh-audit-wp/workpapers.json`，导出文件写入 `.dsh-audit-wp/exports/`。
- **结构化核查**：自动检查样本与证据索引是否闭环，以及重要项目的抽样覆盖比例。
- **范围声明**：仅提供结构化底稿清单与核查辅助，**不构成**法定审计意见；本地 JSON 存储未加并发文件锁。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无外部网络请求；显式声明 `tools:register`、`fs:read` 与 `fs:write` 用于读写 `.dsh-audit-wp/`。
- **详细文档**：更多字段与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

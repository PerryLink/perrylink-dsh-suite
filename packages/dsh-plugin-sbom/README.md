# dsh-plugin-sbom

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH 插件目录的确定性文件级 SBOM 生成与 SHA-256 哈希核验插件（版本 `0.1.3`）。

> 独立第三方插件（由 `perrylink` 维护），与 DSH 核心项目或任何软件供应链签名/漏洞平台无隶属或背书关系。

## 功能概览

`dsh-plugin-sbom` 无硬编码状态路径（`outPath` 由调用方指定，如 `.dsh-sbom/<plugin-name>.json`），注册两个工具：

- `sbom_generate`：对 `pluginDir` 内全部常规文件（排除 `node_modules`、`.git`、`.hg`、`.svn` 与符号链接）计算 SHA-256 并生成确定性 `DSH-Plugin-SBOM`（`specVersion: "1.0"`），含 `metadata`（`name`/`version`/`license`/`description`/`componentCount`/`rootHash`/`dependencies`）与排序后的 `components`（不嵌入时间戳，缺失许可证规范为 `NOASSERTION`），可选写入 `outPath`。
- `sbom_verify`：将 `pluginDir` 与内联 `sbom` 或 `sbomPath` 对比，返回 `missing`、`changed`（`{ name, expected, actual }`）、`extra` 与 `verified` 标志；若 `sbomPath` 位于 `pluginDir` 内会自动忽略该 SBOM 文件本身。

## 安装与环境要求

```bash
dsh plugin --profile <name> add dsh-plugin-sbom
```

或在 monorepo 中通过本地路径安装：

```bash
dsh plugin --profile <name> add ./packages/dsh-plugin-sbom
```

- DSH：`>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`）
- Node.js：`^24.22.3 || >=26.13.1`
- 声明能力：`tools:register`、`fs:read`、`fs:write`

## 快速上手

1. 调用 `sbom_generate` 为目标插件目录生成确定性文件级 SBOM 并保存到 `outPath`。
2. 后续调用 `sbom_verify` 检测文件缺失、变更或新增漂移。

## 边界与限制

- 仅为文件级且未签名的 SBOM；不追踪符号链接，排除 `node_modules` 与 VCS 目录，不解析或哈希依赖包内容，也不执行漏洞扫描。
- `sbom_verify` 仅比对文件名与 SHA-256（不校验版本或被篡改的 SBOM 本身），适用于发现意外漂移而非抵御蓄意攻击；不含签名、PKI、透明日志或 UI。

## 文档与许可证

- [详细说明](docs/DETAIL.md) · [市场介绍（中文）](docs/MARKET-zh.md) · [Market Overview (EN)](docs/MARKET-en.md) · [截图分镜](docs/SCREENSHOT-STORYBOARD.md)
- 许可证：Apache-2.0（[LICENSE](LICENSE)）

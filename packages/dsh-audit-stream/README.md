# dsh-audit-stream

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 哈希链审计流水插件。** 以只追加的 SHA-256 哈希链 JSONL 记录关键操作事件，支持链完整性校验、尾部读取以及 JSONL / 简化 CEF 导出。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-audit-stream
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-audit-stream
```

在对话中写入并校验审计记录，例如：

> 使用 `audit_append` 记录一条部署审批事件，随后用 `audit_tail` 读取最近 5 条并校验哈希链完整性。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-audit-stream
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `audit_append` | 追加 SHA-256 哈希链记录 | 写入事件载荷并链接上一条 `prevHash`（创世行 64 个零） |
| `audit_tail` | 读取尾部记录并校验链条 | 返回最近 N 条记录与哈希链校验结果 |
| `audit_export` | 导出审计流水 | 支持导出为 JSONL 或简化 CEF 格式 |

## 存储格式与边界

- **默认流水路径**：`.dsh-audit/stream.jsonl`（可通过 `streamPath` 指定自定义路径）。
- **防篡改检测（Tamper-evident）**：每行计算 SHA-256 摘要并引用上一行哈希，便于发现历史行被修改。
- **范围声明**：属于防篡改**可察觉**而非绝对不可篡改——不包含私钥签名、远端锚定或文件锁，末尾截断删除无法仅靠本地链条察觉。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.1-alpha.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无外部网络请求；显式声明 `tools:register`、`fs:read` 与 `fs:write` 用于读写 `.dsh-audit/`。
- **详细文档**：更多参数与格式见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

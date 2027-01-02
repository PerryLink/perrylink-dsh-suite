# dsh-data-guard

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 本地敏感数据检测与脱敏插件。** 在文本存储、分享或发往其他工具前，本地正则扫描手机号、邮箱、身份证号、银行卡号与 API key，并按类型替换为 `[REDACTED:TYPE]`；全程离线运行，数据不离开本机。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-data-guard
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-data-guard
```

在对话中触发扫描与脱敏，例如：

> 使用 `data_scan` 检查 `./notes/export.txt` 中的敏感信息，再用 `data_redact` 输出脱敏文本与替换计数。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-data-guard
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `data_scan` | 检测文本中的敏感标识符 | 输入内联 `text` 或 `textPath`；返回 `{ type, severity, start, end, match }` 列表、按类型/严重级别计数及最高严重级别 |
| `data_redact` | 将命中的敏感内容替换为 `[REDACTED:TYPE]` | 输入内联 `text` 或 `textPath`；返回脱敏后文本与替换次数 |

## 规则、配置与边界

- **内置规则与优先级**：内置 `phone`、`email`、`id_card`、`api_key`、`bank_card`（默认级别：`id_card`/`api_key` critical，`phone`/`bank_card` high，`email` medium）；重叠命中按规则顺序裁决（如 `id_card` 优先于通用 `bank_card`）。
- **自定义规则包**：可选只读文件 `.dsh-dataguard/rules.json`；存在时整体替换内置规则包，自动追加 `g` 标志并保留 `i`/`m`/`s`/`u`，非法规则自动跳过而不中断扫描；插件不写入任何文件。
- **范围声明**：基于启发式正则，可能漏检带空格/连字符/国际格式/混淆文本或误报相似数字；不做身份证校验码或银行卡 Luhn 校验，不扫描图片/PDF/表格，不自动拦截外部文本，且原始输入仍可能留在提示词或日志中，请人工复核后再视为合规。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无状态只读、无外部网络请求，仅声明 `tools:register` 能力。
- **详细文档**：更多参数与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

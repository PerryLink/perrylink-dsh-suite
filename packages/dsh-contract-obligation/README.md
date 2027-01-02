# dsh-contract-obligation

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 合同义务抽取与到期台账插件。** 本地扫描合同文本中的义务条款与期限，识别责任方、归一化到期日，并将条目登记到本地 JSON 台账以便随时查询临期与逾期项。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-contract-obligation
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-contract-obligation
```

在对话中触发抽取与登记，例如：

> 使用 `obligation_extract` 抽取 `./contracts/vendor.txt` 中的义务与期限，再调用 `obligation_ledger`（`action: "add"` 与 `"due"`）登记并查询未来 14 天到期项。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-contract-obligation
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `obligation_extract` | 只读抽取合同义务与期限条款 | 输入 `text` 或 `textPath`；返回每条义务的 `party`、`obligation`、`deadline`、`clause` 与 1-based `line` |
| `obligation_ledger` | 管理本地合同义务台账并查询临期项 | 输入 `action`（`add`/`list`/`due`）、可选 `ledgerPath`；`add` 去重写入，`due` 按 `now` 与 `days`（默认 `14`）返回临期及逾期项（按 `daysLeft` 排序） |

## 规则、状态文件与边界

- **抽取与去重规则**：基于中英文义务词（如 `应`/`应当`/`须`/`必须`/`负责`、`shall`/`must`/`is required to` 等，排除 `供应`/`响应`/`适应`/`应用`/`应急` 等非义务词）与相对/绝对日期正则匹配；默认台账路径为 `.dsh-contract/ledger.json`（首次 `add` 时创建，支持 `ledgerPath` 覆盖），按 `party + obligation + deadline` 去重。
- **解析局限**：正则抽取可能漏掉改写表述或误抓非义务句；责任方取首个匹配主体，不处理共同义务或定义别名；相对期限按登记时间锚定且工作日按自然日折算。
- **范围声明**：`due` 仅为读取过滤，不触发提醒或通知；不支持 PDF/DOCX/OCR 与签章校验，结果仅作核对清单，**不构成**法律意见。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无外部网络请求，声明 `tools:register`、`fs:read` 与 `fs:write` 能力。
- **详细文档**：更多参数与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

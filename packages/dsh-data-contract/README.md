# dsh-data-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness JSON 数据契约校验与版本比对插件。** 按字段类型、必填项、范围、正则与枚举规则校验 JSON 对象或对象数组，并在发布前对比两份契约版本的增删改差异。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-data-contract
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-data-contract
```

在对话中触发校验与比对，例如：

> 使用 `contract_validate` 校验 `./data/users.json` 是否符合 `.dsh-data-contract/contract.json`，并用 `contract_diff` 对比 `v1.json` 与 `v2.json` 的字段变更。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-data-contract
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `contract_validate` | 按字段契约校验 JSON 对象或数组 | 输入 `data`/`dataPath` 与 `contract`/`contractPath`（默认 `.dsh-data-contract/contract.json`）；返回违规 `findings` 与分类统计汇总 |
| `contract_diff` | 对比两份数据契约版本的字段差异 | 输入 `a`/`aPath` 与 `b`/`bPath`；返回新增、移除与变更的字段列表 |

## 契约规则与边界

- **支持的约束**：支持 `integer` / `number` / `string` / `boolean`、`required`、`min` / `max`（数值与整数）、`pattern`（字符串正则）与 `enum`（标量枚举）；必填字段缺失、`null` 或空字符串记为 `missing`。
- **默认配置**：`contract_validate` 默认读取 `.dsh-data-contract/contract.json`，插件不写入状态文件。
- **范围声明**：当前版本仅校验顶层字段，**不支持**嵌套契约、完整 JSON Schema、类型强制转换、唯一性或跨字段约束，也不回写修复数据；未知字段会被忽略而非拒绝。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无状态只读、无外部网络请求，仅声明 `tools:register` 能力。
- **详细文档**：更多参数与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

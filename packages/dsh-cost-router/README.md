# dsh-cost-router

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 本地模型成本路由与记账插件。** 根据自定义价格/质量策略与剩余预算，给出本次调用应选用的模型与预估费用，并将估算开销追加记录到本地 JSONL 日志；不发起模型调用、不读取密钥、不修改配置档。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-cost-router
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-cost-router
```

在对话中触发路由与记账，例如：

> 使用 `route_model` 结合剩余预算与 `complexity: "high"` 选择合适模型，再调用 `cost_record` 将本次 token 估算开销记入日志。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-cost-router
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `route_model` | 按质量要求与剩余预算推荐模型 | 输入 `tokensIn`、`tokensOut`、`complexity`（`low`/`medium`/`high` 对应 2/3/4 或数字 1–5）、`budgetLeft` 与可选 `policyPath`；返回 `model`、`estimatedCost`、`reason` 与 `alternatives` |
| `cost_record` | 按策略估算并追加一条用量日志 | 输入 `model`、`tokensIn`、`tokensOut` 与可选 `recordsPath`/`policyPath`；按每千 token 价格计费并追加写入 JSONL（未知模型记为费用 `0` 并标记未定价） |

## 策略、状态文件与边界

- **路由优先级**：优先选择满足质量门槛且不超预算的最便宜模型；若均超预算则选可负担的最高质量模型；否则选最便宜模型并注明超支原因；模型列表为空时回退 `default` 且费用为 `0`。
- **默认状态文件**：`.dsh-cost/policy.json`（缺失按空策略处理，不报错）与 `.dsh-cost/records.jsonl`（只追加日志），均支持按次通过参数覆盖；价格按每千 token 计算且不做币种换算。
- **范围声明**：价格与质量分均由用户自定义，非实时报价；**不会**在服务端强制预算上限、不拦截其他工具调用、也不会自动汇总历史开销扣减 `budgetLeft`，且 JSONL 日志不含防篡改签名。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无外部网络请求，声明 `tools:register`、`fs:read` 与 `fs:write` 能力。
- **详细文档**：更多参数与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

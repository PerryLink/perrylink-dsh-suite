# dsh-entity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 轻量级实体解析与归并插件。** 对姓名、邮箱、电话与组织字段进行归一化，按精确匹配与加权词项 Jaccard 相似度对重复记录聚类，并将每个簇合并为带别名的规范实体。独立社区插件，**与 DeepSeek 官方无关**。

## 快速上手

```bash
dsh plugin --profile <name> add dsh-entity
# 或从本地目录安装
dsh plugin --profile <name> add ./packages/dsh-entity
```

在对话中触发聚类与归并，例如：

> 使用 `entity_resolve` 对 `.dsh-entity/records.json` 进行重复记录聚类（`threshold: 0.7`），再用 `entity_merge` 输出规范实体与别名清单。

卸载插件：

```bash
dsh plugin --profile <name> remove dsh-entity
```

## 注册工具

| 工具 | 用途 | 核心输入 / 输出 |
| --- | --- | --- |
| `entity_resolve` | 两两打分并聚类疑似重复记录 | 输入 `records`/`recordsPath`（默认 `.dsh-entity/records.json`）与可选 `threshold`（默认 `0.7`）；返回聚类 `clusters` 与匹配连边 |
| `entity_merge` | 将每个聚类合并为带别名的规范实体 | 输入 `clusters` 与同一份记录集；返回规范实体列表、别名映射与未匹配 ID |

## 匹配规则与边界

- **打分与传递合并**：邮箱精确一致 ≥ `0.95`、电话精确一致 `0.85`、归一化姓名一致 `0.80`；其余按姓名（`0.7`）、组织（`0.2`）、邮箱前缀（`0.1`）加权词项 Jaccard 计算，达阈值的连边按传递闭包合并。
- **默认输入**：支持数组或 `{ "records": [...] }`，默认读取 `.dsh-entity/records.json`，从不改写源记录。
- **范围声明**：仅做确定性词法匹配，**不处理**拼写编辑距离、拼音/音译、昵称或国际区号等价；重名或共享邮箱/电话在默认阈值下可能过度合并，且全量两两比对不适合超大规模数据集，合并前请人工复核聚类结果。

## 兼容性与安全边界

- **宿主与运行时**：DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（已核验 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。
- **架构与权限**：纯 Host-only、无状态只读、无外部网络请求，仅声明 `tools:register` 能力。
- **详细文档**：更多参数与示例见 [`docs/DETAIL.md`](docs/DETAIL.md) 与 [`docs/MARKET-zh.md`](docs/MARKET-zh.md)。

## 开发与许可证

```bash
pnpm test
```

许可证：Apache-2.0，详见 [`LICENSE`](LICENSE)。

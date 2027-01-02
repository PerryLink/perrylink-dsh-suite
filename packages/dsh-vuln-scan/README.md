# dsh-vuln-scan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DSH（DeepSeek Shell）的完全离线只读依赖漏洞匹配插件，依据本地维护的公告库对显式传入的依赖清单进行版本匹配与严重级别汇总。

> **独立性声明**：本插件为 PerryLink 维护的独立社区项目，与 DeepSeek 及 DSH 官方团队无隶属关系。

## 核心能力

- **离线依赖扫描（`vuln_scan`）**：对照默认 `.dsh-vuln/advisories.json` 或自定义 `dbPath` 扫描内联 `deps` 或 `depsPath`，输出命中清单、按严重级别计数、最高严重级别以及命中公告最多的包列表。
- **本地公告库检视（`vuln_db`）**：列出本地公告库条目，支持按精确包名过滤与 `limit` 截断。
- **多形态依赖与版本比较**：接受 `[{ name, version }]`、`["name@version"]`、`package.json` 形态的 `{ dependencies, devDependencies, optionalDependencies }` 或纯包名到版本映射；版本表达式支持 `*`、精确版本以及 `<=`、`>=`、`<`、`>`、`=`（按数字分段比较）。

## 安装与配置

```bash
dsh plugin --profile <name> add dsh-vuln-scan
# 或从本地 monorepo 克隆路径安装
dsh plugin --profile <name> add ./packages/dsh-vuln-scan
```

权限声明：`tools:register`。兼容性：DSH `>=0.3.0-rc.4 <0.5.0-0`（已验证 `0.4.0-rc.1`），Node.js `^24.22.3 || >=26.13.1`。

## 使用示例

```json
{
  "tool": "vuln_scan",
  "arguments": {
    "depsPath": "package.json",
    "dbPath": ".dsh-vuln/advisories.json"
  }
}
```

可先调用 `vuln_db` 确认本地公告库中已维护的包规则，再运行 `vuln_scan` 对依赖清单进行批量匹配。

## 数据输入与边界

- **只读默认库**：默认读取可选文件 `.dsh-vuln/advisories.json`（缺失时视为空库并返回 0 条命中且不报错），插件不写入任何文件。
- **使用边界**：完全离线运行，绝不拉取 OSV 或 npm 在线源；仅做本地版本匹配，不解析 `~`、`^`、`||` 或复杂 npm 范围集，不解析传递依赖、锁文件、peer 依赖、包别名，也不校验公告条目本身准确性；不可替代 `npm audit` 或 OSV-Scanner。

## 文档与许可

- 详细技术说明：`docs/DETAIL.md`
- 市场与展示素材：`docs/MARKET-zh.md`、`docs/MARKET-en.md`、`docs/SCREENSHOT-STORYBOARD.md`
- 开源协议：Apache-2.0

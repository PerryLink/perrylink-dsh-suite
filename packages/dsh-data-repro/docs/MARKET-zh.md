# dsh-data-repro 市场详情页（中文）

## 解决什么问题
在发布分析报告或实验笔记前，为所有数据与代码输入生成带 SHA-256 哈希、环境元数据与执行命令的清单，并在复审时一键检测文件缺失、哈希篡改或多余文件。

## 核心工具
- `repro_pack`：扫描 `dir` 或显式 `files` 列表，写入默认 `.dsh-repro/manifest.json`（含每文件 SHA-256）并可选输出 Markdown 报告。
- `repro_check`：对比清单与当前目录，返回 `missing`、`changed`、`extra` 与严格的 `ok` 判定。

## 安全与边界
纯 Host-only 本地运行，不访问网络、不执行命令，声明 `tools:register`、`fs:read` 与 `fs:write`。仅作输入文件完整性核验，不捕获容器镜像、系统包或随机种子。

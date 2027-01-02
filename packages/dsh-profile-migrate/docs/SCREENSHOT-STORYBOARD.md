# dsh-profile-migrate 截图与演示分镜（Screenshot Storyboard）

## 帧 1：校验与规范化导出

- **操作**：依次调用 `profile_check` 与 `profile_export`，将源配置导出为 `version: 1` 规范化快照。
- **画面重点**：展示零错误校验结果与标准化后的 `{ version: 1, plugins: [...], settings: {} }` 输出结构。

## 帧 2：只读差异演练（Dry-Run）

- **操作**：调用 `profile_import` 对比 `exportPath` 与 `currentPath`（默认不写盘）。
- **画面重点**：高亮展示 `added`、`removed`、`changed`（同版本参数变化）与 `conflict`（同插件不同已知版本）的清晰分类，强调冲突项保留当前版本。

## 帧 3：人工确认后执行合并写入

- **操作**：在确认差异后传入 `dryRun: false` 与 `currentPath` 执行合并。
- **画面重点**：展示写入完成的目标配置摘要及冲突项未被盲目覆盖的安全结果。

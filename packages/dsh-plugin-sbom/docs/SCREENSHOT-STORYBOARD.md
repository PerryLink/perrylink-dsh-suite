# dsh-plugin-sbom 截图与演示分镜（Screenshot Storyboard）

## 帧 1：生成确定性文件级 SBOM

- **操作**：调用 `sbom_generate`，传入目标插件目录 `pluginDir` 与输出路径 `outPath`。
- **画面重点**：高亮返回的 `specVersion: "1.0"`、确定性 `rootHash`、排除 `node_modules`/`.git` 后的常规文件列表，以及缺失许可证时的 `NOASSERTION` 标记。

## 帧 2：同目录重复生成一致性对比

- **操作**：对同一未改动目录再次执行 `sbom_generate`。
- **画面重点**：展示两次生成的 `rootHash` 完全一致（无时间戳漂移），证明结果可复现。

## 帧 3：完整性校验通过与异常检出

- **操作**：先对原目录执行 `sbom_verify`（`verified: true`），随后人为修改一个文件并新增一个临时文件再次校验。
- **画面重点**：清晰对比 `verified: false` 下的 `changed`、`extra`、`missing` 分类列表，并说明目录内 SBOM 文件自身已被自动忽略。

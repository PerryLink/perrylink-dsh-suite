# `@perrylink/dsh-contracts`

> **Zero-Runtime Contracts · 非 DSH 终端插件**

Zero-runtime JSON Schema and TypeScript type definitions for the PerryLink DSH plugin family (`perrylink.report/v1`).

- Consumers must depend on this package strictly via `devDependencies` and `import type`.
- Host-side Markdown/JSON rendering is provided by `dsh-check-pack` (`ctx.reportRender`) so the 53 compliance checkers never incur runtime diamond dependencies.

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`）。

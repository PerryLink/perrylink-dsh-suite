# `@perrylink/dsh-contracts`

> **Zero-Runtime Contracts · 非 DSH 终端插件**

Zero-runtime JSON Schema and TypeScript type definitions for the PerryLink DSH plugin family (`perrylink.report/v1`).

- Consumers must depend on this package strictly via `devDependencies` and `import type`.
- Host-side Markdown/JSON rendering is provided by `dsh-check-pack` (`ctx.reportRender`) so the 53 compliance checkers never incur runtime diamond dependencies.

/**
 * Zero-runtime TypeScript contracts for `@perrylink/dsh-contracts`.
 * Consumers import strictly via `import type` / `devDependencies`.
 */

export type PerrylinkReportSchemaId = 'perrylink.report/v1'
export type ReportSeverity = 'error' | 'warn' | 'info'
export type ReportBasisKind = 'direct' | 'derived'
export type ReportVerdict = 'PASS' | 'FAIL' | 'INCOMPLETE'

export interface ReportV1Finding {
  readonly rule_id: string
  readonly severity: ReportSeverity
  readonly message: string
  readonly basis_kind?: ReportBasisKind
  readonly location?: string
}

export interface PerrylinkReportV1 {
  readonly schema: PerrylinkReportSchemaId
  readonly plugin: string
  readonly target: string
  readonly generated_at: string
  readonly verdict: ReportVerdict
  readonly checks_run: number
  readonly skipped: number
  readonly findings: readonly ReportV1Finding[]
}

export interface HostReportRenderService {
  render(report: PerrylinkReportV1, options?: { format?: 'markdown' | 'json' }): string
}

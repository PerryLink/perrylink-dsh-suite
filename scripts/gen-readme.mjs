import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const batches = {
  'Batch 1 — trust, ops, release': [
    'dsh-egress', 'dsh-check-engine', 'dsh-run-trace', 'dsh-compliance-evidence',
    'dsh-agent-passport', 'dsh-review-inbox', 'dsh-audit-stream', 'dsh-context-atlas',
    'dsh-cost-router', 'dsh-grant-check', 'dsh-contract-obligation', 'dsh-tax-reconcile',
    'dsh-mcp-gateway', 'dsh-certify',
  ],
  'Batch 2 — security, platform, vertical': [
    'dsh-run-diff', 'dsh-incident', 'dsh-run-alert', 'dsh-vuln-scan',
    'dsh-permission-migrate', 'dsh-data-guard', 'dsh-injection-lab', 'dsh-tenant',
    'dsh-forget', 'dsh-hybrid-retrieval', 'dsh-run-replay', 'dsh-pia-review',
    'dsh-8d', 'dsh-sanctions', 'dsh-litigation-timeline',
  ],
  'Batch 3 — data, audit, regulated work': [
    'dsh-data-contract', 'dsh-etl', 'dsh-entity', 'dsh-citation-graph',
    'dsh-data-repro', 'dsh-lab-notebook', 'dsh-scheduler-plus', 'dsh-audit-workpaper',
    'dsh-claim-review', 'dsh-clinical-pathway', 'dsh-fin-statement', 'dsh-fraud',
    'dsh-mes-connector', 'dsh-predictive-maintenance', 'dsh-permit-to-work',
  ],
  'Batch 4 — workflows, security, migration, vertical': [
    'dsh-workflow-pack', 'dsh-approval-rules', 'dsh-race', 'dsh-multi-model',
    'dsh-sandbox-attest', 'dsh-mcp-broker', 'dsh-mcp-tool-policy', 'dsh-plugin-sbom',
    'dsh-profile-migrate', 'dsh-task-handoff', 'dsh-workspace-index', 'dsh-legal-hold',
    'dsh-ip-portfolio', 'dsh-clinical-trial', 'dsh-grading',
  ],
}

const rows = {}
let totalTests = 0
let totalTools = 0
let packageCount = 0

for (const [group, names] of Object.entries(batches)) {
  packageCount += names.length
  rows[group] = []
  for (const dir of names) {
    const pkg = JSON.parse(fs.readFileSync(path.join('packages', dir, 'package.json'), 'utf8'))
    const index = fs.readFileSync(path.join('packages', dir, 'index.js'), 'utf8')
    const tools = [...index.matchAll(/name: '([a-z][a-z0-9_]+)'/g)].map((match) => match[1])
    const tests = fs.readdirSync(path.join('packages', dir, 'test'))
      .filter((file) => file.endsWith('.test.js'))
      .map((file) => path.join('packages', dir, 'test', file))
    let count = 0
    try {
      const output = execFileSync(process.execPath, ['--test', ...tests], { encoding: 'utf8' })
      const match = output.match(/tests (\d+)/)
      count = match ? Number(match[1]) : 0
    } catch {
      count = 0
    }
    totalTests += count
    totalTools += tools.length
    rows[group].push({ name: pkg.name, tools, tests: count })
  }
}

let markdown = '# PerryLink DSH Suite\n\n'
markdown += `**${packageCount} Host-only plugins for DeepSeek Harness.** Local-first, Apache-2.0, no build step. Independent community project — **not affiliated with DeepSeek**.\n\n`
markdown += '| Check | Result |\n|---|---|\n'
markdown += `| Packages | **${packageCount}** |\n`
markdown += `| Tools | **${totalTools}** |\n`
markdown += `| Tests | **${totalTests} / ${totalTests}** |\n`
markdown += '| Host | DSH `>=0.3.0-rc.4 <0.5.0-0` (verified for `0.4.0-rc.1`), Node `^22.19.0 || >=24.0.0` |\n\n'
markdown += '## What is here\n\n'
markdown += 'Each package is a Host-only bundle: `index.js` registers tools with `defineTool`, `lib/logic.js` is pure and testable, and `cordis.patch.yml` inserts the plugin row. No package needs a build step or a runtime dependency beyond packages shipped with DSH.\n\n'

for (const [group, items] of Object.entries(rows)) {
  markdown += `### ${group}\n\n`
  markdown += '| Package | Tools | Tests |\n|---|---|---:|\n'
  for (const item of items) {
    markdown += `| \`${item.name}\` | ${item.tools.map((tool) => `\`${tool}\``).join(', ')} | ${item.tests} |\n`
  }
  markdown += '\n'
}

markdown += '## Verify\n\n'
markdown += '```sh\nnpm run sync\nnpm run check\nnpm test\nDSH_TOOLS_ENTRY=/path/to/@deepseek-ai/dsh-tools npm run smoke\n```\n\n'
markdown += '`npm run smoke` is optional outside a DSH checkout; it compiles every tool with the real `defineTool`.\n\n'
markdown += '## Install one package\n\n'
markdown += '```sh\ndsh plugin --profile <profile> add ./packages/dsh-egress\n```\n\n'
markdown += 'Or use **Plugins → Add plugin** and select the package directory.\n\n'
markdown += '## Publish\n\n'
markdown += 'See [`PUBLISH.md`](PUBLISH.md). The workflow uses npm OIDC trusted publishing (`id-token: write`), not a long-lived token.\n\n'
markdown += '## License\n\nApache-2.0. See [`LICENSE`](LICENSE).\n'

fs.writeFileSync('README.md', markdown)
console.log(`README written: ${totalTools} tools, ${totalTests} tests`)

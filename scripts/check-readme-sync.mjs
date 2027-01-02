import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const STD_READMES = [
  'README.md',
  'README-zh-TW.md',
  'README-en.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
];

const CANONICAL_SWITCHER =
  '[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)';

const PLACEHOLDER = 'HTTPS_' + 'SCHEME://';

const UPGRADED_SUBPACKAGES = [
  // Batch M6
  'dsh-8d',
  'dsh-agent-passport',
  'dsh-approval-rules',
  'dsh-audit-stream',
  'dsh-audit-workpaper',
  'dsh-certify',
  'dsh-check-engine',
  'dsh-citation-graph',
  'dsh-claim-review',
  // Batch M7
  'dsh-clinical-pathway',
  'dsh-clinical-trial',
  'dsh-compliance-evidence',
  'dsh-context-atlas',
  'dsh-contract-obligation',
  'dsh-cost-router',
  'dsh-data-contract',
  'dsh-data-guard',
  'dsh-data-repro',
  // Batch M8
  'dsh-egress',
  'dsh-entity',
  'dsh-etl',
  'dsh-forget',
  'dsh-fraud',
  'dsh-grading',
  'dsh-grant-check',
  'dsh-hybrid-retrieval',
  'dsh-incident',
  // Batch M9
  'dsh-injection-lab',
  'dsh-ip-portfolio',
  'dsh-lab-notebook',
  'dsh-legal-hold',
  'dsh-litigation-timeline',
  'dsh-llm-jury',
  'dsh-mcp-broker',
  'dsh-mcp-gateway',
  'dsh-mcp-tool-policy',
  // Batch M10
  'dsh-mes-connector',
  'dsh-permission-migrate',
  'dsh-permit-to-work',
  'dsh-pia-review',
  'dsh-plugin-sbom',
  'dsh-predictive-maintenance',
  'dsh-profile-migrate',
  'dsh-race',
  'dsh-run-alert',
  'dsh-run-diff',
  // Batch M11
  'dsh-run-replay',
  'dsh-run-trace',
  'dsh-sandbox-attest',
  'dsh-scheduler-plus',
  'dsh-task-handoff',
  'dsh-tax-reconcile',
  'dsh-tenant',
  'dsh-vuln-scan',
  'dsh-workflow-pack',
  'dsh-workspace-index',
];

const EXTRA_REQUIRED_FILES = {
  'dsh-egress': ['examples'],
  'dsh-grant-check': ['checklists'],
  'dsh-workflow-pack': ['templates'],
};

const TARGETS = [
  {
    name: 'root',
    dir: ROOT,
    isRoot: true,
    installToken: 'dsh plugin --profile <name> add dsh-egress',
    expectedH2: 4,
    expectedPluginRows: 59,
  },
  ...UPGRADED_SUBPACKAGES.map((dirName) => {
    const dir = path.join(ROOT, 'packages', dirName);
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    return {
      name: dirName,
      pkgName: pkg.name,
      dir,
      isRoot: false,
      installToken: `dsh plugin --profile <name> add ${pkg.name}`,
      expectedH2: 5,
    };
  }),
];

function countH2OutsideFences(content) {
  const lines = content.split(/\r?\n/);
  let inFence = false;
  let count = 0;
  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && /^## /.test(line)) {
      count += 1;
    }
  }
  return count;
}

const errors = [];

for (const target of TARGETS) {
  const legacyZh = path.join(target.dir, 'README-zh.md');
  if (fs.existsSync(legacyZh)) {
    errors.push(`${target.name}: unexpected README-zh.md found on disk`);
  }

  for (const readme of STD_READMES) {
    const filePath = path.join(target.dir, readme);
    if (!fs.existsSync(filePath)) {
      errors.push(`${target.name}: missing ${readme}`);
      continue;
    }
    const text = fs.readFileSync(filePath, 'utf8');
    if (!text.includes(CANONICAL_SWITCHER)) {
      errors.push(`${target.name}/${readme}: missing canonical 11-language switcher`);
    }
    if (text.includes(PLACEHOLDER)) {
      errors.push(`${target.name}/${readme}: contains unresolved placeholder`);
    }
    if (!text.includes(target.installToken)) {
      errors.push(`${target.name}/${readme}: missing install command "${target.installToken}"`);
    }
    const h2Count = countH2OutsideFences(text);
    if (h2Count !== target.expectedH2) {
      errors.push(`${target.name}/${readme}: expected ${target.expectedH2} H2 headings, got ${h2Count}`);
    }
    if (target.isRoot) {
      if (!text.includes('<!-- automd:compat -->') || !text.includes('<!-- /automd:compat -->')) {
        errors.push(`${target.name}/${readme}: missing automd:compat markers`);
      }
      const rows = text.match(/^\| `dsh-[a-z0-9-]+` \|/gm) || [];
      if (rows.length !== target.expectedPluginRows) {
        errors.push(`${target.name}/${readme}: expected ${target.expectedPluginRows} plugin table rows, got ${rows.length}`);
      }
    }
  }

  for (const docRel of ['docs/MARKET-zh.md', 'docs/MARKET-en.md', 'docs/SCREENSHOT-STORYBOARD.md']) {
    const docPath = path.join(target.dir, docRel);
    if (!fs.existsSync(docPath)) {
      errors.push(`${target.name}: missing ${docRel}`);
    }
  }

  if (!target.isRoot) {
    const pkgPath = path.join(target.dir, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const files = Array.isArray(pkg.files) ? pkg.files : [];
    for (const req of [...STD_READMES, 'docs', 'locale/*.json', ...(EXTRA_REQUIRED_FILES[target.name] || [])]) {
      if (!files.includes(req)) {
        errors.push(`${target.name}/package.json: files[] missing "${req}"`);
      }
    }
    if (files.includes('README-zh.md')) {
      errors.push(`${target.name}/package.json: files[] must not include README-zh.md`);
    }
    const zhLocale = JSON.parse(fs.readFileSync(path.join(target.dir, 'locale/zh.json'), 'utf8'));
    const enLocale = JSON.parse(fs.readFileSync(path.join(target.dir, 'locale/en.json'), 'utf8'));
    if (zhLocale?.meta?.detail !== 'docs/MARKET-zh.md') {
      errors.push(`${target.name}/locale/zh.json: meta.detail must be "docs/MARKET-zh.md"`);
    }
    if (enLocale?.meta?.detail !== 'docs/MARKET-en.md') {
      errors.push(`${target.name}/locale/en.json: meta.detail must be "docs/MARKET-en.md"`);
    }
  }
}

if (errors.length > 0) {
  console.error(`readme-sync: FAIL (${errors.length} issue(s))`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

const subCount = TARGETS.length - 1;
console.log(
  `readme-sync: PASS (${TARGETS.length} targets, ${TARGETS.length * STD_READMES.length} standard READMEs, canonical 11-language switcher, H2/install/market docs parity, ${subCount} subpackage files[] & locale verified)`
);

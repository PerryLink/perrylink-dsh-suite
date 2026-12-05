import test from 'node:test'
import assert from 'node:assert/strict'
import {
  BOM_FORMAT,
  NOASSERTION,
  computeRootHash,
  generateSbom,
  normalizePath,
  sha256,
  verifySbom,
} from '../lib/logic.js'

const pkg = {
  name: 'dsh-demo',
  version: '1.2.3',
  license: 'Apache-2.0',
  description: 'Demo plugin',
}

const files = [
  { path: 'index.js', content: 'export default 1\n' },
  { path: 'README.md', content: '# demo\n' },
]

test('generateSbom returns deterministic file components with inherited metadata', () => {
  const sbom = generateSbom(pkg, files)
  assert.equal(sbom.bomFormat, BOM_FORMAT)
  assert.equal(sbom.specVersion, '1.0')
  assert.equal(sbom.metadata.name, 'dsh-demo')
  assert.equal(sbom.metadata.version, '1.2.3')
  assert.equal(sbom.metadata.license, 'Apache-2.0')
  assert.equal(sbom.metadata.componentCount, 2)
  assert.match(sbom.metadata.rootHash, /^[a-f0-9]{64}$/)

  assert.deepEqual(sbom.components.map((component) => component.name), ['README.md', 'index.js'])
  assert.deepEqual(sbom.components[0], {
    name: 'README.md',
    version: '1.2.3',
    license: 'Apache-2.0',
    hash: sha256('# demo\n'),
    size: 7,
  })
})

test('component hashes match sha256 of the exact content', () => {
  const sbom = generateSbom(pkg, [{ path: 'hello.txt', content: 'hello' }])
  assert.equal(sbom.components[0].hash, '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824')
  assert.equal(sbom.components[0].size, 5)
})

test('generation is stable across file order, key order, and separators', () => {
  const a = generateSbom(
    { version: '1.2.3', license: 'Apache-2.0', name: 'dsh-demo' },
    [{ path: 'src\\a.js', content: 'a' }, { path: './README.md', content: '# demo\n' }],
  )
  const b = generateSbom(pkg, {
    'README.md': '# demo\n',
    'src/a.js': 'a',
  })
  assert.deepEqual(a.components, b.components)
  assert.equal(a.metadata.rootHash, b.metadata.rootHash)
})

test('license objects, license arrays, and missing licenses are normalized', () => {
  assert.equal(
    generateSbom({ ...pkg, license: { type: 'MIT' } }, files).metadata.license,
    'MIT',
  )
  assert.equal(
    generateSbom({ ...pkg, license: undefined, licenses: [{ type: 'MIT' }, 'Apache-2.0'] }, files).metadata.license,
    'MIT OR Apache-2.0',
  )
  assert.equal(
    generateSbom({ name: 'p', version: '1.0.0' }, files).metadata.license,
    NOASSERTION,
  )
})

test('metadata lists declared dependencies without resolving them', () => {
  const sbom = generateSbom({
    ...pkg,
    dependencies: { zeta: '^2.0.0', alpha: '^1.0.0' },
    devDependencies: { test: '*' },
    peerDependencies: { runtime: '>=1' },
  }, files)
  assert.deepEqual(sbom.metadata.dependencies, [
    { name: 'alpha', version: '^1.0.0', scope: 'dependencies' },
    { name: 'runtime', version: '>=1', scope: 'peerDependencies' },
    { name: 'test', version: '*', scope: 'devDependencies' },
    { name: 'zeta', version: '^2.0.0', scope: 'dependencies' },
  ])
})

test('hash-only entries are accepted and duplicate paths keep the last hash', () => {
  const sbom = generateSbom(pkg, [
    { path: 'a.js', content: 'first' },
    { path: './a.js', content: 'second' },
    { name: 'b.js', hash: 'F'.repeat(64) },
  ])
  assert.equal(sbom.components.length, 2)
  assert.equal(sbom.components[0].hash, sha256('second'))
  assert.equal(sbom.components[1].hash, 'f'.repeat(64))
})

test('entries without a path or a usable hash are skipped', () => {
  const sbom = generateSbom(pkg, [
    { path: 'no-content.js' },
    { path: '', content: 'orphan' },
    'junk',
    null,
    { path: 'ok.js', content: 'ok' },
  ])
  assert.deepEqual(sbom.components.map((component) => component.name), ['ok.js'])
  assert.equal(sbom.metadata.componentCount, 1)
})

test('normalizePath strips leading ./ and normalizes backslashes and duplicate slashes', () => {
  assert.equal(normalizePath('./src\\lib//a.js'), 'src/lib/a.js')
  assert.equal(normalizePath('src/lib/a.js'), 'src/lib/a.js')
})

test('verifySbom passes for identical content and reports checked components', () => {
  const sbom = generateSbom(pkg, files)
  const result = verifySbom(sbom, files)
  assert.equal(result.verified, true)
  assert.equal(result.valid, true)
  assert.equal(result.checked, 2)
  assert.deepEqual(result.missing, [])
  assert.deepEqual(result.changed, [])
  assert.deepEqual(result.extra, [])
  assert.equal(result.name, 'dsh-demo')
})

test('verifySbom reports missing, changed, and extra files', () => {
  const sbom = generateSbom(pkg, files)
  const result = verifySbom(sbom, [
    { path: 'README.md', content: '# changed\n' },
    { path: 'extra.txt', content: 'new' },
  ])
  assert.equal(result.verified, false)
  assert.deepEqual(result.missing, ['index.js'])
  assert.deepEqual(result.extra, ['extra.txt'])
  assert.equal(result.changed.length, 1)
  assert.equal(result.changed[0].name, 'README.md')
  assert.equal(result.changed[0].expected, sha256('# demo\n'))
  assert.equal(result.changed[0].actual, sha256('# changed\n'))
})

test('verifySbom accepts another generated SBOM as the actual state', () => {
  const baseline = generateSbom(pkg, files)
  const same = generateSbom(pkg, [...files].reverse())
  assert.equal(verifySbom(baseline, same).verified, true)
  const changed = generateSbom(pkg, [{ path: 'index.js', content: 'changed' }])
  const result = verifySbom(baseline, changed)
  assert.equal(result.verified, false)
  assert.deepEqual(result.missing, ['README.md'])
  assert.deepEqual(result.extra, [])
  assert.deepEqual(result.changed.map((item) => item.name), ['index.js'])
})

test('verifySbom tolerates malformed SBOM and actual inputs', () => {
  const malformedJson = verifySbom('{not json', files)
  assert.equal(malformedJson.valid, false)
  assert.match(malformedJson.error, /not valid JSON/)

  const missingComponents = verifySbom({ metadata: {} }, files)
  assert.equal(missingComponents.valid, false)
  assert.match(missingComponents.error, /components/)

  const baseline = generateSbom(pkg, files)
  const badActual = verifySbom(baseline, null)
  assert.equal(badActual.verified, false)
  assert.deepEqual(badActual.missing, ['README.md', 'index.js'])
  assert.match(badActual.error, /actual/)

  const badComponent = verifySbom({ components: [{ name: 'a.js', hash: 'nope' }] }, [])
  assert.equal(badComponent.valid, false)
  assert.equal(badComponent.verified, false)
  assert.match(badComponent.error, /malformed/)
})

test('computeRootHash is order-sensitive over the supplied component list', () => {
  const sbom = generateSbom(pkg, files)
  assert.equal(computeRootHash(sbom.components), sbom.metadata.rootHash)
  assert.notEqual(
    computeRootHash([...sbom.components].reverse()),
    sbom.metadata.rootHash,
  )
})

import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import {
  attest,
  canonicalJson,
  drift,
  hashEnv,
  normalizeAttestation,
  validateAttestation,
} from '../lib/logic.js'

const baseConfig = {
  sandboxMode: 'workspace-write',
  network: {
    mode: 'proxy',
    allow: ['https://docs.example.com', 'https://api.example.com'],
    deny: ['https://metadata.example.com'],
  },
  filesystem: {
    mode: 'workspace',
    read: ['/workspace'],
    write: ['/workspace'],
  },
  allowedTools: ['shell', 'read_file'],
  deniedTools: ['network_fetch'],
}

test('attest returns a normalized attestation, canonical JSON, and sha256', () => {
  const result = attest(baseConfig)
  assert.equal(result.attestation.sandboxMode, 'workspace-write')
  assert.deepEqual(result.attestation.allowedTools, ['read_file', 'shell'])
  assert.deepEqual(result.attestation.network.allow, [
    'https://api.example.com',
    'https://docs.example.com',
  ])
  assert.match(result.hash, /^[a-f0-9]{64}$/)
  assert.equal(
    result.hash,
    crypto.createHash('sha256').update(result.canonical).digest('hex'),
  )
})

test('attest is deterministic regardless of object key and array order', () => {
  const reordered = {
    deniedTools: ['network_fetch'],
    allowedTools: ['read_file', 'shell'],
    filesystem: { write: ['/workspace'], read: ['/workspace'], mode: 'workspace' },
    network: {
      deny: ['https://metadata.example.com'],
      allow: ['https://api.example.com', 'https://docs.example.com'],
      mode: 'proxy',
    },
    sandboxMode: 'workspace-write',
  }
  assert.equal(attest(baseConfig).hash, attest(reordered).hash)
  assert.equal(attest(baseConfig).canonical, attest(reordered).canonical)
})

test('envHash hashes environment values without exposing them', () => {
  const result = attest({ ...baseConfig, env: { API_TOKEN: 'super-secret', HOME: '/home/a' } })
  assert.equal(result.hash.length, 64)
  assert.equal(result.canonical.includes('super-secret'), false)
  assert.equal(result.canonical.includes('/home/a'), false)
  assert.equal(result.attestation.envHash, hashEnv({ HOME: '/home/a', API_TOKEN: 'super-secret' }))
  assert.notEqual(hashEnv({ API_TOKEN: 'a' }), hashEnv({ API_TOKEN: 'b' }))
})

test('an explicit envHash is preserved, lowercased, and never recomputed', () => {
  const envHash = 'A'.repeat(64).toLowerCase()
  const result = attest({ ...baseConfig, env: { IGNORED: 'yes' }, envHash })
  assert.equal(result.attestation.envHash, envHash)
})

test('malformed config falls back to unknown defaults instead of throwing', () => {
  const result = attest(null)
  assert.equal(result.attestation.sandboxMode, 'unknown')
  assert.deepEqual(result.attestation.network, { mode: 'unknown', allow: [], deny: [] })
  assert.deepEqual(result.attestation.filesystem, { mode: 'unknown', read: [], write: [] })
  assert.deepEqual(result.attestation.allowedTools, [])
  assert.match(result.attestation.envHash, /^[a-f0-9]{64}$/)
})

test('short-form network and filesystem arrays are normalized', () => {
  const result = attest({
    sandboxMode: 'read-only',
    network: ['https://api.example.com'],
    filesystem: ['/workspace'],
  })
  assert.deepEqual(result.attestation.network, {
    mode: 'custom',
    allow: ['https://api.example.com'],
    deny: [],
  })
  assert.deepEqual(result.attestation.filesystem, {
    mode: 'custom',
    read: ['/workspace'],
    write: [],
  })
})

test('validateAttestation accepts a generated attestation', () => {
  const result = attest(baseConfig)
  const check = validateAttestation(result.attestation)
  assert.equal(check.valid, true)
  assert.deepEqual(check.errors, [])
  assert.equal(validateAttestation(result).valid, true)
})

test('validateAttestation reports malformed fields', () => {
  const check = validateAttestation({
    sandboxMode: '',
    network: 'proxy',
    filesystem: { mode: 'workspace', read: 'nope', write: [1] },
    allowedTools: ['read_file', ''],
    deniedTools: 'shell',
    envHash: 'not-a-hash',
  })
  assert.equal(check.valid, false)
  const fields = check.errors.map((error) => error.field)
  assert.ok(fields.includes('sandboxMode'))
  assert.ok(fields.includes('network'))
  assert.ok(fields.includes('filesystem.read'))
  assert.ok(fields.includes('filesystem.write[0]'))
  assert.ok(fields.includes('allowedTools[1]'))
  assert.ok(fields.includes('deniedTools'))
  assert.ok(fields.includes('envHash'))
})

test('validateAttestation warns on unknown fields and tool overlap', () => {
  const check = validateAttestation({
    ...normalizeAttestation(baseConfig),
    allowedTools: ['shell'],
    deniedTools: ['shell'],
    extra: true,
  })
  assert.equal(check.valid, true)
  assert.ok(check.warnings.some((warning) => warning.field === 'extra'))
  assert.ok(check.warnings.some((warning) => warning.field === 'deniedTools'))
})

test('drift reports no changes for equivalent attestations', () => {
  const baseline = attest(baseConfig)
  const reordered = attest({
    ...baseConfig,
    network: { ...baseConfig.network, allow: [...baseConfig.network.allow].reverse() },
  })
  const result = drift(baseline, reordered)
  assert.equal(result.drifted, false)
  assert.deepEqual(result.changed, [])
  assert.equal(result.count, 0)
})

test('drift reports changed fields with normalized before and after values', () => {
  const baseline = attest(baseConfig)
  const current = attest({
    ...baseConfig,
    sandboxMode: 'read-only',
    allowedTools: ['read_file'],
    env: { API_TOKEN: 'rotated' },
  })
  const result = drift(baseline, current)
  assert.equal(result.drifted, true)
  assert.deepEqual(result.changed, ['sandboxMode', 'allowedTools', 'envHash'])
  assert.equal(result.count, 3)
  assert.equal(result.baselineValid, true)
  assert.equal(result.currentValid, true)
  assert.equal(result.details[0].before, 'workspace-write')
  assert.equal(result.details[0].after, 'read-only')
  assert.deepEqual(result.details[1].after, ['read_file'])
})

test('drift accepts an attestation envelope and flags malformed snapshots', () => {
  const baseline = attest(baseConfig)
  const result = drift({ attestation: baseline.attestation }, normalizeAttestation(baseConfig))
  assert.equal(result.drifted, false)
  assert.equal(result.baselineValid, true)

  const malformed = drift(baseline, { sandboxMode: 42 })
  assert.equal(malformed.currentValid, false)
  assert.ok(malformed.currentErrors.length > 0)
})

test('canonicalJson sorts object keys and array items recursively', () => {
  assert.equal(canonicalJson({ b: 1, a: [2, 1] }), '{"a":[1,2],"b":1}')
  assert.equal(canonicalJson({ a: undefined }), '{"a":null}')
})

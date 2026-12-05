import test from 'node:test'
import assert from 'node:assert/strict'
import {
  domainMatches,
  evaluate,
  normalizePolicy,
  parseTarget,
  summarizeAudit,
} from '../lib/logic.js'

const policy = normalizePolicy({
  default: 'deny',
  rules: [
    { id: 'allow-api', action: 'allow', domains: ['api.example.com'], methods: ['GET', 'POST'] },
    { id: 'allow-any-sub', action: 'allow', domains: ['*.example.org'] },
    { id: 'ask-upload', action: 'ask', domains: ['upload.example.net'], pathPrefix: '/v1' },
    { id: 'deny-metadata', action: 'deny', domains: ['169.254.169.254'] },
  ],
})

test('domain matching supports exact, wildcard, and root wildcard', () => {
  assert.equal(domainMatches('api.example.com', 'api.example.com'), true)
  assert.equal(domainMatches('*.example.org', 'a.example.org'), true)
  assert.equal(domainMatches('*.example.org', 'example.org'), true)
  assert.equal(domainMatches('*.example.org', 'a.b.example.org'), true)
  assert.equal(domainMatches('*.example.org', 'evil-example.org'), false)
  assert.equal(domainMatches('*', 'anything.test'), true)
})

test('parseTarget normalizes method, port, and path', () => {
  const target = parseTarget({ url: 'https://api.example.com/v1/items?q=1', method: 'post' })
  assert.equal(target.method, 'POST')
  assert.equal(target.host, 'api.example.com')
  assert.equal(target.port, 443)
  assert.equal(target.path, '/v1/items')
})

test('allow rule matches method and host', () => {
  const result = evaluate({ url: 'https://api.example.com/v1/items', method: 'GET' }, policy)
  assert.equal(result.action, 'allow')
  assert.deepEqual(result.matchedRules.map((rule) => rule.id), ['allow-api'])
})

test('non-matching method falls back to default deny', () => {
  const result = evaluate({ url: 'https://api.example.com/v1/items', method: 'DELETE' }, policy)
  assert.equal(result.action, 'deny')
  assert.equal(result.matchedRules.length, 0)
})

test('ask rule wins over allow when both match', () => {
  const result = evaluate({ url: 'https://upload.example.net/v1/file', method: 'POST' }, policy)
  assert.equal(result.action, 'ask')
})

test('deny wins over allow when both match', () => {
  const result = evaluate(
    { url: 'https://api.example.com/v1/items', method: 'GET' },
    normalizePolicy({
      default: 'allow',
      rules: [
        { id: 'allow-all', action: 'allow', domains: ['*'] },
        { id: 'deny-one', action: 'deny', domains: ['api.example.com'] },
      ],
    }),
  )
  assert.equal(result.action, 'deny')
})

test('summarizeAudit counts actions, hosts, and malformed lines', () => {
  const summary = summarizeAudit([
    { action: 'allow', host: 'a.test', method: 'GET' },
    { action: 'deny', host: 'a.test', method: 'POST' },
    { action: 'ask', host: 'b.test', method: 'GET' },
    { malformed: true, raw: 'not json' },
  ])
  assert.equal(summary.total, 4)
  assert.equal(summary.malformed, 1)
  assert.equal(summary.byAction.allow, 1)
  assert.equal(summary.byAction.deny, 1)
  assert.equal(summary.byAction.ask, 1)
  assert.equal(summary.topHosts[0].host, 'a.test')
})

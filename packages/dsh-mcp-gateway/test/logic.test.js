import test from 'node:test'
import assert from 'node:assert/strict'
import {
  addServer,
  auditRecord,
  checkTool,
  matchPattern,
  normalizeRegistry,
  normalizeServer,
} from '../lib/logic.js'

const registry = normalizeRegistry({
  servers: [
    {
      name: 'files',
      transport: 'stdio',
      command: 'mcp-files',
      tools: ['read_*', 'write_file'],
      allow: ['read_*'],
      deny: ['write_*'],
      risk: 'low',
    },
    {
      name: 'search',
      transport: 'http',
      url: 'https://mcp.example.com',
      tools: ['search', 'fetch'],
      risk: 'high',
    },
  ],
})

test('normalizeRegistry keeps valid servers, defaults transport, and drops duplicates', () => {
  const normalized = normalizeRegistry({
    servers: [
      { name: 'a', command: 'cmd-a', tools: ['x'] },
      { name: 'b', url: 'https://b.example', risk: 'critical' },
      { name: 'a', command: 'cmd-again' },
      { command: 'no-name' },
      null,
    ],
  })
  assert.equal(normalized.servers.length, 2)
  assert.equal(normalized.servers[0].transport, 'stdio')
  assert.equal(normalized.servers[1].transport, 'http')
  assert.equal(normalized.servers[1].risk, 'critical')
  assert.equal(normalized.servers[1].tools.length, 0)
  assert.equal(normalizeServer({ name: 'x', risk: 'nope' }).risk, 'medium')
})

test('matchPattern supports exact, prefix, and wildcard patterns', () => {
  assert.equal(matchPattern('read_file', 'read_file'), true)
  assert.equal(matchPattern('read_*', 'read_file'), true)
  assert.equal(matchPattern('read_*', 'write_file'), false)
  assert.equal(matchPattern('*', 'anything'), true)
  assert.equal(matchPattern('*file', 'write_file'), true)
  assert.equal(matchPattern('read_file', 'read_file_extra'), false)
})

test('deny rules win over allow rules', () => {
  const result = checkTool(registry, { server: 'files', tool: 'write_file' })
  assert.equal(result.action, 'deny')
  assert.equal(result.matched, 'deny:write_*')
  assert.match(result.reason, /denied/)
})

test('allow rules permit calls even when risk is high', () => {
  const result = checkTool(
    addServer(registry, {
      name: 'search',
      transport: 'http',
      url: 'https://mcp.example.com',
      tools: ['search', 'fetch'],
      allow: ['fetch'],
      risk: 'high',
    }).registry,
    { server: 'search', tool: 'fetch' },
  )
  assert.equal(result.action, 'allow')
  assert.equal(result.matched, 'allow:fetch')
})

test('declared low-risk tools are allowed without an explicit allow rule', () => {
  const lowRisk = addServer(registry, {
    name: 'low',
    transport: 'stdio',
    command: 'mcp-low',
    tools: ['read_*'],
    risk: 'low',
  }).registry
  const result = checkTool(lowRisk, { server: 'low', tool: 'read_file' })
  assert.equal(result.action, 'allow')
  assert.equal(result.matched, 'tools:read_*')
})

test('declared medium/high-risk tools ask for confirmation', () => {
  const result = checkTool(registry, { server: 'search', tool: 'search' })
  assert.equal(result.action, 'ask')
  assert.equal(result.risk, 'high')
  assert.match(result.reason, /risk is high/)
})

test('undeclared tools are denied and unregistered servers never pass', () => {
  const undeclared = checkTool(registry, { server: 'files', tool: 'delete_file' })
  assert.equal(undeclared.action, 'deny')
  assert.equal(undeclared.matched, 'tools')

  const unknownServer = checkTool(registry, { server: 'missing', tool: 'read_file' })
  assert.equal(unknownServer.action, 'deny')
  assert.equal(unknownServer.matched, 'server')

  const missingInput = checkTool(registry, {})
  assert.equal(missingInput.action, 'deny')
  assert.equal(missingInput.matched, 'input')
})

test('a server with no declared tools asks instead of guessing', () => {
  const result = checkTool(
    { servers: [{ name: 'empty', transport: 'http', url: 'https://e.example', tools: [] }] },
    { server: 'empty', tool: 'anything' },
  )
  assert.equal(result.action, 'ask')
  assert.equal(result.matched, 'tools')
})

test('addServer adds new servers and replaces existing ones immutably', () => {
  const added = addServer(registry, {
    name: 'db',
    transport: 'stdio',
    command: 'mcp-db',
    tools: ['query'],
    risk: 'medium',
  })
  assert.equal(added.added, true)
  assert.equal(added.updated, false)
  assert.equal(added.error, null)
  assert.equal(added.registry.servers.length, 3)
  assert.equal(registry.servers.length, 2)

  const updated = addServer(added.registry, {
    name: 'db',
    transport: 'stdio',
    command: 'mcp-db-v2',
    tools: ['query'],
    risk: 'low',
  })
  assert.equal(updated.added, false)
  assert.equal(updated.updated, true)
  assert.equal(updated.registry.servers.length, 3)
  assert.equal(updated.registry.servers[2].command, 'mcp-db-v2')
  assert.equal(updated.registry.servers[2].risk, 'low')
})

test('addServer rejects invalid servers with a reason and no mutation', () => {
  const noName = addServer(registry, { transport: 'stdio', command: 'x' })
  assert.equal(noName.added, false)
  assert.match(noName.error, /name/)
  assert.equal(noName.registry.servers.length, 2)

  const noCommand = addServer(registry, { name: 'x', transport: 'stdio' })
  assert.match(noCommand.error, /command/)

  const badUrl = addServer(registry, { name: 'x', transport: 'http', url: 'ftp://x' })
  assert.match(badUrl.error, /http/)
})

test('auditRecord captures the decision fields and a timestamp', () => {
  const result = checkTool(registry, { server: 'files', tool: 'write_file' })
  const record = auditRecord(result, { source: 'test' })
  assert.equal(record.action, 'deny')
  assert.equal(record.server, 'files')
  assert.equal(record.tool, 'write_file')
  assert.equal(record.risk, 'low')
  assert.equal(record.source, 'test')
  assert.match(record.ts, /^\d{4}-\d{2}-\d{2}T/)
})

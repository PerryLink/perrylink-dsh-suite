# dsh-mcp-broker

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de registro local consultivo de leases MCP para emissão, revogação e listagem com TTL (versão `0.1.3`).

> Plugin independente de terceiros (mantido por `perrylink`). Não afiliado nem endossado pelo projeto principal DSH ou por fornecedores de cofres de segredos.

## O que faz

`dsh-mcp-broker` mantém um registro local em `.dsh-mcp/leases.json` e registra três ferramentas (também exporta `validateLease(broker, { id, server?, scopes? })` de `lib/logic.js`):

- `mcp_broker_issue`: acrescenta `{ server, scopes, ttlSeconds?, id? }`; TTL padrão `900s` limitado a `1–86400s`, remove duplicatas em `scopes` e `*` cobre qualquer escopo.
- `mcp_broker_revoke`: marca o lease como `revoked` (idempotente).
- `mcp_broker_list`: lista leases com status efetivo `active | revoked | expired`, filtros `server`/`status` e contagens; `expiresAt` ausente/inválido conta como `expired` e status desconhecido falha fechado como `revoked`.

## Instalação e requisitos

```bash
dsh plugin --profile <name> add dsh-mcp-broker
```

Ou a partir do monorepo via caminho local:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-broker
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Emita um lease local com `mcp_broker_issue`.
2. Liste leases ativos, expirados e revogados com `mcp_broker_list`.
3. Revogue de forma idempotente com `mcp_broker_revoke`.

## Limitações

- Apenas registro local consultivo; não se conecta a Vault, 1Password ou cofres de segredos.
- Não cria nem armazena credenciais/tokens, nem oferece assinatura criptográfica, evidência de adulteração, revogação central ou bloqueio de tráfego MCP.

## Documentação e licença

- [Referência detalhada](docs/DETAIL.md) · [Resumo de mercado (EN)](docs/MARKET-en.md) · [Resumo de mercado (ZH)](docs/MARKET-zh.md) · [Roteiro de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licença: Apache-2.0 ([LICENSE](LICENSE))

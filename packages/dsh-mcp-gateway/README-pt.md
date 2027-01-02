# dsh-mcp-gateway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH consultivo para registro local de servidores MCP, pré-verificação allow/deny/ask e auditoria JSONL (versão `0.1.1`).

> Plugin independente de terceiros (mantido por `perrylink`). Não afiliado nem endossado pelo projeto principal DSH ou por fornecedores de proxy MCP.

## O que faz

`dsh-mcp-gateway` gerencia `.dsh-mcp/registry.json` e `.dsh-mcp/audit.jsonl` e registra duas ferramentas:

- `mcp_registry`: `action: "list"` lê o registro; `action: "add"` insere ou substitui servidor com `transport` (`stdio`/`http`), conexão, `tools` declaradas, padrões glob `allow`/`deny` com `*` e nível `risk`.
- `mcp_check`: avalia `{ server, tool }`, grava a decisão em `.dsh-mcp/audit.jsonl` e retorna `action` (`allow | deny | ask`), `matched`, `reason` e `risk`. Precedência: (1) `deny` explícito bloqueia; (2) `allow` explícito libera mesmo com risco alto; (3) `tools` vazio → `ask`; (4) ferramenta fora de `tools` → `deny`; (5) risco declarado `low` → `allow`, `medium`/`high`/`critical` → `ask`.

## Instalação e requisitos

```bash
dsh plugin --profile <name> add dsh-mcp-gateway
```

Ou a partir do monorepo via caminho local:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-gateway
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Cadastre um servidor MCP com `mcp_registry` (`action: "add"`).
2. Execute `mcp_check` para `{ server, tool }` e registre a decisão em `.dsh-mcp/audit.jsonl`.

## Limitações

- Apenas pré-verificação consultiva, não é proxy MCP; não intercepta, inicia nem encaminha tráfego.
- Auditoria JSONL local sem assinatura; sem OAuth, armazenamento de segredos ou sincronização remota; rótulos de risco são fornecidos pelo operador.

## Documentação e licença

- [Referência detalhada](docs/DETAIL.md) · [Resumo de mercado (EN)](docs/MARKET-en.md) · [Resumo de mercado (ZH)](docs/MARKET-zh.md) · [Roteiro de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licença: Apache-2.0 ([LICENSE](LICENSE))

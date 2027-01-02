# dsh-mcp-tool-policy

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH consultivo somente leitura para avaliar e validar políticas de ferramentas MCP em `.dsh-mcp/policy.json` (versão `0.1.3`).

> Plugin independente de terceiros (mantido por `perrylink`). Não afiliado nem endossado pelo projeto principal DSH ou por fornecedores de proxy MCP.

## O que faz

`dsh-mcp-tool-policy` apenas lê `.dsh-mcp/policy.json` (não grava estado) e registra duas ferramentas:

- `mcp_policy_check`: avalia `{ server, tool }` e retorna ação vencedora (`allow`/`ask`/`deny`), IDs das regras correspondentes, motivo, padrão e se o padrão foi usado. Aceita `server` exato ou `*`, `tool` exato ou omitido/`*`, comparação sem distinção de maiúsculas e precedência **deny > ask > allow** (depois ordem de declaração); arquivo ausente usa política vazia com `ask`, JSON malformado gera erro e ações inválidas falham fechado na normalização.
- `mcp_policy_rules`: `mode: "list"` (padrão) retorna regras normalizadas e contagens; `mode: "validate"` retorna `valid`, `errors` e `warnings`.

## Instalação e requisitos

```bash
dsh plugin --profile <name> add dsh-mcp-tool-policy
```

Ou a partir do monorepo via caminho local:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-tool-policy
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`

## Uso rápido

1. Defina regras em `.dsh-mcp/policy.json`.
2. Valide ou liste regras com `mcp_policy_rules`.
3. Avalie `{ server, tool }` com `mcp_policy_check`.

## Limitações

- Ferramenta consultiva de decisão de política apenas; não é proxy MCP nem camada de bloqueio.
- Sem assinatura, detecção de adulteração, interface gráfica ou recarga automática.

## Documentação e licença

- [Referência detalhada](docs/DETAIL.md) · [Resumo de mercado (EN)](docs/MARKET-en.md) · [Resumo de mercado (ZH)](docs/MARKET-zh.md) · [Roteiro de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licença: Apache-2.0 ([LICENSE](LICENSE))

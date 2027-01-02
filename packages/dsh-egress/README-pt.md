# dsh-egress

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de política de saída por domínio e método HTTP com auditoria JSONL para DeepSeek Harness.** Avalia URL e método HTTP contra a política do workspace (`allow | deny | ask`) e registra uma entrada JSONL local. Ferramenta de decisão de política, não um proxy de rede. Plugin comunitário independente; **não afiliado à DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-egress
# Ou instalar de um diretório local
dsh plugin --profile <name> add ./packages/dsh-egress
```

Use na conversa, por exemplo:

> Execute `egress_check` para avaliar URL e método contra `.dsh-egress/policy.json` e `egress_audit` para resumir decisões recentes.

Remover:

```bash
dsh plugin --profile <name> remove dsh-egress
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `egress_check` | Avalia `{ url, method }` contra a política | Entradas `{ url, method }` e opcional `dryRun`; retorna `allow`/`deny`/`ask`, IDs de regras e grava auditoria salvo em `dryRun` |
| `egress_audit` | Resume o log local de auditoria | Lê `.dsh-egress/audit.jsonl`; retorna contagens por ação, principais hosts, métodos e decisões recentes |

## Política, estado e limites

- **Precedência**: `deny` > `ask` > `allow` > `default`; `*.example.org` casa com `example.org` e qualquer subdomínio.
- **Arquivos de estado**: `.dsh-egress/policy.json` e `.dsh-egress/audit.jsonl`.
- **Escopo**: **Não** intercepta tráfego de subprocessos shell, DNS ou provedores de modelos; exige chamar `egress_check` antes de efetuar a requisição.

## Compatibilidade e segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e permissões**: Host-only, sem rede; declara `tools:register`, `fs:read` e `fs:write`.
- **Mais documentação**: Veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).

# dsh-data-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de contratos de dados JSON e comparação de versões para DeepSeek Harness.** Valida objetos ou arrays JSON segundo regras de campos e compara duas versões de contrato antes do rollout. Plugin comunitário independente; **não afiliado à DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-data-contract
# Ou instalar de um diretório local
dsh plugin --profile <name> add ./packages/dsh-data-contract
```

Use na conversa, por exemplo:

> Execute `contract_validate` em `./data/users.json` com `.dsh-data-contract/contract.json` e `contract_diff` para comparar `v1.json` e `v2.json`.

Remover:

```bash
dsh plugin --profile <name> remove dsh-data-contract
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `contract_validate` | Valida objetos ou arrays JSON contra regras | Entradas `data`/`dataPath` e `contract`/`contractPath` (padrão `.dsh-data-contract/contract.json`); retorna `findings` e resumo por categoria |
| `contract_diff` | Compara duas versões de contrato | Entradas `a`/`aPath` e `b`/`bPath`; retorna campos adicionados, removidos e alterados |

## Regras e limites

- **Restrições suportadas**: `integer`, `number`, `string`, `boolean`, `required`, `min`/`max`, `pattern` e `enum`; campo obrigatório ausente, `null` ou vazio é reportado como `missing`.
- **Caminho padrão**: Lê `.dsh-data-contract/contract.json` por padrão e não grava arquivos de estado.
- **Escopo**: Valida apenas campos de nível superior; **não** suporta contratos aninhados, JSON Schema, coerção de tipos, unicidade, regras entre campos nem gravação de dados corrigidos; campos desconhecidos são ignorados.

## Compatibilidade e segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e permissões**: Host-only, sem estado, somente leitura e sem rede; declara apenas `tools:register`.
- **Mais documentação**: Veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).

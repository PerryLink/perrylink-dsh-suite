# dsh-cost-router

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de roteamento por custo e registro de gastos para DeepSeek Harness.** Escolhe qual modelo usar com base em política de preço/qualidade e orçamento restante, e registra o custo estimado em JSONL. Nunca chama modelos, nunca lê credenciais nem altera perfis. Plugin comunitário independente; **não afiliado à DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-cost-router
# Ou instalar de um diretório local
dsh plugin --profile <name> add ./packages/dsh-cost-router
```

Use na conversa, por exemplo:

> Use `route_model` com `complexity: "high"` e o orçamento restante para escolher o modelo e depois `cost_record` para registrar o custo estimado.

Remover:

```bash
dsh plugin --profile <name> remove dsh-cost-router
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `route_model` | Seleciona modelo por qualidade e orçamento restante | Entradas `tokensIn`, `tokensOut`, `complexity` (`low`/`medium`/`high` → 2/3/4 ou 1–5), `budgetLeft`, opcional `policyPath`; retorna `model`, `estimatedCost`, `reason` e `alternatives` |
| `cost_record` | Precifica a chamada e acrescenta uma linha JSONL | Entradas `model`, `tokensIn`, `tokensOut`, opcionais `recordsPath`/`policyPath`; preço por 1.000 tokens (modelos desconhecidos ficam em `0` como não precificados) |

## Política, estado e limites

- **Ordem de roteamento**: Mais barato que atinge a qualidade dentro do orçamento; senão o de maior qualidade acessível; senão o mais barato com motivo de estouro; sem modelos retorna `default` a custo `0`.
- **Arquivos de estado**: `.dsh-cost/policy.json` (ausente = política vazia) e `.dsh-cost/records.jsonl` (somente acréscimo), substituíveis por chamada. Sem conversão de moeda.
- **Escopo**: Preços e notas são heurísticas locais, não cotações em tempo real. Não impõe limites no provedor, não intercepta chamadas nem deduz histórico de `budgetLeft` automaticamente.

## Compatibilidade e segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e permissões**: Host-only, sem rede; declara `tools:register`, `fs:read` e `fs:write`.
- **Mais documentação**: Veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).

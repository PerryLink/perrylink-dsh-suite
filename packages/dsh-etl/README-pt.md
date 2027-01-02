# dsh-etl

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin declarativo de planejamento ETL, livro de execuções e linhagem para DeepSeek Harness.** Valida e ordena topologicamente grafos ETL, registra execuções em JSONL local e inspeciona nós e arestas de linhagem sem mover dados reais. Plugin comunitário independente; **não afiliado à DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-etl
# Ou instalar de um diretório local
dsh plugin --profile <name> add ./packages/dsh-etl
```

Use na conversa, por exemplo:

> Execute `etl_plan` em `.dsh-etl/pipelines.json`, `etl_lineage` para inspecionar arestas ou `etl_run` para registrar uma execução.

Remover:

```bash
dsh plugin --profile <name> remove dsh-etl
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `etl_plan` | Normaliza, ordena topologicamente e detecta ciclos | Entrada inline ou `.dsh-etl/pipelines.json` (`pipelineId` opcional); retorna ordem e erros de dependência |
| `etl_run` | Executa com handler no-op e grava no livro | Pipeline e opcional `dryRun`; acrescenta em `.dsh-etl/runs.jsonl` exceto em `dryRun: true` |
| `etl_lineage` | Retorna nós e arestas de dependência/linhagem | Nós do pipeline, dependências explícitas e arestas saída-para-entrada |

## Arquivos de estado e limites

- **Arquivos padrão**: `.dsh-etl/pipelines.json` e `.dsh-etl/runs.jsonl`.
- **Planejador, não motor de execução**: **Não** lê, transforma nem grava datasets, não conecta a warehouses, não agenda tarefas nem executa em paralelo.
- **Escopo**: `etl_run` usa handler no-op marcando etapas como bem-sucedidas; caminhos são tratados como strings opacas.

## Compatibilidade e segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e permissões**: Host-only, sem rede; declara `tools:register`, `fs:read` e `fs:write`.
- **Mais documentação**: Veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).

# dsh-run-trace

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Resumo de traces de execução de agentes e classificação de falhas em modo somente leitura para DSH. Plugin comunitário de terceiros da PerryLink; não é afiliado ao projeto oficial DSH.

- **Versão**: `0.1.2`
- **Compatibilidade**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`
- **Licença**: Apache-2.0

## Por que este plugin

Depurar traces longos linha por linha dificulta identificar ferramentas lentas, picos de tokens e falhas recorrentes. `dsh-run-trace` analisa arquivos de trace ou eventos inline em modo somente leitura para reportar totais, as cinco ferramentas mais lentas e falhas agrupadas por categoria.

## Capacidades e ferramentas

| Ferramenta | Finalidade | Entradas e saídas principais |
| --- | --- | --- |
| `trace_summarize` | Resume duração, tokens, chamadas de ferramentas e status | Aceita `tracePath` ou `events` inline e `limit` opcional (últimos N eventos); retorna `total`, `durationMs`, `tokensIn`, `tokensOut`, `toolCalls`, `failures`, `byStatus` e os 5 `slowestTools` |
| `trace_failures` | Lista eventos com falha, categoria e contagens | Aceita `tracePath` ou `events` inline e `limit` opcional (padrão `20`); atribui `category` (`timeout`, `permission`, `tool`, `model`, `context` ou `unknown`) e retorna `byCategory` |

Aceita arrays JSON, `{ events }`, evento único ou JSONL; entradas inválidas são contadas em `malformed` e ignoradas.

## Instalação e ativação

```bash
dsh plugin --profile <name> add dsh-run-trace
```

Ou instale a partir do diretório local do monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-trace
```

## Início rápido e configuração

1. **Resumir trace**: coloque o arquivo em `.dsh-run-trace/trace.jsonl` (ou passe `tracePath`/`events`) e chame `trace_summarize`.
2. **Triar falhas**: chame `trace_failures` para ver contagens por `timeout`, `permission`, `tool`, `model`, `context` ou `unknown`.

Caminho padrão de leitura `.dsh-run-trace/trace.jsonl` (substituível); não grava nada em disco.

## Limites, segurança e documentação

- **Triagem por palavras-chave**: a classificação é uma pista inicial de triagem, não análise definitiva de causa raiz.
- **Escopo somente leitura**: não coleta traces, não correlaciona spans pai/filho nem lê faturamento de provedores.
- **Mais documentação**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) e [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

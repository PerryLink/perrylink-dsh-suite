# dsh-run-replay

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Converte traces de agentes em planos de regressão reproduzíveis e compara execuções reais com hashes SHA-256 esperados. Plugin comunitário de terceiros da PerryLink; não é afiliado ao projeto oficial DSH.

- **Versão**: `0.1.2`
- **Compatibilidade**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`, `fs:read`, `fs:write`
- **Licença**: Apache-2.0

## Por que este plugin

Para testar regressões em cadeias de ferramentas de agentes, é útil extrair um plano estável de chamadas com resumo de argumentos e hash de resultado, e depois comparar uma nova execução contra esse plano. `dsh-run-replay` relata passos ausentes, fora de ordem, divergências e extras inesperados.

## Capacidades e ferramentas

| Ferramenta | Finalidade | Entradas e saídas principais |
| --- | --- | --- |
| `replay_plan` | Gera um plano reproduzível de passos a partir de um trace | Aceita `tracePath` ou `events` inline; produz `tool`, `eventIndex`, `ts`, `args` (`keys`/`chars`/`preview`/`hash`) e `expected` (`status`/`resultHash`/`errorHash`); grava `.dsh-run-replay/plan.json` salvo `dryRun: true` |
| `replay_diff` | Compara um plano com chamadas/eventos reais | Aceita `planPath`/`plan` e `actualPath`/`actual`; retorna `ok`, contagens e listas `missing`, `order`, `mismatch`, `unexpected` (reporta `missing-result` quando falta o resultado real) |

Aceita arrays JSON, `{ events }`, evento único ou JSONL; ignora e conta entradas inválidas; usa SHA-256 sobre JSON determinístico com chaves ordenadas.

## Instalação e ativação

```bash
dsh plugin --profile <name> add dsh-run-replay
```

Ou instale a partir do diretório local do monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-replay
```

## Início rápido e configuração

1. **Gerar plano**: coloque o trace base em `.dsh-run-replay/trace.jsonl` (ou informe `tracePath`/`events`) e chame `replay_plan`.
2. **Comparar execução**: após rodar as ferramentas, grave em `.dsh-run-replay/actual.json` (ou informe `actualPath`/`actual`) e execute `replay_diff`.

Arquivos padrão: `.dsh-run-replay/trace.jsonl`, `.dsh-run-replay/plan.json` e `.dsh-run-replay/actual.json`.

## Limites, segurança e documentação

- **Não reexecuta ferramentas**: apenas constrói e verifica planos; a execução cabe ao chamador. Não captura variáveis de ambiente nem comprova idempotência de rede/BD.
- **Limites do hash estrutural**: salva apenas resumos de argumentos (não argumentos completos) e diferencia tipos JSON (`1` vs `"1"`).
- **Mais documentação**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) e [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

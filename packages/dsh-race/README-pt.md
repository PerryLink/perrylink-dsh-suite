# dsh-race

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Planejamento de corridas multimodelo somente leitura e pontuação ponderada por rubrica para DSH. Plugin comunitário de terceiros da PerryLink; não é afiliado ao projeto oficial DSH.

- **Versão**: `0.1.3`
- **Compatibilidade**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`
- **Licença**: Apache-2.0

## Por que este plugin

Antes de avaliar modelos lado a lado, é útil expandir a matriz modelo × prompt com um orçamento abstrato de custo e, depois, ranquear as notas com uma rubrica ponderada determinística. `dsh-race` isola planejamento e pontuação em ferramentas locais somente leitura, sem acoplá-las a chamadas reais de modelos.

## Capacidades e ferramentas

| Ferramenta | Finalidade | Entradas e saídas principais |
| --- | --- | --- |
| `race_plan` | Expande uma corrida em execuções modelo × prompt com resumo de custos | Aceita `race` inline ou `path` (padrão `.dsh-race/races.json`); se `prompts` for omitido, usa o texto `task`; retorna custo por execução, custo total estimado, modelo mais barato e modelo de maior qualidade |
| `race_score` | Pontua e classifica modelos com base em rubrica ponderada | Aceita `{ model, scores }` e `{ criteria }` ou `{ weights, max }`; limita valores a `0..max`, trata ausentes/não numéricos como `0`, desempata por menor `cost` e depois nome do modelo; retorna `winner`, `gap`, `ties` e modelos ausentes |

## Instalação e ativação

```bash
dsh plugin --profile <name> add dsh-race
```

Ou instale a partir do diretório local do monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-race
```

## Início rápido e configuração

1. **Planejar execuções**: prepare `.dsh-race/races.json` (ou informe `path` / `race` inline) e chame `race_plan` para revisar a matriz e o custo total estimado.
2. **Pontuar resultados**: envie as avaliações para `race_score` com `{ criteria }` (ou `{ weights, max }`) para obter vencedor, diferença, empates e modelos ausentes.

Lê `.dsh-race/races.json` por padrão (substituível) e não grava nada em disco.

## Limites, segurança e documentação

- **Apenas planejamento e pontuação**: não é um roteador de modelos; não chama APIs de modelos, não executa prompts, não mede latência nem verifica respostas.
- **Unidade de custo abstrata**: `cost` é uma unidade abstrata fornecida pelo chamador, não faturamento real de fornecedores.
- **Mais documentação**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) e [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

# dsh-citation-graph

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Construtor local de redes de citações e detector de lacunas bibliográficas para DeepSeek Harness.** Monta grafos de citação com graus de entrada/saída e componentes conexos não direcionados, identificando referências `required` ausentes, pendentes, isoladas, sem ano e lacunas temporais. Plugin comunitário independente — **sem afiliação com a DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-citation-graph
# ou instalar de um checkout local
dsh plugin --profile <name> add ./packages/dsh-citation-graph
```

Analise uma base local de referências na conversa:

> Execute `citation_graph` em `.dsh-citation-graph/refs.json` e depois `citation_gaps` para listar referências pendentes, trabalhos isolados e lacunas de ano.

Remover o plugin:

```bash
dsh plugin --profile <name> remove dsh-citation-graph
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `citation_graph` | Construir rede local de citações | Retorna nós, arestas, graus in/out, componentes conexos e IDs ausentes |
| `citation_gaps` | Identificar lacunas de revisão | Detecta `required` ausentes, referências pendentes, obras isoladas, sem ano e lacunas temporais |

## Arquivo de dados e limites

- **Base local**: lê `.dsh-citation-graph/refs.json` por padrão.
- **Análise offline determinística**: travessia local de grafos e checagens de conjunto reproduzíveis.
- **Aviso de escopo**: não consulta DOI / arXiv / Crossref / OpenAlex online, nem faz deduplicação ou PageRank.

## Compatibilidade e limites de segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e capacidades**: Host-only puro, sem rede, declara apenas `tools:register`.
- **Mais documentação**: veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).

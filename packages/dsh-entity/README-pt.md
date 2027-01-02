# dsh-entity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin leve de resolução e fusão de entidades para DeepSeek Harness.** Normaliza nomes, e-mails, telefones e organizações, agrupa prováveis duplicatas com correspondência exata e Jaccard ponderado, e mescla cada grupo em uma entidade canônica com aliases. Plugin comunitário independente; **não afiliado à DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-entity
# Ou instalar de um diretório local
dsh plugin --profile <name> add ./packages/dsh-entity
```

Use na conversa, por exemplo:

> Execute `entity_resolve` em `.dsh-entity/records.json` (`threshold: 0.7`) e depois `entity_merge` para gerar entidades canônicas e aliases.

Remover:

```bash
dsh plugin --profile <name> remove dsh-entity
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `entity_resolve` | Pontua pares e agrupa registros duplicados | Entradas `records`/`recordsPath` (padrão `.dsh-entity/records.json`) e `threshold` (`0.7`); retorna `clusters` e links correspondentes |
| `entity_merge` | Mescla cada grupo em uma entidade canônica | Entradas `clusters` e registros; retorna entidades canônicas, aliases e IDs sem correspondência |

## Regras de correspondência e limites

- **Pontuação e fusão transitiva**: E-mail exato ≥ `0.95`, telefone exato `0.85`, nome normalizado exato `0.80`; caso contrário, Jaccard ponderado sobre nome (`0.7`), organização (`0.2`) e parte local do e-mail (`0.1`), unido transitivamente a partir do limiar.
- **Entrada padrão**: Lê `.dsh-entity/records.json` (array ou `{ "records": [...] }`) e nunca altera os registros originais.
- **Escopo**: Apenas correspondência lexical determinística — sem distância de edição, transliteração, apelidos ou equivalência de DDI; voltado a conjuntos pequenos e recomenda-se revisar grupos antes da fusão.

## Compatibilidade e segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e permissões**: Host-only, sem estado, somente leitura e sem rede; declara apenas `tools:register`.
- **Mais documentação**: Veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).

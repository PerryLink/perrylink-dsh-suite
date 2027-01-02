# dsh-hybrid-retrieval

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Indexador e buscador lexical local para DSH com pontuação estilo BM25, indexação CJK de caracteres+bigramas, reforço 2× em títulos e filtragem por tags.

> **Aviso de não afiliação**: `dsh-hybrid-retrieval` é um plugin comunitário mantido de forma independente pela PerryLink, sem afiliação ou endosso oficial do projeto DSH.

## Principais recursos

- **Construção completa de índice (`retrieval_index`)**: gera e persiste um índice JSON a partir de `docsPath` ou `docs` inline (array JSON, `{ "docs": [...] }`, objeto único ou JSONL), retornando caminho, contagem de documentos, termos, comprimento médio e ignorados/duplicados.
- **Consulta lexical e explicação (`retrieval_query`)**: consulta um `indexPath` salvo ou indexa `docsPath` em memória; retorna `total`, `limit` e resultados ranqueados (`id`, `title`, `tags`, `score`, `snippet`, `matchedTerms`, `explain: true` opcional).
- **Pontuação BM25 e suporte CJK**: indexa trechos CJK como caracteres individuais e bigramas adjacentes sem segmentador externo; títulos têm peso 2×; filtros de tags ignoram maiúsculas/minúsculas (`tagMode`: padrão `any` ou `all`).
- **Estado em JSON simples**: armazena documentos normalizados e frequências em `.dsh-hybrid-retrieval/index.json` (JSON não criptografado) e `.dsh-hybrid-retrieval/docs.json`.

## Instalação

```bash
dsh plugin --profile <name> add dsh-hybrid-retrieval
```

A partir do caminho local no monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-hybrid-retrieval
```

## Ferramentas e arquivos de estado

- **`retrieval_index`**: reconstrói totalmente o índice a cada execução e grava `.dsh-hybrid-retrieval/index.json`.
- **`retrieval_query`**: executa buscas lexicais ranqueadas; consultas vazias não retornam resultados e pontuações são comparáveis apenas dentro da mesma consulta.

## Requisitos e permissões

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Versão do pacote**: `0.1.2`
- **Permissões**: `tools:register`, `fs:read`, `fs:write`

## Limites e licença

Apenas busca lexical: sem embeddings, vetores, stemming, sinônimos ou reranker; o índice persistido é JSON simples não criptografado. Licença Apache-2.0.

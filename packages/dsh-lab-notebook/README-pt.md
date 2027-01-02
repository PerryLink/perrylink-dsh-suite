# dsh-lab-notebook

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de caderno de laboratório local em JSONL com registro, consulta e exportação em Markdown (versão `0.1.2`).

> Plugin independente de terceiros (mantido por `perrylink`). Não afiliado nem endossado pelo projeto principal DSH ou por qualquer plataforma ELN oficial.

## O que faz

`dsh-lab-notebook` acrescenta entradas de experimentos em `.dsh-lab/notebook.jsonl` e registra três ferramentas:

- `lab_add`: adiciona `{ id, ts, title, body, tags, attachments }`, normaliza tags e anexos, acrescenta sufixo em IDs duplicados e usa o horário atual quando `ts` é omitido.
- `lab_query`: filtra por tag exata, texto livre e intervalo inclusivo de datas ISO, mantendo as correspondências mais recentes em ordem cronológica.
- `lab_export`: grava todo o caderno em Markdown cronológico (padrão `.dsh-lab/notebook.md`) e retorna o conteúdo.

## Instalação e requisitos

```bash
dsh plugin --profile <name> add dsh-lab-notebook
```

Ou a partir do monorepo via caminho local:

```bash
dsh plugin --profile <name> add ./packages/dsh-lab-notebook
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Registre entradas com `lab_add` (título, corpo, tags e referências de anexos).
2. Pesquise registros com `lab_query` por tag, palavra-chave ou período ISO.
3. Exporte o histórico cronológico em Markdown com `lab_export`.

## Limitações

- Arquivo JSONL local sem travamento (`.dsh-lab/notebook.jsonl`); gravações concorrentes podem intercalar linhas.
- Sem assinatura, criptografia, controle de acesso ou cópia de anexos (apenas referências de caminho).
- A busca lê o arquivo inteiro.

## Documentação e licença

- [Referência detalhada](docs/DETAIL.md) · [Resumo de mercado (EN)](docs/MARKET-en.md) · [Resumo de mercado (ZH)](docs/MARKET-zh.md) · [Roteiro de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licença: Apache-2.0 ([LICENSE](LICENSE))

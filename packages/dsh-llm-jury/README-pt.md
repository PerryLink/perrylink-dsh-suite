# dsh-llm-jury

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin local DSH para coleta de votos multimodelo, apuração ponderada por confiança e relatório de divergências (versão `0.1.3`).

> Plugin independente de terceiros (mantido por `perrylink`). Não afiliado nem endossado pelo projeto principal DSH ou por provedores de modelos.

## O que faz

`dsh-llm-jury` grava votos em `.dsh-vote/votes.json` via substituição atômica (substituível por `path`) e registra duas ferramentas:

- `vote_collect`: adiciona `{ model, answer, confidence, weight? }` a uma pergunta; rejeita perguntas/respostas vazias, usa `confidence` (`0..1`) padrão `0.5` e `weight` não negativo padrão `1`.
- `vote_tally` (somente leitura): agrupa respostas equivalentes ignorando maiúsculas e espaços, informa vencedor, parcela de peso efetivo (`weight × confidence`), `agreement`, `disagreement = 1 - agreement`, divergências e rótulo de consenso (`unanimous` 1 grupo, `strong` ≥75%, `lean` ≥50%, `split` <50%, `none` sem votos).

## Instalação e requisitos

```bash
dsh plugin --profile <name> add dsh-llm-jury
```

Ou a partir do monorepo via caminho local:

```bash
dsh plugin --profile <name> add ./packages/dsh-llm-jury
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Registre a resposta de cada modelo com `vote_collect`.
2. Execute `vote_tally` para consultar vencedor ponderado, consenso e divergências.

## Limitações

- Apenas aritmética sobre dados autodeclarados; não é sinal de veracidade nem oráculo.
- Não valida respostas, não detecta voto duplicado e não autentica modelos.

## Documentação e licença

- [Referência detalhada](docs/DETAIL.md) · [Resumo de mercado (EN)](docs/MARKET-en.md) · [Resumo de mercado (ZH)](docs/MARKET-zh.md) · [Roteiro de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licença: Apache-2.0 ([LICENSE](LICENSE))

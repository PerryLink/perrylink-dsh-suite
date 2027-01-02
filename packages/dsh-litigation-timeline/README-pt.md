# dsh-litigation-timeline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH para extração de linha do tempo processual, análise de lacunas por fase e exportação em Markdown/CSV (versão `0.1.2`).

> Plugin independente de terceiros (mantido por `perrylink`). Não afiliado nem endossado pelo projeto principal DSH ou por qualquer tribunal.

## O que faz

`dsh-litigation-timeline` não grava estado por padrão (escreve somente se `outputPath` for fornecido) e registra três ferramentas:

- `timeline_extract`: lê `text` ou `textPath` e retorna `{ date, text, raw, line, index }` em ordem cronológica; reconhece `2026-01-02`, `2026年1月2日`, `Jan 2, 2026` e `2 January 2026`, ignora datas inválidas como `2026-02-30` e separa múltiplas datas na mesma linha.
- `timeline_gaps`: calcula intervalos consecutivos, maior intervalo, fases encontradas/ausentes e cobertura (fases padrão: `filing`/`service`/`answer`/`discovery`/`trial`/`judgment` com aliases em chinês).
- `timeline_export`: gera `md` ou `csv`; grava em arquivo apenas quando `outputPath` é passado (criando diretórios pai) e protege células CSV com prefixo de fórmula usando `'`.

## Instalação e requisitos

```bash
dsh plugin --profile <name> add dsh-litigation-timeline
```

Ou a partir do monorepo via caminho local:

```bash
dsh plugin --profile <name> add ./packages/dsh-litigation-timeline
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Extraia eventos datados com `timeline_extract`.
2. Verifique cobertura de fases e maiores intervalos com `timeline_gaps`.
3. Exporte em Markdown ou CSV protegido com `timeline_export`.

## Limitações e aviso

- Auxiliar de redação orientado a linhas e datas explícitas; não é aconselhamento jurídico nem pauta judicial oficial.
- Não interpreta datas relativas, intervalos ou regras de prazos legais; fases usam palavras-chave e intervalos são em dias corridos.

## Documentação e licença

- [Referência detalhada](docs/DETAIL.md) · [Resumo de mercado (EN)](docs/MARKET-en.md) · [Resumo de mercado (ZH)](docs/MARKET-zh.md) · [Roteiro de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licença: Apache-2.0 ([LICENSE](LICENSE))

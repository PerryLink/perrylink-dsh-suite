# @perrylink/dsh-pia-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de triagem preliminar de impacto à privacidade PIPL/GDPR e checklist de oito controles (pacote `@perrylink/dsh-pia-review`, versão `0.1.1`).

> Plugin independente de terceiros (mantido por `perrylink`). Não afiliado nem endossado pelo projeto principal DSH ou por reguladores e escritórios jurídicos.

## O que faz

`@perrylink/dsh-pia-review` não grava estado nem faz chamadas de rede (lê apenas o `inputPath` opcional) e registra duas ferramentas:

- `privacy_assess`: analisa `input` ou `inputPath` (`dataTypes`, `purpose`, `retentionDays`, `crossBorder`, `consent`, `thirdParties`) e retorna `risk`, `score`, `findings`, `missingControls`, `recommendations` e `summary`, verificando lacunas cadastrais, dados sensíveis sem consentimento separado, transferências internacionais sem mecanismo reconhecido, terceiros sem DPA e gatilhos de DPIA.
- `privacy_checklist`: retorna a lista de oito controles com evidências a solicitar e base legal.

## Instalação e requisitos

```bash
dsh plugin --profile <name> add @perrylink/dsh-pia-review
```

Ou a partir do monorepo via caminho local:

```bash
dsh plugin --profile <name> add ./packages/dsh-pia-review
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`

## Uso rápido

1. Avalie o plano de tratamento em JSON com `privacy_assess`.
2. Use `privacy_checklist` para reunir evidências antes da revisão jurídica ou do DPO.

## Limitações e aviso

- Auxiliar de triagem apenas, não é aconselhamento jurídico nem certificação de conformidade PIPL/GDPR.
- Heurística baseada nos campos e palavras-chave fornecidos; não verifica registros de consentimento, contratos ou controles técnicos reais. Consulte um advogado de privacidade ou DPO.

## Documentação e licença

- [Referência detalhada](docs/DETAIL.md) · [Resumo de mercado (EN)](docs/MARKET-en.md) · [Resumo de mercado (ZH)](docs/MARKET-zh.md) · [Roteiro de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licença: Apache-2.0 ([LICENSE](LICENSE))

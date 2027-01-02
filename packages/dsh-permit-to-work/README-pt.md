# dsh-permit-to-work

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH offline para checagem de permissão de trabalho (PTW), registro de aprovações e controle de vigência (versão `0.1.2`).

> Plugin independente de terceiros (mantido por `perrylink`). Não afiliado nem endossado pelo projeto principal DSH ou por fornecedores EHS/MES.

## O que faz

`dsh-permit-to-work` registra duas ferramentas:

- `permit_check` (somente leitura): verifica `permit`/`permitPath` e `now` opcional quanto a campos obrigatórios, controles de alto risco (`hot-work`/`confined-space`/`working-at-height`/`electrical`/`excavation`/`lifting`), aprovações (`area-authority` e `safety`) e janela de validade, retornando `ok`, `decision`, `phase`, `findings`, `missingControls`, `missingApprovals` e `summary`.
- `permit_approve`: registra uma aprovação em `permitPath` e grava em `outPath` (ou atualiza `permitPath` no local); rejeita papéis duplicados, datas futuras, permissões expiradas/encerradas, datas inválidas e permissões bloqueadas por controles ausentes.

## Instalação e requisitos

```bash
dsh plugin --profile <name> add dsh-permit-to-work
```

Ou a partir do monorepo via caminho local:

```bash
dsh plugin --profile <name> add ./packages/dsh-permit-to-work
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Verifique controles, aprovações e validade com `permit_check`.
2. Registre aprovações de autoridade de área e segurança com `permit_approve`.

## Limitações e aviso

- Auxiliar de checklist e registro apenas; não é sistema emissor oficial nem aprovação legal, regulatória ou de segurança.
- Controles e papéis embutidos são exemplos por correspondência de substring; não valida assinaturas, treinamentos, medições de gás ou identidade, sem conexão ao vivo com EHS/MES.

## Documentação e licença

- [Referência detalhada](docs/DETAIL.md) · [Resumo de mercado (EN)](docs/MARKET-en.md) · [Resumo de mercado (ZH)](docs/MARKET-zh.md) · [Roteiro de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licença: Apache-2.0 ([LICENSE](LICENSE))

# dsh-legal-hold

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de registro local de retenção legal (legal hold), verificação de completude e baixa (versão `0.1.2`).

> Plugin independente de terceiros (mantido por `perrylink`). Não afiliado nem endossado pelo projeto principal DSH ou por plataformas de e-discovery.

## O que faz

`dsh-legal-hold` grava registros em `.dsh-legal-hold/holds.json` (`{ "version": 1, "holds": [] }`, substituível via `path`) e registra três ferramentas:

- `hold_create`: cria `{ id, matter, custodians, sources, startedAt, releasedAt, status, notes }` e acrescenta ao arquivo.
- `hold_check`: valida registro inline, registro por `id` ou todos os registros, reportando `missing-matter`, `missing-custodians`, `missing-sources`, `missing-startedAt` e `invalid-startedAt`.
- `hold_release`: libera uma retenção armazenada com data/hora e observação opcional (idempotente).

## Instalação e requisitos

```bash
dsh plugin --profile <name> add dsh-legal-hold
```

Ou a partir do monorepo via caminho local:

```bash
dsh plugin --profile <name> add ./packages/dsh-legal-hold
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Cadastre a retenção com `hold_create` (`matter`, `custodians`, `sources`, `startedAt`).
2. Verifique campos obrigatórios e datas com `hold_check`.
3. Registre o encerramento com `hold_release`.

## Limitações e aviso

- Auxiliar local de registro apenas; não é aconselhamento jurídico nem sistema de preservação probatória.
- Não aplica retenções reais, não notifica custodiantes, não congela dados nem fornece trava de arquivo ou trilha de auditoria.

## Documentação e licença

- [Referência detalhada](docs/DETAIL.md) · [Resumo de mercado (EN)](docs/MARKET-en.md) · [Resumo de mercado (ZH)](docs/MARKET-zh.md) · [Roteiro de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licença: Apache-2.0 ([LICENSE](LICENSE))

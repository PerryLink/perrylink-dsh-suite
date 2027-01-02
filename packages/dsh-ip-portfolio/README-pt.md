# dsh-ip-portfolio

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH para registro local de propriedade intelectual (patentes, marcas, direitos autorais), checagem de renovações e relatórios (versão `0.1.2`).

> Plugin independente de terceiros (mantido por `perrylink`). Não afiliado nem endossado pelo projeto principal DSH ou por qualquer escritório oficial de PI.

## O que faz

`dsh-ip-portfolio` mantém um cadastro local em JSON (`.dsh-ip/portfolio.json`) para ativos de PI e registra três ferramentas:

- `ip_add`: adiciona um ativo `patent`, `trademark` ou `copyright` (gera `id` automaticamente se omitido e adiciona sufixo em duplicatas; `status`: `draft` / `pending` / `active` padrão / `expired` / `abandoned` / `renewed`).
- `ip_check`: verifica campos obrigatórios ausentes, datas inválidas, ordem cronológica incorreta, ativos expirados, renovações próximas na janela configurada e datas de renovação ausentes.
- `ip_report`: gera relatório em Markdown ou CSV (grava em arquivo somente se `outPath` for informado).

## Instalação e requisitos

```bash
dsh plugin --profile <name> add dsh-ip-portfolio
```

Ou a partir do monorepo via caminho local:

```bash
dsh plugin --profile <name> add ./packages/dsh-ip-portfolio
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Cadastre ativos com `ip_add` (tipo, título, jurisdição, datas e status).
2. Execute `ip_check` para identificar prazos vencidos, renovações próximas e inconsistências.
3. Exporte resumos em Markdown ou CSV com `ip_report` (sobrescreva `.dsh-ip/portfolio.json` via `portfolioPath`).

## Limitações e aviso

- Auxiliar local de cadastro e lembretes apenas; não constitui aconselhamento jurídico.
- Não consulta bases oficiais, não valida titularidade e não protocola renovações.
- Os dados ficam em `.dsh-ip/portfolio.json` (`{ "assets": [...] }`).

## Documentação e licença

- [Referência detalhada](docs/DETAIL.md) · [Resumo de mercado (EN)](docs/MARKET-en.md) · [Resumo de mercado (ZH)](docs/MARKET-zh.md) · [Roteiro de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licença: Apache-2.0 ([LICENSE](LICENSE))

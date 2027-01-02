# dsh-permission-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH somente leitura para traduzir e validar estaticamente regras `allow`/`deny`/`ask` do Claude Code em objetos no estilo DSH (versão `0.1.2`).

> Plugin independente de terceiros (mantido por `perrylink`). Não afiliado nem endossado pelo projeto principal DSH ou pela Anthropic / Claude Code.

## O que faz

`dsh-permission-migrate` não grava estado nem altera perfis e registra duas ferramentas:

- `permission_migrate`: converte `settings` inline ou `settingsPath` em `{ action, tool, pattern, raw }`, retornando contagens por ação, avisos e saída `format: "json" | "yaml"`. Preserva `:*` e mapeia ferramentas sem padrão para `pattern: "*"`.
- `permission_validate`: valida `rules`, `rulesPath` ou configurações, relatando erros (ação desconhecida, campo vazio, item não objeto, ações conflitantes no mesmo `tool(pattern)`) e avisos (`raw` ausente, duplicatas idênticas).

## Instalação e requisitos

```bash
dsh plugin --profile <name> add dsh-permission-migrate
```

Ou a partir do monorepo via caminho local:

```bash
dsh plugin --profile <name> add ./packages/dsh-permission-migrate
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`

## Uso rápido

1. Gere rascunhos JSON/YAML com `permission_migrate`.
2. Verifique campos vazios e conflitos com `permission_validate` antes de aplicar manualmente.

## Limitações

- Apenas tradutor sintático estático, não é camada de bloqueio; não aplica regras nem altera perfis.
- Não valida existência das ferramentas nem migra hooks, sandbox, ambiente, modelo ou MCP; conflitos limitam-se a pares `tool(pattern)` idênticos.

## Documentação e licença

- [Referência detalhada](docs/DETAIL.md) · [Resumo de mercado (EN)](docs/MARKET-en.md) · [Resumo de mercado (ZH)](docs/MARKET-zh.md) · [Roteiro de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licença: Apache-2.0 ([LICENSE](LICENSE))

# dsh-profile-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Exportação normalizada, importação com diff e validação estrutural para arquivos de perfil DSH. Plugin comunitário de terceiros da PerryLink; não é afiliado ao projeto oficial DSH.

- **Versão**: `0.1.3`
- **Compatibilidade**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`, `fs:read`, `fs:write`
- **Licença**: Apache-2.0

## Por que este plugin

Copiar arquivos JSON de perfil do DSH manualmente entre máquinas ou ambientes pode sobrescrever versões fixadas ou descartar ajustes locais. `dsh-profile-migrate` normaliza perfis para `version: 1`, separa adições, remoções, alterações e conflitos antes de gravar e preserva a versão atual em caso de conflito.

## Capacidades e ferramentas

| Ferramenta | Finalidade | Entradas e saídas principais |
| --- | --- | --- |
| `profile_export` | Normaliza e valida um snapshot de perfil | Aceita `input` ou `inputPath` e `outPath` opcional; retorna `{ version: 1, plugins: [...], settings: {} }` e opcionalmente grava `outPath` |
| `profile_import` | Compara um perfil exportado com o atual e mescla se desejado | Aceita `exported`/`exportPath` e `current`/`currentPath`; retorna `added`, `removed`, `changed`, `conflict`, `unchanged`; só grava em `currentPath` com `dryRun: false` e `currentPath` informado |
| `profile_check` | Valida a estrutura do perfil | Aceita objeto ou caminho; retorna erros `{ path, message }` |

Semântica de diff: `changed` significa mesmo nome e versão com `enabled` ou `config` diferentes; `conflict` significa mesmo nome com duas versões conhecidas diferentes (mantém a versão atual até revisão humana).

## Instalação e ativação

```bash
dsh plugin --profile <name> add dsh-profile-migrate
```

Ou instale a partir do diretório local do monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-profile-migrate
```

## Início rápido e configuração

1. **Validar e exportar**: execute `profile_check` na origem e depois `profile_export` com `inputPath` e `outPath`.
2. **Simular antes de gravar**: execute `profile_import` com `exportPath` e `currentPath`, revise `added`, `changed` e `conflict`, e passe `dryRun: false` apenas quando estiver pronto.

Nenhuma configuração global é necessária; somente caminhos fornecidos explicitamente são lidos ou gravados.

## Limites, segurança e documentação

- **Apenas caminhos explícitos**: não acessa o armazenamento ativo de perfis do DSH, não baixa plugins, não resolve conflitos em `settings` nem desfaz gravações.
- **Proteção contra conflitos**: conflitos de versão sempre preservam a versão atual.
- **Mais documentação**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) e [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

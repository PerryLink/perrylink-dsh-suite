# dsh-sandbox-attest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Atestação de configuração de sandbox com JSON canônico, resumos SHA-256, hash de ambiente e detecção de desvio. Plugin comunitário de terceiros da PerryLink; não é afiliado ao projeto oficial DSH.

- **Versão**: `0.1.2`
- **Compatibilidade**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`, `fs:read`, `fs:write`
- **Licença**: Apache-2.0

## Por que este plugin

Ao auditar sandboxes de agentes em vários ambientes, é útil gravar um snapshot determinístico da política declarada e detectar desvios sem armazenar variáveis de ambiente brutas. `dsh-sandbox-attest` normaliza a configuração, gera o resumo SHA-256 canônico e compara seis campos de nível superior.

## Capacidades e ferramentas

| Ferramenta | Finalidade | Entradas e saídas principais |
| --- | --- | --- |
| `sandbox_attest` | Constrói uma atestação normalizada e seu hash SHA-256 | Aceita `config` inline ou `configPath` e `outPath` opcional; retorna `attestation`, JSON canônico, `hash` SHA-256 e avisos; grava `{ attestation, canonical, hash }` quando `outPath` é informado |
| `sandbox_drift` | Compara snapshot base e atual quanto a desvios | Aceita `baseline`/`baselinePath` e `current`/`currentPath` (atestação bruta ou envelope); retorna campos alterados (`sandboxMode`, `network`, `filesystem`, `allowedTools`, `deniedTools`, `envHash`), valores antes/depois e validade |

Normalização: `network` e `filesystem` aceitam formas curtas e normalizam para `mode` + listas ordenadas; `allowedTools` e `deniedTools` são deduplicados e ordenados; `envHash` é `sha256(JSON canônico de config.env)` e o `env` bruto nunca é salvo.

## Instalação e ativação

```bash
dsh plugin --profile <name> add dsh-sandbox-attest
```

Ou instale a partir do diretório local do monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-sandbox-attest
```

## Início rápido e configuração

1. **Gerar atestação base**: chame `sandbox_attest` com `config` (ou `configPath`) e `outPath` opcional (ex.: `.dsh-sandbox-attest/attestation.json`).
2. **Detectar desvios**: chame `sandbox_drift` comparando base e atual para revisar os campos alterados.

Nenhum caminho é fixo em disco; arquivos só são gravados quando `outPath` é informado.

## Limites, segurança e documentação

- **Registro informativo, não fiscalização**: não inicia, inspeciona ou modifica um sandbox real nem lê o ambiente do processo; um snapshot falso ainda gera uma atestação válida.
- **Limites de comparação e confiança**: compara apenas seis campos de topo (sem diff aninhado chave a chave) e não possui assinatura digital, PKI ou armazenamento à prova de violação.
- **Mais documentação**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) e [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

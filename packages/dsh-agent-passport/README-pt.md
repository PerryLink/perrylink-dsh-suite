# dsh-agent-passport

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Registro de identidade por agente e auditoria de autorização para DeepSeek Harness.** Registra escopos, listas permitidas de ferramentas (`*` e curingas como `db_*`) e validade por agente, gravando cada verificação em log JSONL. Plugin comunitário independente — **sem afiliação com a DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-agent-passport
# ou instalar de um checkout local
dsh plugin --profile <name> add ./packages/dsh-agent-passport
```

Registre e verifique uma identidade na conversa:

> Use `identity_bind` para vincular `analyst-bot` com escopo somente leitura e lista `db_*`, e depois execute `identity_check` para `db_query`.

Remover o plugin:

```bash
dsh plugin --profile <name> remove dsh-agent-passport
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `identity_bind` | Registrar ou atualizar identidade | Vincula ID do agente, escopos, lista permitida (`*`, `db_*`) e validade |
| `identity_check` | Verificar autorização de chamada | Retorna `allow` / `deny` / `expired` e grava registro de auditoria |
| `identity_list` | Listar identidades registradas | Retorna os agentes registrados e resumo de status |

## Arquivos de estado e limites

- **Persistência local**: salva o registro em `.dsh-identity/registry.json` e a auditoria em `.dsh-identity/audit.jsonl`.
- **Curingas**: suporta `*` e padrões de prefixo/sufixo (`db_*`), retornando `expired` após o vencimento.
- **Aviso de escopo**: verificação apenas **consultiva** — sem criptografia, assinatura digital ou encadeamento de hashes; confia no relógio local.

## Compatibilidade e limites de segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e capacidades**: Host-only puro, sem rede; declara `tools:register`, `fs:read` e `fs:write` para `.dsh-identity/`.
- **Mais documentação**: veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).

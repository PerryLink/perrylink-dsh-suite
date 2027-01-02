# dsh-approval-rules

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Motor declarativo de regras de aprovação para DeepSeek Harness.** Avalia chamadas de ferramentas contra `.dsh-approval/rules.json` com precedência **deny > ask > allow** (padrão `ask`). Plugin comunitário independente — **sem afiliação com a DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-approval-rules
# ou instalar de um checkout local
dsh plugin --profile <name> add ./packages/dsh-approval-rules
```

Avalie uma política de aprovação na conversa:

> Use `approval_evaluate` para avaliar `wire_transfer` com risco `high` e valor `25000`, mostrando as regras correspondentes.

Remover o plugin:

```bash
dsh plugin --profile <name> remove dsh-approval-rules
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `approval_evaluate` | Avaliar decisão de aprovação | Aceita `{ tool, risk, amount }`; retorna decisão (`deny > ask > allow`) e regras correspondentes |
| `approval_rules` | Inspecionar regras ativas | Lê e retorna todas as regras de `.dsh-approval/rules.json` |

## Semântica das regras e limites

- **Precedência e padrão**: aplica estritamente `deny > ask > allow` quando várias regras coincidem; retorna `ask` sem correspondência ou se `.dsh-approval/rules.json` não existir.
- **Filtros (AND lógico)**: suporta `tool` (glob ancorado `*` / `?`), `risk` (risco mínimo) e `amountOver` (limite inferior exclusivo).
- **Aviso de escopo**: motor de decisão apenas **consultivo** — lê `.dsh-approval/rules.json` sem interceptar ou impor execução no host.

## Compatibilidade e limites de segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e capacidades**: Host-only puro, arquivo de regras somente leitura, sem rede, declara apenas `tools:register`.
- **Mais documentação**: veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).

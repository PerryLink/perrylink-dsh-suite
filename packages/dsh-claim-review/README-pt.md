# dsh-claim-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Checklist determinístico de pré-revisão de sinistros médicos e de seguros para DeepSeek Harness.** Verifica documentos obrigatórios, tipos permitidos, limites de valor, lógica de datas e correspondência de diagnósticos, além de resumo em lote. Plugin comunitário independente — **sem afiliação com a DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-claim-review
# ou instalar de um checkout local
dsh plugin --profile <name> add ./packages/dsh-claim-review
```

Pré-revise um sinistro na conversa:

> Execute `claim_check` em `./claims/claim-001.json` para checar documentos obrigatórios, faixas de valor e diagnósticos, e `claim_summary` para o resumo do lote.

Remover o plugin:

```bash
dsh plugin --profile <name> remove dsh-claim-review
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `claim_check` | Pré-revisar um sinistro | Aceita `claim` / `claimPath` e opcional `rules` / `rulesPath`; retorna `ok: false` em achados `critical` / `high` / `medium` |
| `claim_summary` | Resumir um lote de sinistros | Aceita `claims` / `claimsPath`; retorna taxa de aprovação, severidades e consolidação de achados |

## Regras e limites

- **Regras configuráveis**: suporta `requiredDocuments`, `allowedTypes`, `requireDiagnosis`, `diagnosisPatterns`, `diagnosisWhitelist`, `minAmount`, `maxAmount` e `maxSubmissionLagDays`.
- **Critério de severidade**: retorna `ok: false` sempre que há achado `critical`, `high` ou `medium`.
- **Aviso de escopo**: apenas **checklist determinístico de pré-revisão** — **não** substitui regulação de sinistros ou perícia médica; use `dsh-fraud` para sinistros duplicados ou adulterados.

## Compatibilidade e limites de segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e capacidades**: Host-only puro, sem estado e somente leitura, sem rede, declara apenas `tools:register`.
- **Mais documentação**: veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).

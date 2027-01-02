# dsh-clinical-pathway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de verificação de protocolos clínicos para DeepSeek Harness.** Compara um protocolo clínico padrão com registros reais para relatar completude, ordem das etapas e variação em dias, com marcadores para motivos ausentes. Plugin comunitário independente; **não afiliado à DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-clinical-pathway
# Ou instalar de um diretório local
dsh plugin --profile <name> add ./packages/dsh-clinical-pathway
```

Use na conversa, por exemplo:

> Use `pathway_check` para comparar `./data/pathway.json` com `./data/actual.json` e `pathway_variance` para calcular os desvios em dias.

Remover:

```bash
dsh plugin --profile <name> remove dsh-clinical-pathway
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `pathway_check` | Verifica completude, etapas ausentes e ordem | Entradas `pathway`/`pathwayPath` e `actual`/`actualPath`; retorna concluídos, ausentes, opcionais ausentes, inesperados, `orderIssues`, atrasos, taxa de conclusão e `ok` |
| `pathway_variance` | Calcula variação de dias e marcadores de motivo | Entradas `pathway`/`pathwayPath`, `actual`/`actualPath` e `toleranceDays` opcional (`0`); retorna `on-time`/`delayed`/`early`, `reasonPlaceholder`, `unexplained`, `totalDeviationDays` e `totalDelayDays` |

## Regras e limites

- **Critério de prontidão**: `pathway_check` define `ok: false` se houver etapa obrigatória ausente, conflito de ordem ou `stepId` desconhecido; atraso isolado não invalida `ok`.
- **Variação e motivos**: `pathway_variance` parte do dia 0; motivos ausentes recebem `reasonPlaceholder: "<variance reason not recorded>"` e somam em `unexplained`, separando `totalDeviationDays` (com sinal) de `totalDelayDays` (positivo).
- **Escopo**: Apenas conferência administrativa de registros — **não** constitui julgamento clínico nem aconselhamento médico. Sem suporte a rotas ramificadas ou escalas.

## Compatibilidade e segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e permissões**: Host-only, sem estado, somente leitura e sem rede; declara apenas `tools:register`.
- **Mais documentação**: Veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).

# dsh-fraud

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Scanner heurístico local e sem estado de anomalias em transações para DSH, com 6 detectores integrados e validação de regras.

> **Aviso de não afiliação**: `dsh-fraud` é um plugin comunitário mantido de forma independente pela PerryLink, sem afiliação ou endosso oficial do projeto DSH.

## Principais recursos

- **Varredura heurística (`fraud_scan`)**: aceita `txns` ou `txnsPath` e opcionalmente `rules`/`rulesPath`; retorna `findings`, pontuação de triagem `score` (0–100), `summary` e origem das regras aplicadas. Linhas com `amount` não numérico são contabilizadas em `summary.skipped`.
- **6 detectores integrados**: fatura duplicada (mesmo `invoiceId` ou mesmo fornecedor+valor+data), valor redondo (inteiro `>= roundMinAmount`), fim de semana/feriado (sáb./dom. ou `holidays` `YYYY-MM-DD`), transação fracionada (`>= splitMinCount` pagamentos em `splitWindowDays`, cada um `< splitThreshold`, somando `>= splitThreshold`), fornecedor=funcionário (correspondência alfanumérica normalizada) e acima do limite (`abs(amount) > overThreshold`, `0` desativa).
- **Inspeção e validação de regras (`fraud_rules`)**: `action: "list"` (padrão) exibe regras efetivas; `action: "validate"` valida um objeto de regras retornando `errors` e `warnings`.
- **Pontuação de triagem**: pesos `critical: 30`, `high: 15`, `medium: 8`, `low: 3`, `info: 0`, limitados a `100` (apoio à triagem, não probabilidade).

## Instalação

```bash
dsh plugin --profile <name> add dsh-fraud
```

A partir do caminho local no monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-fraud
```

## Ferramentas e origem das regras

- **`fraud_scan`**: não grava estado; lê `.dsh-fraud/rules.json` quando presente ou usa padrões integrados.
- **`fraud_rules`**: lista regras ativas ou valida configurações personalizadas.

## Requisitos e permissões

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Versão do pacote**: `0.1.2`
- **Permissões**: `tools:register`

## Limites e licença

Apenas heurísticas: achados não constituem prova de fraude nem devem ser base exclusiva para bloqueio de pagamentos ou ações disciplinares/legais. Licença Apache-2.0.

# dsh-tax-reconcile

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin somente leitura de conciliação fiscal tripartite para DSH (DeepSeek Shell) que cruza faturas, declarações fiscais e livro-razão pelo número da fatura (`no`) para identificar ausências e divergências de valor ou imposto.

> **Aviso de independência**: Projeto comunitário independente mantido pela PerryLink, sem afiliação com a DeepSeek ou a equipe oficial do DSH.

## Recursos principais

- **Conciliação tripartite (`tax_reconcile`)**: Aceita arrays em linha (`invoices`, `filings`, `ledger`) ou caminhos (`invoicesPath`, `filingsPath`, `ledgerPath`), com saída `format: "json" | "csv"`.
- **Relatório de divergências**: Lê registros `{ no, date, amount, tax }`, cruza por `no` tendo as faturas como base e retorna `matched`, `missingInFiling`, `missingInLedger`, `amountDiffs` e `taxDiffs` (diferenças com sinal, tolerância padrão `0.01`).
- **Órfãos e qualidade de dados**: Contabiliza `orphanFilings`, `orphanLedger`, registros inválidos e números de fatura duplicados.

## Instalação e configuração

```bash
dsh plugin --profile <name> add dsh-tax-reconcile
# Ou a partir de um clone local do monorepo
dsh plugin --profile <name> add ./packages/dsh-tax-reconcile
```

Permissões: `tools:register`. Compatibilidade: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Exemplo de uso

```json
{
  "tool": "tax_reconcile",
  "arguments": {
    "invoicesPath": ".dsh-tax/invoices.json",
    "filingsPath": ".dsh-tax/filings.json",
    "ledgerPath": ".dsh-tax/ledger.json",
    "format": "json"
  }
}
```

Também aceita arrays em linha para conferências rápidas ou `format: "csv"` para exportação tabular.

## Entradas e limites

- **Padrões somente leitura**: Lê `.dsh-tax/invoices.json`, `.dsh-tax/filings.json` e `.dsh-tax/ledger.json` (array simples ou objeto com chave/`records`; arquivos ausentes viram arrays vazios) e não grava nada em disco.
- **Limites**: Cruza apenas por `no` (`date` é preservado sem comparação); registros órfãos são apenas contados; duplicidades mantêm o primeiro registro; opera sobre números simples sem conversão cambial, política de arredondamento, cálculo de alíquotas ou importação de PDF/Office; auxilia a revisão e não constitui consultoria tributária.

## Documentação e licença

- Detalhes técnicos: `docs/DETAIL.md`
- Materiais de catálogo: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licença: Apache-2.0

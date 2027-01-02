# dsh-mes-connector

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de mapeamento declarativo e validação offline de campos MES/ERP para registros JSON planos (versão `0.1.2`).

> Plugin independente de terceiros (mantido por `perrylink`). Não afiliado nem endossado pelo projeto principal DSH ou por fornecedores MES/ERP/SCADA.

## O que faz

`dsh-mes-connector` não grava estado e lê apenas JSON local, registrando duas ferramentas:

- `mes_map`: recebe `records`/`recordsPath` e `mapping`/`mappingPath`, retornando `ok`, `summary`, `records` mapeados, `errors`, `mappingErrors` e `warnings`. Suporta `direct`, `number` (remove vírgulas e retorna número JSON), `date` (UTC ISO 8601) e `uppercase` em chaves de topo declaradas em `sourceFields`/`targetFields` (destino duplicado é erro; se executar, vale a primeira regra).
- `mes_validate`: valida apenas o `mapping` inline sem tocar nos registros, retornando `ok`, `errors`, `warnings` e `summary`.

## Instalação e requisitos

```bash
dsh plugin --profile <name> add dsh-mes-connector
```

Ou a partir do monorepo via caminho local:

```bash
dsh plugin --profile <name> add ./packages/dsh-mes-connector
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`

## Uso rápido

1. Valide o mapeamento declarativo com `mes_validate`.
2. Transforme registros JSON locais com `mes_map` e revise erros e avisos.

## Limitações

- Auxiliar offline de mapeamento e validação apenas; sem conexão em tempo real MES/ERP/SCADA/OPC, autenticação ou rede.
- Apenas chaves de primeiro nível (sem objetos/arrays aninhados, descoberta de esquema ou conversão de unidades); `number` não aceita símbolos de moeda.

## Documentação e licença

- [Referência detalhada](docs/DETAIL.md) · [Resumo de mercado (EN)](docs/MARKET-en.md) · [Resumo de mercado (ZH)](docs/MARKET-zh.md) · [Roteiro de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licença: Apache-2.0 ([LICENSE](LICENSE))

# dsh-run-alert

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Avaliação pontual somente leitura de alertas de métricas de execução e validação de regras para DSH. Plugin comunitário de terceiros da PerryLink; não é afiliado ao projeto oficial DSH.

- **Versão**: `0.1.2`
- **Compatibilidade**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`
- **Licença**: Apache-2.0

## Por que este plugin

Após uma execução em lote ou verificação de CI, é útil checar rapidamente se taxa de falha, custo, duração ou tokens ultrapassaram limites sem montar uma stack de monitoramento. `dsh-run-alert` lê `.dsh-alert/rules.json` em modo somente leitura, avalia médias de janela em um único instante e separa regras disparadas, não disparadas (com motivo) e inválidas.

## Capacidades e ferramentas

| Ferramenta | Finalidade | Entradas e saídas principais |
| --- | --- | --- |
| `alert_check` | Avalia regras contra um snapshot de métricas | Aceita `metrics` (escalares, arrays, `{ values }` ou `{ samples }`) e caminho opcional de regras; retorna `triggered`, `untriggered` com motivos, regras `invalid` ignoradas (não fatal) e `summary` |
| `alert_rules` | Lista ou valida o arquivo de regras | Aceita `action: "list"` ou `"validate"`; retorna regras ou diagnóstico de validação |

Campos de regra suportados: `metric` (`failureRate` 0–1, `cost`, `durationMs`, `tokens`), `op` (`>`, `<`, `>=`), `threshold` finito e `window` inteiro positivo (padrão `1`, calcula média das últimas `window` amostras numéricas; escalar sempre `samples: 1`). Regras inválidas são ignoradas com motivo sem interromper a avaliação.

## Instalação e ativação

```bash
dsh plugin --profile <name> add dsh-run-alert
```

Ou instale a partir do diretório local do monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-alert
```

## Início rápido e configuração

1. **Validar regras**: crie `.dsh-alert/rules.json` e chame `alert_rules` (`action: "validate"` ou `"list"`).
2. **Avaliar métricas**: chame `alert_check` com seu snapshot `metrics` para inspecionar `triggered`, `untriggered`, `invalid` e `summary`.

Lê `.dsh-alert/rules.json` em modo somente leitura (lança erro com o caminho resolvido se ausente ou inválido) e não grava nada em disco.

## Limites, segurança e documentação

- **Apenas avaliação pontual**: sem histórico, cooldown, deduplicação, histerese ou regras de máximo/percentil.
- **Sem notificações externas**: não envia alertas para Slack, e-mail ou webhook; retorna apenas dados estruturados.
- **Mais documentação**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) e [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

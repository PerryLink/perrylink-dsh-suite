# dsh-predictive-maintenance

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Plugin de pontuação heurística de risco e planejamento de manutenção preditiva a partir de snapshots de ativos. Plugin comunitário de terceiros da PerryLink; não é afiliado ao projeto oficial DSH.

- **Versão**: `0.1.3`
- **Compatibilidade**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`
- **Licença**: Apache-2.0

## Por que este plugin

Equipes de manutenção costumam lidar com métricas dispersas—horas de operação, ciclos, temperatura, vibração e dias desde o último serviço—sem uma forma rápida de priorizar ordens. `dsh-predictive-maintenance` converte snapshots individuais ou de frota em pontuações heurísticas transparentes de 0 a 100, faixas de severidade e planos de manutenção por horizonte totalmente offline.

## Capacidades e ferramentas

| Ferramenta | Finalidade | Entradas e saídas principais |
| --- | --- | --- |
| `maintenance_score` | Pontua o risco de um único snapshot de ativo | Aceita `asset` ou `assetPath` e `thresholds` opcionais; retorna `id`, `score` (0–100), `level` (`low`/`moderate`/`high`/`critical`), `reasons`, `missing` e `summary` |
| `maintenance_plan` | Gera um cronograma de manutenção dentro do horizonte para múltiplos ativos | Aceita `assets` ou `assetsPath` e `horizonDays` opcional (padrão `30`); retorna `items` devidos, `warnings` e contagens em `summary` incluindo `deferred` e `incomplete` |

Métricas opcionais e pesos padrão (campos ausentes não adicionam risco e incrementam `incomplete`): `runtimeHours` (peso 25, alerta 6000 / crítico 9000), `cycles` (peso 20, 400000 / 600000), `temperatureC` (peso 15, 70 / 90), `vibrationMm` (peso 25, 3.5 / 6) e `lastServiceDays` (peso 15, 120 / 180). Níveis: `low` (<20), `moderate` (<45), `high` (<70), `critical` (≥70). Faixas de prazo: imediato (0d, ≥70), urgente (7d, ≥45), planejado (30d, ≥20), observação (90d, >0), apenas monitorar (0).

## Instalação e ativação

```bash
dsh plugin --profile <name> add dsh-predictive-maintenance
```

Ou instale a partir do diretório local do monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-predictive-maintenance
```

## Início rápido e configuração

1. **Avaliar um ativo**: chame `maintenance_score` com `asset` (ou `assetPath`) e, se desejar, personalize limites via `thresholds`.
2. **Gerar plano de frota**: chame `maintenance_plan` com `assets` (ou `assetsPath`) e `horizonDays` (padrão `30`) para obter `items`, `warnings` e `deferred`.

Não exige arquivo de configuração global nem grava estado em disco.

## Limites, segurança e documentação

- **Apenas pontuação heurística por limiares**: não é um modelo de ML treinado; não executa séries temporais, previsão de vida útil restante (RUL) nem substitui limites de segurança do fabricante (OEM).
- **Offline e sem estado**: não se conecta a sensores, historiadores, PLC, SCADA, MES ou rede, e não grava estado local.
- **Mais documentação**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) e [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

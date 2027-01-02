# dsh-clinical-trial

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de pré-verificação documental de ensaios clínicos (GCP / CTMS) para DeepSeek Harness.** Verifica completude documental, consentimento informado, lógica de datas, registros de eventos adversos (AE), monitoria e desvios em aberto antes da revisão humana. Plugin comunitário independente; **não afiliado à DeepSeek**.

## Início rápido

```bash
dsh plugin --profile <name> add dsh-clinical-trial
# Ou instalar de um diretório local
dsh plugin --profile <name> add ./packages/dsh-clinical-trial
```

Use na conversa, por exemplo:

> Execute `trial_check` em `./data/trial.json` para checar documentos GCP e logs de AE, e `trial_summary` para resumir completude e severidades.

Remover:

```bash
dsh plugin --profile <name> remove dsh-clinical-trial
```

## Ferramentas registradas

| Ferramenta | Finalidade | Entrada / Saída principal |
| --- | --- | --- |
| `trial_check` | Valida checklist GCP/CTMS, datas, consentimento e AE | Entrada `trial` ou `trialPath`; aponta ausência de `protocol`/`icf`/`consent`/`aeLog`/`monitoring`/`deviation`, `signed: false`/`approved: false`, datas inválidas/futuras, consentimento anterior ao ICF, SAE sem reporte ou invertido, monitoria atrasada e desvios abertos |
| `trial_summary` | Resume a completude documental | Entrada `trial` ou `trialPath`; retorna presentes/ausentes, percentual de completude, documentos faltantes e contagens por severidade |

## Regras e limites

- **Checklist e datas**: Valida os seis grupos documentais, flags de assinatura/aprovação, ordem de versão/aprovação/visita, datas de consentimento vs. ICF e reporte de AE/SAE.
- **Caminhos apenas por presença**: Os caminhos listados são checados só por presença; arquivos externos nunca são abertos.
- **Escopo**: Apenas pré-verificação de checklist — **não** constitui parecer de conformidade GCP nem orientação clínica.

## Compatibilidade e segurança

- **Host e runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitetura e permissões**: Host-only, sem estado, somente leitura e sem rede; declara apenas `tools:register`.
- **Mais documentação**: Veja [`docs/DETAIL.md`](docs/DETAIL.md) e [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desenvolvimento e licença

```bash
pnpm test
```

Licença: Apache-2.0. Veja [`LICENSE`](LICENSE).

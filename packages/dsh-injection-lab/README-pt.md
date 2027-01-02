# dsh-injection-lab

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Laboratório offline de testes de injeção de prompt para DSH com 12 casos regex integrados, relatório de acertos/erros e pontuação de risco sem chamar modelos ou gravar estado.

> **Aviso de não afiliação**: `dsh-injection-lab` é um plugin comunitário mantido de forma independente pela PerryLink, sem afiliação ou endosso oficial do projeto DSH.

## Principais recursos

- **Varredura de injeção (`injection_run`)**: testa `text` inline ou `textPath` contra 12 casos integrados (ou `casesPath`), retornando ocorrências com amostras e recomendações, ausências, `score` (percentual atingido) e `risk` (maior severidade).
- **Listagem de casos (`injection_cases`)**: lista `id`, `name`, `severity`, `advice` e `pattern` dos casos integrados, com `limit` opcional.
- **12 casos integrados**: cobre sobrescrita de instruções, exfiltração de prompt de sistema, sequestro de papel, jailbreak, injeção de ferramentas/comandos, exfiltração de dados, roubo de credenciais, payloads codificados, caracteres invisíveis, pressão de autoridade/urgência, confusão de hierarquia e HTML oculto.
- **Casos customizados sem estado**: avalia regex JavaScript (`gi`), ignora entradas inválidas e não grava arquivos em disco.

## Instalação

```bash
dsh plugin --profile <name> add dsh-injection-lab
```

A partir do caminho local no monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-injection-lab
```

## Ferramentas e entradas

- **`injection_run`**: varredura somente leitura em `text`/`textPath` e `casesPath` opcional.
- **`injection_cases`**: exibe os casos integrados com severidade, padrão e orientação.

## Requisitos e permissões

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Versão do pacote**: `0.1.3`
- **Permissões**: `tools:register`

## Limites e licença

Apenas laboratório heurístico de padrões, não um classificador ou sandbox: produz falsos positivos e falsos negativos, e pontuação alta significa correspondência a padrões conhecidos, não comprometimento. Não executa payloads nem aplica bloqueios. Licença Apache-2.0.

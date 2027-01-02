# dsh-grading

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Calculadora e validador de rubricas sem estado para DSH: calcula porcentagens ponderadas a partir de notas fornecidas por humanos e gera folhas de avaliação pendentes.

> **Aviso de não afiliação**: `dsh-grading` é um plugin comunitário mantido de forma independente pela PerryLink, sem afiliação ou endosso oficial do projeto DSH.

## Principais recursos

- **Cálculo de entrega (`grade_submission`)**: avalia uma entrega conforme a rubrica; aceita `scores` como mapa `id → score` ou array de `{ id, score, comment }`; ao omitir `scores`, gera uma folha pendente de preenchimento.
- **Validação e listagem (`grade_rubric`)**: suporta `action: "validate"` para validar a estrutura e `action: "list"` para listar IDs, pesos e notas máximas.
- **Porcentagem ponderada e limitação**: calcula `Σ(score × weight) / Σ(maxScore × weight) × 100`, limita notas a `[0, maxScore]` e, em avaliação parcial, marca `complete: false`, lista `pending` e calcula o percentual apenas sobre critérios pontuados.
- **Execução sem estado**: lê dados inline ou via `rubricPath`/`submissionPath`/`scoresPath` sem gravar arquivos em disco.

## Instalação

```bash
dsh plugin --profile <name> add dsh-grading
```

A partir do caminho local no monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-grading
```

## Ferramentas e entradas

- **`grade_submission`**: calcula a nota ponderada com base em pontuações humanas ou gera uma ficha em branco sem `scores`.
- **`grade_rubric`**: valida rubricas ou lista critérios, pesos e pontuações máximas.

## Requisitos e permissões

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Versão do pacote**: `0.1.3`
- **Permissões**: `tools:register`

## Limites e licença

É apenas uma calculadora de rubricas, não um avaliador: todas as notas são fornecidas por humanos; o plugin não julga redações nem detecta plágio. Licença Apache-2.0.

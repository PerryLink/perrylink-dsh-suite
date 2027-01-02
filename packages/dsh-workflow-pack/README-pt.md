# dsh-workflow-pack

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin somente leitura de planejamento e validação de templates de fluxo de trabalho para DSH (DeepSeek Shell) que lista templates JSON empacotados ou personalizados, monta planos topológicos em camadas e detecta ciclos ou etapas inválidas.

> **Aviso de independência**: Projeto comunitário independente mantido pela PerryLink, sem afiliação com a DeepSeek ou a equipe oficial do DSH.

## Recursos principais

- **Listar templates (`workflow_pack_list`)**: Lista o diretório somente leitura `templates/` ou um `templatesDir` personalizado exibindo contagem de etapas e validade.
- **Gerar planos em camadas (`workflow_plan`)**: Carrega `{ id, name, steps: [{ id, title, dependsOn, inputs }] }` por `templateId`, `templatePath` ou `template` em linha, agrupa etapas independentes na mesma camada e retorna camadas ordenadas, ordem total, ciclos e etapas bloqueadas.
- **Validar estrutura (`workflow_validate`)**: Aponta IDs duplicados, dependências desconhecidas e ciclos; templates inválidos são apenas reportados e nunca executados.

## Instalação e configuração

```bash
dsh plugin --profile <name> add dsh-workflow-pack
# Ou a partir de um clone local do monorepo
dsh plugin --profile <name> add ./packages/dsh-workflow-pack
```

Permissões: `tools:register`. Compatibilidade: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Exemplo de uso

```json
{
  "tool": "workflow_plan",
  "arguments": {
    "templateId": "release-check"
  }
}
```

Use `workflow_pack_list` para inspecionar `templates/`, `workflow_validate` para conferir definições e `workflow_plan` para gerar o plano em camadas.

## Templates e limites

- **Ativos somente leitura**: Os templates empacotados ficam em `templates/` em modo somente leitura; o plugin não grava nada em disco.
- **Limites**: Auxiliar de planejamento e validação, não um motor de execução; não executa etapas, agenda jobs, repete falhas, impõe conformidade, corrige ciclos nem estima duração, custo ou contenção de recursos.

## Documentação e licença

- Detalhes técnicos: `docs/DETAIL.md`
- Materiais de catálogo: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licença: Apache-2.0

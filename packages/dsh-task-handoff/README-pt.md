# dsh-task-handoff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin local de passagem estruturada de tarefas para DSH (DeepSeek Shell) que registra objetivos, itens concluídos, pendências, arquivos relacionados e decisões-chave entre agentes, sessões ou turnos.

> **Aviso de independência**: Projeto comunitário independente mantido pela PerryLink, sem afiliação com a DeepSeek ou a equipe oficial do DSH.

## Recursos principais

- **Criar passagem (`handoff_create`)**: Cria um registro estruturado `{ id, task, from, to, context: { goal, done, pending, files, decisions }, createdAt, status: "pending" }` e o adiciona ao armazenamento local.
- **Aceitar passagem (`handoff_accept`)**: Marca a passagem como aceita com `acceptedAt` e `acceptedBy`; chamadas repetidas permanecem idempotentes.
- **Listar e filtrar (`handoff_list`)**: Lista do mais recente ao mais antigo, com filtros por `status`, `to`, `from` ou termo `q`, gerando resumos legíveis em Markdown.

## Instalação e configuração

```bash
dsh plugin --profile <name> add dsh-task-handoff
# Ou a partir de um clone local do monorepo
dsh plugin --profile <name> add ./packages/dsh-task-handoff
```

Permissões: `tools:register`, `fs:read`, `fs:write`. Compatibilidade: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Exemplo de uso

```json
{
  "tool": "handoff_create",
  "arguments": {
    "task": "Concluir regressão pré-lançamento",
    "from": "agent-build",
    "to": "agent-qa",
    "context": {
      "goal": "Confirmar aprovação da suíte principal",
      "done": ["Manifesto de dependências atualizado"],
      "pending": ["Executar testes smoke"],
      "files": ["package.json", "test/smoke.test.js"],
      "decisions": ["Manter versão principal inalterada"]
    }
  }
}
```

Quem assume a tarefa pode consultar `handoff_list` por `to` e `status: "pending"`, revisar o contexto e chamar `handoff_accept`.

## Armazenamento local e limites

- **Armazenamento**: Padrão em `.dsh-handoff/handoffs.json` (`{ "version": 1, "handoffs": [] }`), ajustável via parâmetro `path`.
- **Limites**: Registro local de coordenação, não um barramento de mensagens; não notifica o destinatário, não impõe leitura nem sincroniza entre máquinas; JSON simples sem bloqueio de arquivo, sujeito a sobrescrita em gravações simultâneas.

## Documentação e licença

- Detalhes técnicos: `docs/DETAIL.md`
- Materiais de catálogo: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licença: Apache-2.0

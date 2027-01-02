# dsh-scheduler-plus

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Registro de tarefas por intervalo com dependências, retentativas e rastreamento de despacho em duas fases sobre o `schedule` oficial do DSH. Plugin comunitário de terceiros da PerryLink; não é afiliado ao projeto oficial DSH.

- **Versão**: `0.1.2`
- **Compatibilidade**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacidades**: `tools:register`, `fs:read`, `fs:write`
- **Licença**: Apache-2.0

## Por que este plugin

A ferramenta oficial `schedule` atende lembretes e prompts, enquanto pipelines encadeados de dados ou relatórios exigem dependências, limite de retentativas e controle explícito de despacho. `dsh-scheduler-plus` mantém um registro JSON próprio sem tocar nas tarefas oficiais.

## Capacidades e ferramentas

| Ferramenta | Finalidade | Entradas e saídas principais |
| --- | --- | --- |
| `job_add` | Adiciona uma tarefa por intervalo ao registro | Aceita `{ intervalMinutes, command, dependsOn, retries }`; deriva `id` do comando por padrão e rejeita duplicados |
| `job_list` | Lista status, próxima execução e bloqueadores | Mostra status (`pending`/`ok`/`running`/`failed`/`done`), `nextRun`, flag de vencimento, bloqueadores e falhas |
| `job_run` | Despacho em duas fases e registro de resultado | Primeira chamada retorna comandos vencidos e marca `running`; segunda com `id` e `result: "ok" | "failed"` grava o resultado e agenda a próxima execução; informar `id` despacha mesmo antes de `nextRun` |

Uma dependência é satisfeita após concluir ao menos uma execução (`ok` ou `done`). Cada falha consome uma retentativa; esgotado o limite, torna-se `failed` até edição manual do registro.

## Instalação e ativação

```bash
dsh plugin --profile <name> add dsh-scheduler-plus
```

Ou instale a partir do diretório local do monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-scheduler-plus
```

## Início rápido e configuração

1. **Cadastrar tarefas**: use `job_add` com `dependsOn` e `retries` para gravar em `.dsh-jobs/jobs.json`.
2. **Despachar e confirmar**: chame `job_run`, execute os comandos normalmente e registre com `job_run { id, result: "ok" | "failed" }`.

Registro padrão: `.dsh-jobs/jobs.json` (`{ "version": 1, "jobs": [...] }`).

## Limites, segurança e documentação

- **Separado do `schedule` oficial**: nunca lista, edita, pausa ou cancela agendamentos oficiais.
- **Sem processos nem temporizador em segundo plano**: não abre shell; o vencimento é calculado na chamada; tarefas presas em `running` após queda devem ser resolvidas com `job_run { id, result: "failed" }`; JSON local único sem lock, coordenação multi-host ou parser cron.
- **Mais documentação**: consulte [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) e [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).

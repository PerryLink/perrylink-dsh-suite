# dsh-incident

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Registro local de incidentes em arquivo único e gerador de relatórios Markdown com aliases de severidade e cálculo de MTTR para DSH.

> **Aviso de não afiliação**: `dsh-incident` é um plugin comunitário mantido de forma independente pela PerryLink, sem afiliação ou endosso oficial do projeto DSH.

## Principais recursos

- **Abrir incidente (`incident_open`)**: cria registro com `title`, `id` opcional (auto `INC-N`), `severity`, `status`, timestamps, `rootCause`, `timeline` e `actions`.
- **Atualizar incidente (`incident_update`)**: atualiza por `id`—substitui `status`/`severity`/`rootCause`/timestamps e anexa `timeline`/`actions`; mover para `resolved` preenche `resolvedAt` e sair desse estado o limpa.
- **Relatórios Markdown e MTTR (`incident_report`)**: renderiza Markdown de um `id` ou de todo o registro com contagens por severidade e MTTR, opcionalmente gravando em `outPath`.
- **Aliases e fórmula de MTTR**: normaliza `sev1`–`sev4` → `critical`/`high`/`medium`/`low`, `closed`/`fixed` → `resolved`, `triage`/`ack` → `investigating`; MTTR é a média de `resolvedAt - startedAt` (fallback `detectedAt`) entre incidentes `resolved` com timestamps válidos.

## Instalação

```bash
dsh plugin --profile <name> add dsh-incident
```

A partir do caminho local no monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-incident
```

## Ferramentas e arquivo de estado

- **`incident_open` / `incident_update` / `incident_report`**: gerenciam `.dsh-incident/incidents.json` e exportam relatórios Markdown via `outPath`.

## Requisitos e permissões

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Versão do pacote**: `0.1.3`
- **Permissões**: `tools:register`, `fs:read`, `fs:write`

## Limites e licença

Registro local de arquivo único sem controle de concorrência (gravações simultâneas podem sobrescrever dados); não envia páginas nem sincroniza com PagerDuty/Jira e não normaliza fusos horários. Licença Apache-2.0.

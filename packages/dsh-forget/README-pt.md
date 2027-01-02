# dsh-forget

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Executor local de regras de retenção e esquecimento de dados para DSH (planejamento e aplicação de exclusão e mascaramento em registros JSON / JSONL).

> **Aviso de não afiliação**: `dsh-forget` é um plugin comunitário mantido de forma independente pela PerryLink, sem afiliação ou endosso oficial do projeto DSH.

## Principais recursos

- **Planejamento somente leitura (`forget_plan`)**: avalia regras sem alterar arquivos e retorna por registro a ação (`delete` / `redact` / `keep`), totais, `ageDays` e IDs de regras correspondentes.
- **Aplicação segura (`forget_apply`)**: opera com `dryRun: true` por padrão; apenas com `dryRun: false` grava em `outputPath` (padrão `.dsh-forget/records.applied.json`) e recusa sobrescrever o arquivo de origem.
- **Primeira correspondência vence**: a primeira regra compatível prevalece (`keep` cria exceções); `match.type` aceita string, array ou omissão; `olderThanDays` usa `>=` em relação a `now` (datas inválidas nunca casam, `ageDays: -1`).
- **Mascaramento preservando metadados**: `redact` mantém `id`, `type`, timestamp, `tags` e `tenant`, substitui os demais campos por `[REDACTED]` e registra `redactedFields`.

## Instalação

```bash
dsh plugin --profile <name> add dsh-forget
```

A partir do caminho local no monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-forget
```

## Ferramentas e arquivos de estado

- **`forget_plan`**: aceita array JSON, `{ "records": [...] }`, objeto único ou JSONL e produz o plano de ação.
- **`forget_apply`**: grava a saída transformada sem alterar o arquivo original. Arquivos padrão: `.dsh-forget/rules.json`, `.dsh-forget/records.json`, `.dsh-forget/records.applied.json`.

## Requisitos e permissões

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Versão do pacote**: `0.1.2`
- **Permissões**: `tools:register`, `fs:read`, `fs:write`

## Limites e licença

Este plugin é apenas um transformador de registros, não um apagamento seguro: não garante remoção em backups, snapshots ou logs. Licença Apache-2.0.

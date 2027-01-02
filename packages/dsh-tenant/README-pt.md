# dsh-tenant

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin lógico de políticas multilocatário e auditoria para DSH (DeepSeek Shell) que gerencia vínculos entre locatários e agentes, valida a contenção de caminhos do workspace e agrega registros de auditoria.

> **Aviso de independência**: Projeto comunitário independente mantido pela PerryLink, sem afiliação com a DeepSeek ou a equipe oficial do DSH.

## Recursos principais

- **Vincular agentes (`tenant_bind`)**: Registra `{ tenantId, agentId }` em `.dsh-tenant/registry.json` e grava auditoria; idempotente para o mesmo par e recusa agentes já vinculados a outro locatário, locatário inexistente ou limite `maxAgents` atingido.
- **Verificar acesso (`tenant_check`)**: Avalia `{ tenantId, agentId, resource }` e retorna `allow` ou `deny` com código e motivo após validar existência do locatário, vínculo e contenção em `workspaceRoot`; registra auditoria exceto quando `dryRun: true`.
- **Listar locatários e uso (`tenant_list`)**: Exibe plano, raiz do workspace, limites (`maxAgents`, `maxTokensPerDay`, sendo `0` ilimitado), agentes vinculados e uso agregado de `.dsh-tenant/audit.jsonl` (`maxAgents` aplicado no vínculo; `maxTokensPerDay` apenas informativo).

## Instalação e configuração

```bash
dsh plugin --profile <name> add dsh-tenant
# Ou a partir de um clone local do monorepo
dsh plugin --profile <name> add ./packages/dsh-tenant
```

Permissões: `tools:register`, `fs:read`, `fs:write`. Compatibilidade: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado em `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Exemplo de uso

```json
{
  "tool": "tenant_check",
  "arguments": {
    "tenantId": "acme",
    "agentId": "agent-1",
    "resource": "/srv/tenants/acme/reports/q1.json",
    "dryRun": false
  }
}
```

Vincule com `tenant_bind`, valide acessos com `tenant_check` e acompanhe limites e auditoria em `tenant_list`.

## Armazenamento local e limites

- **Armazenamento**: Usa `.dsh-tenant/registry.json` e `.dsh-tenant/audit.jsonl` por padrão (configuráveis via `registryPath` e `auditPath`).
- **Limites**: Apenas camada lógica de política; não cria usuários do sistema operacional nem impõe permissões de SO/sistema de arquivos; `agentId` é autodeclarado e não autenticado; a contenção de caminho normaliza strings sem resolver links simbólicos ou nomes curtos do Windows e diferencia maiúsculas/minúsculas; sem bloqueio entre processos.

## Documentação e licença

- Detalhes técnicos: `docs/DETAIL.md`
- Materiais de catálogo: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licença: Apache-2.0

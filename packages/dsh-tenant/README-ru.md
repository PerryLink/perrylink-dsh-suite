# dsh-tenant

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Плагин логической мультитенантной политики и аудита для DSH (DeepSeek Shell), управляющий привязкой агентов к арендаторам, проверкой границ пути рабочего пространства и сводкой журнала аудита.

> **Уведомление о независимости**: Независимый проект сообщества PerryLink, не аффилированный с DeepSeek или официальной командой DSH.

## Основные возможности

- **Привязка агентов (`tenant_bind`)**: Привязывает `{ tenantId, agentId }` в `.dsh-tenant/registry.json` и добавляет запись аудита; идемпотентно для той же пары и отклоняет уже привязанного к другому арендатору агента, отсутствующего арендатора или превышение `maxAgents`.
- **Проверка доступа (`tenant_check`)**: Оценивает `{ tenantId, agentId, resource }` и возвращает `allow` или `deny` с кодом и причиной после проверки существования арендатора, привязки и вхождения в `workspaceRoot`; пишет аудит, если не указано `dryRun: true`.
- **Список арендаторов и сводка (`tenant_list`)**: Показывает тариф, корень рабочего пространства, лимиты (`maxAgents`, `maxTokensPerDay`, где `0` — без ограничения), число привязанных агентов и статистику из `.dsh-tenant/audit.jsonl` (`maxAgents` применяется при привязке; `maxTokensPerDay` только отображается).

## Установка и настройка

```bash
dsh plugin --profile <name> add dsh-tenant
# Или из локального клона монорепозитория
dsh plugin --profile <name> add ./packages/dsh-tenant
```

Разрешения: `tools:register`, `fs:read`, `fs:write`. Совместимость: DSH `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Примеры использования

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

Привязывайте агентов через `tenant_bind`, проверяйте доступ через `tenant_check` и отслеживайте лимиты и аудит через `tenant_list`.

## Локальное хранилище и ограничения

- **Хранилище**: По умолчанию `.dsh-tenant/registry.json` и `.dsh-tenant/audit.jsonl` (переопределяются через `registryPath` / `auditPath`).
- **Ограничения**: Только логический слой политики; не создаёт пользователей ОС и не обеспечивает права доступа ОС/ФС; `agentId` заявляется вызывающей стороной без аутентификации; проверка пути выполняет нормализацию строк без разрешения симлинков и коротких имён Windows с учётом регистра; межпроцессной блокировки нет.

## Документация и лицензия

- Технические детали: `docs/DETAIL.md`
- Материалы для каталога: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Лицензия: Apache-2.0

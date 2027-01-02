# dsh-mcp-broker

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Локальный рекомендательный плагин DSH для выдачи, отзыва и учёта временных MCP-лизов (версия `0.1.3`).

> Независимый сторонний плагин (поддерживается `perrylink`). Не связан с основным проектом DSH и поставщиками менеджеров секретов.

## Возможности

`dsh-mcp-broker` ведёт локальный реестр лизов `.dsh-mcp/leases.json` и регистрирует три инструмента (также экспортирует чистую функцию `validateLease(broker, { id, server?, scopes? })` из `lib/logic.js`):

- `mcp_broker_issue`: добавляет лиз `{ server, scopes, ttlSeconds?, id? }`; TTL по умолчанию `900s` (ограничен `1–86400s`), удаляет дубликаты `scopes`, `*` покрывает любую область.
- `mcp_broker_revoke`: идемпотентно помечает лиз как `revoked`.
- `mcp_broker_list`: выводит лизы с эффективным статусом `active | revoked | expired`, фильтрами `server`/`status` и счётчиками; отсутствующий или невалидный `expiresAt` трактуется как `expired`, неизвестный статус переходит в fail-closed `revoked`.

## Установка и требования

```bash
dsh plugin --profile <name> add dsh-mcp-broker
```

Или локально из монорепозитория:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-broker
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Права: `tools:register`, `fs:read`, `fs:write`

## Быстрый старт

1. Выдайте локальный лиз через `mcp_broker_issue`.
2. Проверьте активные, истёкшие и отозванные лизы через `mcp_broker_list`.
3. Идемпотентно отзовите лиз через `mcp_broker_revoke`.

## Ограничения

- Только локальный рекомендательный реестр; не подключается к Vault, 1Password или другим хранилищам секретов.
- Не создаёт и не хранит токены/учётные данные, не обеспечивает криптографическую подпись, защиту от подделки, централизованный отзыв или перехват трафика MCP.

## Документация и лицензия

- [Подробный справочник](docs/DETAIL.md) · [Маркетинговый обзор (EN)](docs/MARKET-en.md) · [Маркетинговый обзор (ZH)](docs/MARKET-zh.md) · [Сценарий скриншотов](docs/SCREENSHOT-STORYBOARD.md)
- Лицензия: Apache-2.0 ([LICENSE](LICENSE))

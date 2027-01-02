# dsh-mcp-gateway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Рекомендательный локальный плагин DSH для реестра MCP-серверов, предварительной проверки allow/deny/ask и журнала аудита JSONL (версия `0.1.3`).

> Независимый сторонний плагин (поддерживается `perrylink`). Не связан с основным проектом DSH и поставщиками MCP-прокси.

## Возможности

`dsh-mcp-gateway` управляет `.dsh-mcp/registry.json` и `.dsh-mcp/audit.jsonl` и регистрирует два инструмента:

- `mcp_registry`: `action: "list"` читает реестр; `action: "add"` добавляет или заменяет сервер с `transport` (`stdio`/`http`), параметрами подключения, списком `tools`, glob-шаблонами `allow`/`deny` (`*`) и уровнем `risk`.
- `mcp_check`: оценивает `{ server, tool }`, дописывает решение в `.dsh-mcp/audit.jsonl` и возвращает `action` (`allow | deny | ask`), `matched`, `reason` и `risk`. Приоритет: (1) явный `deny` блокирует; (2) явный `allow` разрешает даже при высоком риске; (3) пустой `tools` → `ask`; (4) инструмент отсутствует в `tools` → `deny`; (5) заявленный риск `low` → `allow`, `medium`/`high`/`critical` → `ask`.

## Установка и требования

```bash
dsh plugin --profile <name> add dsh-mcp-gateway
```

Или локально из монорепозитория:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-gateway
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Права: `tools:register`, `fs:read`, `fs:write`

## Быстрый старт

1. Зарегистрируйте MCP-сервер через `mcp_registry` (`action: "add"`).
2. Проверьте `{ server, tool }` через `mcp_check` с записью решения в `.dsh-mcp/audit.jsonl`.

## Ограничения

- Только рекомендательная предварительная проверка, не MCP-прокси; не перехватывает, не запускает и не проксирует трафик.
- Неподписанный локальный журнал JSONL; без OAuth, хранилища секретов и удалённой синхронизации; уровни риска задаются оператором.

## Документация и лицензия

- [Подробный справочник](docs/DETAIL.md) · [Маркетинговый обзор (EN)](docs/MARKET-en.md) · [Маркетинговый обзор (ZH)](docs/MARKET-zh.md) · [Сценарий скриншотов](docs/SCREENSHOT-STORYBOARD.md)
- Лицензия: Apache-2.0 ([LICENSE](LICENSE))

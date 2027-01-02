# dsh-mcp-tool-policy

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Рекомендательный плагин DSH только для чтения: оценка и валидация политик MCP-инструментов по `.dsh-mcp/policy.json` (версия `0.1.2`).

> Независимый сторонний плагин (поддерживается `perrylink`). Не связан с основным проектом DSH и поставщиками MCP-прокси.

## Возможности

`dsh-mcp-tool-policy` только читает `.dsh-mcp/policy.json` (не записывает состояние) и регистрирует два инструмента:

- `mcp_policy_check`: оценивает `{ server, tool }` и возвращает итоговое действие (`allow`/`ask`/`deny`), ID совпавших правил, причину, действие по умолчанию и признак его применения. Поддерживает точное имя или `*` для `server`, точное имя или пропуск/`*` для `tool`, регистронезависимое сравнение и приоритет **deny > ask > allow** (затем порядок объявления); отсутствие файла даёт пустую политику с `ask`, битый JSON возвращает ошибку, недопустимые действия нормализуются по принципу fail-closed.
- `mcp_policy_rules`: `mode: "list"` (по умолчанию) возвращает нормализованные правила и счётчики; `mode: "validate"` возвращает `valid`, `errors` и `warnings`.

## Установка и требования

```bash
dsh plugin --profile <name> add dsh-mcp-tool-policy
```

Или локально из монорепозитория:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-tool-policy
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Права: `tools:register`

## Быстрый старт

1. Опишите правила в `.dsh-mcp/policy.json`.
2. Проверьте их через `mcp_policy_rules` (`validate` / `list`).
3. Оцените `{ server, tool }` через `mcp_policy_check`.

## Ограничения

- Рекомендательный инструмент оценки политик, не MCP-прокси и не слой принудительного исполнения.
- Без подписей, защиты от подделки, графического интерфейса и горячей перезагрузки.

## Документация и лицензия

- [Подробный справочник](docs/DETAIL.md) · [Маркетинговый обзор (EN)](docs/MARKET-en.md) · [Маркетинговый обзор (ZH)](docs/MARKET-zh.md) · [Сценарий скриншотов](docs/SCREENSHOT-STORYBOARD.md)
- Лицензия: Apache-2.0 ([LICENSE](LICENSE))

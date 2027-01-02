# dsh-permission-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Плагин DSH только для чтения: статический перевод и валидация правил `allow`/`deny`/`ask` Claude Code в формат DSH (версия `0.1.2`).

> Независимый сторонний плагин (поддерживается `perrylink`). Не связан с основным проектом DSH и Anthropic / Claude Code.

## Возможности

`dsh-permission-migrate` не записывает состояние и не меняет профили, регистрируя два инструмента:

- `permission_migrate`: преобразует встроенный `settings` или `settingsPath` в `{ action, tool, pattern, raw }` со счётчиками по действиям, предупреждениями и выводом `format: "json" | "yaml"`. Сохраняет `:*` без переписывания и задаёт `pattern: "*"` для голых имён инструментов.
- `permission_validate`: проверяет `rules`, `rulesPath` или настройки, сообщая об ошибках (неизвестное действие, пустые поля, не-объект, конфликт действий для одного `tool(pattern)`) и предупреждениях (отсутствие `raw`, дубликаты).

## Установка и требования

```bash
dsh plugin --profile <name> add dsh-permission-migrate
```

Или локально из монорепозитория:

```bash
dsh plugin --profile <name> add ./packages/dsh-permission-migrate
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Права: `tools:register`

## Быстрый старт

1. Переведите правила Claude Code в JSON или YAML через `permission_migrate`.
2. Проверьте пустые поля и конфликты через `permission_validate` перед ручным применением.

## Ограничения

- Только статический транслятор синтаксиса, не слой принудительного исполнения; не применяет правила и не изменяет профили.
- Не проверяет наличие инструментов и не переносит hooks, sandbox, переменные окружения, модели или MCP; выявление конфликтов ограничено идентичными парами `tool(pattern)`.

## Документация и лицензия

- [Подробный справочник](docs/DETAIL.md) · [Маркетинговый обзор (EN)](docs/MARKET-en.md) · [Маркетинговый обзор (ZH)](docs/MARKET-zh.md) · [Сценарий скриншотов](docs/SCREENSHOT-STORYBOARD.md)
- Лицензия: Apache-2.0 ([LICENSE](LICENSE))

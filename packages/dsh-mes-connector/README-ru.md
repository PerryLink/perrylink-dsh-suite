# dsh-mes-connector

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Офлайн-плагин DSH для декларативного сопоставления и валидации полей MES/ERP в плоских JSON-записях (версия `0.1.2`).

> Независимый сторонний плагин (поддерживается `perrylink`). Не связан с основным проектом DSH и поставщиками MES/ERP/SCADA.

## Возможности

`dsh-mes-connector` не сохраняет состояние, работает только с локальным JSON и регистрирует два инструмента:

- `mes_map`: принимает `records`/`recordsPath` и `mapping`/`mappingPath`, возвращая `ok`, `summary`, преобразованные `records`, `errors`, `mappingErrors` и `warnings`. Поддерживает `direct`, `number` (убирает запятые, возвращает число JSON), `date` (UTC ISO 8601) и `uppercase` для ключей верхнего уровня из `sourceFields`/`targetFields` (дубликат цели — ошибка; при продолжении побеждает первое правило).
- `mes_validate`: проверяет структуру встроенного `mapping` без чтения записей и возвращает `ok`, `errors`, `warnings` и `summary`.

## Установка и требования

```bash
dsh plugin --profile <name> add dsh-mes-connector
```

Или локально из монорепозитория:

```bash
dsh plugin --profile <name> add ./packages/dsh-mes-connector
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Права: `tools:register`

## Быстрый старт

1. Проверьте декларативную схему сопоставления через `mes_validate`.
2. Преобразуйте локальные JSON-записи через `mes_map` и просмотрите ошибки строк.

## Ограничения

- Только офлайн-инструмент сопоставления и проверки; без живого подключения к MES/ERP/SCADA/OPC, аутентификации и сетевых вызовов.
- Только ключи верхнего уровня (без вложенных путей, автоопределения схем и конвертации единиц); `number` не обрабатывает символы валют.

## Документация и лицензия

- [Подробный справочник](docs/DETAIL.md) · [Маркетинговый обзор (EN)](docs/MARKET-en.md) · [Маркетинговый обзор (ZH)](docs/MARKET-zh.md) · [Сценарий скриншотов](docs/SCREENSHOT-STORYBOARD.md)
- Лицензия: Apache-2.0 ([LICENSE](LICENSE))

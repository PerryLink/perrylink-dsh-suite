# dsh-check-engine

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Декларативный движок пакетов правил для DeepSeek Harness.** Проверяет текстовые документы и JSON-объекты встроенными (`tender`, `ehs`) или пользовательскими пакетами `*.json`, возвращая структурированные замечания и опциональный SARIF 2.1.0. Независимый плагин сообщества — **не связан с DeepSeek**.

## Быстрый старт

```bash
dsh plugin --profile <name> add dsh-check-engine
# или установка из локальной копии
dsh plugin --profile <name> add ./packages/dsh-check-engine
```

Запуск пакета правил в диалоге:

> Вызови `check_packs` для списка пакетов, затем `check_run` с пакетом `tender` и `format: "sarif"` для проверки тендерной документации.

Удаление плагина:

```bash
dsh plugin --profile <name> remove dsh-check-engine
```

## Зарегистрированные инструменты

| Инструмент | Назначение | Основные вход / выход |
| --- | --- | --- |
| `check_run` | Проверка текста или JSON по пакету правил | Принимает `packId` / `packPath`, `text` / `data`, опционально `format: "sarif"`; возвращает замечания или SARIF 2.1.0 |
| `check_packs` | Список встроенных и локальных пакетов | Возвращает `tender`, `ehs` и локальные пакеты `*.json` |

## Режимы правил и ограничения

- **Текстовые правила**: поддерживает `required`, `forbidden` и `extract`.
- **Правила полей JSON**: поддерживает `required`, `min`, `max`, `equals` и `pattern`.
- **Ограничения**: результаты служат лишь **подсказками для проверки человеком** — не заменяют юридическую, EHS- или сертификационную экспертизу.

## Совместимость и границы безопасности

- **Хост и среда**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Архитектура и права**: чистый Host-only, без состояния и сети, только чтение; объявляет `tools:register`.
- **Дополнительная документация**: см. [`docs/DETAIL.md`](docs/DETAIL.md) и [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Разработка и лицензия

```bash
pnpm test
```

Лицензия: Apache-2.0. См. [`LICENSE`](LICENSE).

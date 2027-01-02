# dsh-approval-rules

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Декларативный движок правил одобрения для DeepSeek Harness.** Оценивает вызовы инструментов по `.dsh-approval/rules.json` с приоритетом **deny > ask > allow** (по умолчанию `ask`). Независимый плагин сообщества — **не связан с DeepSeek**.

## Быстрый старт

```bash
dsh plugin --profile <name> add dsh-approval-rules
# или установка из локальной копии
dsh plugin --profile <name> add ./packages/dsh-approval-rules
```

Оценка политики в диалоге:

> Используй `approval_evaluate` для инструмента `wire_transfer`, риска `high` и суммы `25000`, и покажи сработавшие правила.

Удаление плагина:

```bash
dsh plugin --profile <name> remove dsh-approval-rules
```

## Зарегистрированные инструменты

| Инструмент | Назначение | Основные вход / выход |
| --- | --- | --- |
| `approval_evaluate` | Оценка решения об одобрении | Принимает `{ tool, risk, amount }`; возвращает решение (`deny > ask > allow`) и совпавшие правила |
| `approval_rules` | Просмотр активных правил | Читает и выводит все правила из `.dsh-approval/rules.json` |

## Семантика правил и ограничения

- **Приоритет и значение по умолчанию**: строгое `deny > ask > allow` при нескольких совпадениях; при отсутствии совпадений или файла возвращается `ask`.
- **Фильтры (логическое И)**: `tool` (якорный glob `*` / `?`), `risk` (минимальный риск) и `amountOver` (строгая нижняя граница).
- **Ограничения**: только **рекомендательный** движок решений — читает `.dsh-approval/rules.json` без принудительной блокировки вызовов в хосте.

## Совместимость и границы безопасности

- **Хост и среда**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Архитектура и права**: чистый Host-only, только чтение, без сети, объявляет только `tools:register`.
- **Дополнительная документация**: см. [`docs/DETAIL.md`](docs/DETAIL.md) и [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Разработка и лицензия

```bash
pnpm test
```

Лицензия: Apache-2.0. См. [`LICENSE`](LICENSE).

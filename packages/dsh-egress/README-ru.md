# dsh-egress

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Плагин политики исходящих запросов по доменам и HTTP-методам с JSONL-аудитом для DeepSeek Harness.** Проверяет URL и HTTP-метод по политике рабочей области (`allow | deny | ask`) и дописывает решение в локальный JSONL-журнал. Инструмент принятия решений, а не сетевой прокси. Независимый плагин сообщества; **не аффилирован с DeepSeek**.

## Быстрый старт

```bash
dsh plugin --profile <name> add dsh-egress
# Или установка из локального каталога
dsh plugin --profile <name> add ./packages/dsh-egress
```

Пример запроса:

> Проверь URL и HTTP-метод по `.dsh-egress/policy.json` через `egress_check`, затем выведи сводку решений через `egress_audit`.

Удаление:

```bash
dsh plugin --profile <name> remove dsh-egress
```

## Зарегистрированные инструменты

| Инструмент | Назначение | Основные входы / выходы |
| --- | --- | --- |
| `egress_check` | Оценка `{ url, method }` по политике | Входы `{ url, method }`, опц. `dryRun`; возвращает `allow`/`deny`/`ask`, совпавшие правила и пишет запись аудита (кроме `dryRun`) |
| `egress_audit` | Сводка локального журнала аудита | Читает `.dsh-egress/audit.jsonl`; возвращает статистику по действиям, топ-хосты, методы и последние решения |

## Политика, состояние и ограничения

- **Приоритет**: `deny` > `ask` > `allow` > `default`; `*.example.org` охватывает `example.org` и любые поддомены.
- **Файлы состояния**: `.dsh-egress/policy.json` и `.dsh-egress/audit.jsonl`.
- **Область применения**: **Не перехватывает** трафик дочерних процессов shell, DNS или запросы к провайдерам моделей; для принудительного контроля агент или обёртка должны вызывать `egress_check` до запроса.

## Совместимость и безопасность

- **Хост и среда**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Архитектура и права**: Host-only, без сетевых запросов; объявлены `tools:register`, `fs:read`, `fs:write`.
- **Документация**: См. [`docs/DETAIL.md`](docs/DETAIL.md) и [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Разработка и лицензия

```bash
pnpm test
```

Лицензия: Apache-2.0. См. [`LICENSE`](LICENSE).

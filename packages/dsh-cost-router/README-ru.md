# dsh-cost-router

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Локальный плагин маршрутизации моделей по стоимости и учёта расходов для DeepSeek Harness.** Подбирает рекомендуемую модель по политике цена/качество и остатку бюджета и дописывает расчётные затраты в JSONL-журнал. Никогда не вызывает модели, не читает ключи и не меняет профили. Независимый плагин сообщества; **не аффилирован с DeepSeek**.

## Быстрый старт

```bash
dsh plugin --profile <name> add dsh-cost-router
# Или установка из локального каталога
dsh plugin --profile <name> add ./packages/dsh-cost-router
```

Пример запроса:

> Выбери модель через `route_model` при `complexity: "high"` и остатке бюджета, затем запиши расчётные затраты через `cost_record`.

Удаление:

```bash
dsh plugin --profile <name> remove dsh-cost-router
```

## Зарегистрированные инструменты

| Инструмент | Назначение | Основные входы / выходы |
| --- | --- | --- |
| `route_model` | Подбор модели по качеству и остатку бюджета | Входы `tokensIn`, `tokensOut`, `complexity` (`low`/`medium`/`high` → 2/3/4 или 1–5), `budgetLeft`, опц. `policyPath`; выходы `model`, `estimatedCost`, `reason`, `alternatives` |
| `cost_record` | Расчёт стоимости по политике и запись в JSONL | Входы `model`, `tokensIn`, `tokensOut`, опц. `recordsPath`/`policyPath`; тариф за 1 000 токенов (неизвестные модели пишутся с `0` и пометкой unpriced) |

## Политика, состояние и ограничения

- **Приоритет выбора**: Самая дешёвая модель нужного качества в бюджете → иначе лучшая доступная по бюджету → иначе самая дешёвая с указанием превышения; при пустом списке возвращается `default` со стоимостью `0`.
- **Файлы состояния**: `.dsh-cost/policy.json` (отсутствие = пустая политика) и `.dsh-cost/records.jsonl` (только дозапись), переопределяются в вызове. Конвертации валют нет.
- **Область применения**: Тарифы и оценки задаются пользователем, не являются живыми котировками. Не ограничивает провайдера, не перехватывает вызовы и не вычитает прошлые траты из `budgetLeft` автоматически.

## Совместимость и безопасность

- **Хост и среда**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Архитектура и права**: Host-only, без сетевых запросов; объявлены `tools:register`, `fs:read`, `fs:write`.
- **Документация**: См. [`docs/DETAIL.md`](docs/DETAIL.md) и [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Разработка и лицензия

```bash
pnpm test
```

Лицензия: Apache-2.0. См. [`LICENSE`](LICENSE).

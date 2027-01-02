# dsh-clinical-pathway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Плагин проверки клинических маршрутов для DeepSeek Harness.** Сравнивает эталонный клинический маршрут с фактическими записями, проверяя полноту, порядок шагов и отклонения по дням с заполнителем для неуказанных причин. Независимый плагин сообщества; **не аффилирован с DeepSeek**.

## Быстрый старт

```bash
dsh plugin --profile <name> add dsh-clinical-pathway
# Или установка из локального каталога
dsh plugin --profile <name> add ./packages/dsh-clinical-pathway
```

Пример запроса:

> Используй `pathway_check` для сверки `./data/pathway.json` и `./data/actual.json`, затем `pathway_variance` для расчёта отклонений по дням.

Удаление:

```bash
dsh plugin --profile <name> remove dsh-clinical-pathway
```

## Зарегистрированные инструменты

| Инструмент | Назначение | Основные входы / выходы |
| --- | --- | --- |
| `pathway_check` | Проверка полноты, пропусков и порядка шагов | Входы `pathway`/`pathwayPath` и `actual`/`actualPath`; выходы: выполненные, пропущенные, опциональные, неожиданные, `orderIssues`, задержки, доля выполнения и `ok` |
| `pathway_variance` | Расчёт отклонений по дням и заполнителей причин | Входы `pathway`/`pathwayPath`, `actual`/`actualPath`, опц. `toleranceDays` (`0`); выходы `on-time`/`delayed`/`early`, `reasonPlaceholder`, `unexplained`, `totalDeviationDays` и `totalDelayDays` |

## Правила и ограничения

- **Логика статуса**: `pathway_check` возвращает `ok: false` при пропуске обязательного шага, нарушении порядка или неизвестном `stepId`; сама по себе задержка не сбрасывает `ok`.
- **Отклонения и причины**: `pathway_variance` отсчитывает дни от дня 0; без причины ставит `reasonPlaceholder: "<variance reason not recorded>"` и увеличивает `unexplained`, разделяя знаковое `totalDeviationDays` и положительное `totalDelayDays`.
- **Область применения**: Только административная сверка записей — **не** клиническое суждение и не медицинский совет. Ветвящиеся маршруты и сменные графики не поддерживаются.

## Совместимость и безопасность

- **Хост и среда**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Архитектура и права**: Host-only, без состояния, только чтение, без сетевых запросов; объявлено только `tools:register`.
- **Документация**: См. [`docs/DETAIL.md`](docs/DETAIL.md) и [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Разработка и лицензия

```bash
pnpm test
```

Лицензия: Apache-2.0. См. [`LICENSE`](LICENSE).

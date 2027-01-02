# dsh-claim-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Детерминированный чек-лист предварительной проверки медицинских и страховых заявок для DeepSeek Harness.** Проверяет обязательные документы, допустимые типы, границы сумм, логику дат и соответствие диагноза, а также формирует пакетную сводку. Независимый плагин сообщества — **не связан с DeepSeek**.

## Быстрый старт

```bash
dsh plugin --profile <name> add dsh-claim-review
# или установка из локальной копии
dsh plugin --profile <name> add ./packages/dsh-claim-review
```

Предварительная проверка заявки в диалоге:

> Запусти `claim_check` для `./claims/claim-001.json` на обязательные документы, суммы и диагнозы, затем `claim_summary` для сводки по пакету.

Удаление плагина:

```bash
dsh plugin --profile <name> remove dsh-claim-review
```

## Зарегистрированные инструменты

| Инструмент | Назначение | Основные вход / выход |
| --- | --- | --- |
| `claim_check` | Предварительная проверка одной заявки | Принимает `claim` / `claimPath` и опционально `rules` / `rulesPath`; возвращает `ok: false` при `critical` / `high` / `medium` |
| `claim_summary` | Сводка по пакету заявок | Принимает `claims` / `claimsPath`; возвращает долю прохождения, распределение по серьёзности и сводку проблем |

## Правила и ограничения

- **Настраиваемые правила**: `requiredDocuments`, `allowedTypes`, `requireDiagnosis`, `diagnosisPatterns`, `diagnosisWhitelist`, `minAmount`, `maxAmount` и `maxSubmissionLagDays`.
- **Порог серьёзности**: устанавливает `ok: false` при любом замечании уровня `critical`, `high` или `medium`.
- **Ограничения**: только детерминированный **чек-лист предпроверки** — **не** является решением о выплате или медицинской экспертизой; для дублей и подделок используйте `dsh-fraud`.

## Совместимость и границы безопасности

- **Хост и среда**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Архитектура и права**: чистый Host-only, без состояния и сети, только чтение; объявляет `tools:register`.
- **Дополнительная документация**: см. [`docs/DETAIL.md`](docs/DETAIL.md) и [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Разработка и лицензия

```bash
pnpm test
```

Лицензия: Apache-2.0. См. [`LICENSE`](LICENSE).

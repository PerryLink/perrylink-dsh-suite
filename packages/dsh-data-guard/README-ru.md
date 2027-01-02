# dsh-data-guard

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Локальный плагин поиска и обезличивания чувствительных данных для DeepSeek Harness.** Ищет в тексте номера телефонов, e-mail, номера удостоверений, банковские карты и API-ключи по регулярным выражениям и заменяет совпадения на `[REDACTED:TYPE]` локально, не передавая данные наружу. Независимый плагин сообщества; **не аффилирован с DeepSeek**.

## Быстрый старт

```bash
dsh plugin --profile <name> add dsh-data-guard
# Или установка из локального каталога
dsh plugin --profile <name> add ./packages/dsh-data-guard
```

Пример запроса:

> Проверь `./notes/export.txt` через `data_scan` и получи обезличенный текст с помощью `data_redact`.

Удаление:

```bash
dsh plugin --profile <name> remove dsh-data-guard
```

## Зарегистрированные инструменты

| Инструмент | Назначение | Основные входы / выходы |
| --- | --- | --- |
| `data_scan` | Поиск чувствительных идентификаторов в тексте | Вход `text` или `textPath`; возвращает `{ type, severity, start, end, match }`, счётчики по типам/уровням и максимальный уровень |
| `data_redact` | Замена совпадений на `[REDACTED:TYPE]` | Вход `text` или `textPath`; возвращает обезличенный текст и число замен |

## Правила, настройки и ограничения

- **Встроенный набор**: `phone`, `email`, `id_card`, `api_key`, `bank_card` (`id_card`/`api_key` critical, `phone`/`bank_card` high, `email` medium); перекрытия разрешаются по порядку правил (`id_card` выше `bank_card`).
- **Свои правила**: Опциональный файл `.dsh-dataguard/rules.json` (только чтение) заменяет встроенный набор; всегда добавляется флаг `g` с сохранением `i`/`m`/`s`/`u`, некорректные правила пропускаются; файлы не записываются.
- **Область применения**: Эвристическая regex-защита, а не система классификации данных. Нет проверки контрольных сумм/Луна, сканирования изображений/PDF/таблиц и автоперехвата; проверяйте результат вручную.

## Совместимость и безопасность

- **Хост и среда**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Архитектура и права**: Host-only, без состояния, только чтение, без сетевых запросов; объявлено только `tools:register`.
- **Документация**: См. [`docs/DETAIL.md`](docs/DETAIL.md) и [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Разработка и лицензия

```bash
pnpm test
```

Лицензия: Apache-2.0. См. [`LICENSE`](LICENSE).

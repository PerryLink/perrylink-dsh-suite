# dsh-data-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Плагин проверки контрактов данных JSON и сравнения версий для DeepSeek Harness.** Проверяет JSON-объекты или массивы объектов по правилам полей и сравнивает две версии контракта перед выкаткой. Независимый плагин сообщества; **не аффилирован с DeepSeek**.

## Быстрый старт

```bash
dsh plugin --profile <name> add dsh-data-contract
# Или установка из локального каталога
dsh plugin --profile <name> add ./packages/dsh-data-contract
```

Пример запроса:

> Проверь `./data/users.json` по `.dsh-data-contract/contract.json` через `contract_validate` и сравни `v1.json` с `v2.json` через `contract_diff`.

Удаление:

```bash
dsh plugin --profile <name> remove dsh-data-contract
```

## Зарегистрированные инструменты

| Инструмент | Назначение | Основные входы / выходы |
| --- | --- | --- |
| `contract_validate` | Проверка JSON-объектов или массивов по правилам полей | Входы `data`/`dataPath` и `contract`/`contractPath` (по умолч. `.dsh-data-contract/contract.json`); возвращает `findings` и сводку по категориям |
| `contract_diff` | Сравнение двух версий контракта | Входы `a`/`aPath` и `b`/`bPath`; возвращает добавленные, удалённые и изменённые поля |

## Правила и ограничения

- **Поддерживаемые ограничения**: `integer`, `number`, `string`, `boolean`, `required`, `min`/`max`, `pattern`, `enum`; отсутствующие, `null` или пустые обязательные поля помечаются как `missing`.
- **Путь по умолчанию**: Читает `.dsh-data-contract/contract.json`, не создаёт файлов состояния.
- **Область применения**: Проверяет только поля верхнего уровня; нет вложенных контрактов, JSON Schema, приведения типов, уникальности, межполевых правил и исправления данных; неизвестные поля игнорируются.

## Совместимость и безопасность

- **Хост и среда**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Архитектура и права**: Host-only, без состояния, только чтение, без сетевых запросов; объявлено только `tools:register`.
- **Документация**: См. [`docs/DETAIL.md`](docs/DETAIL.md) и [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Разработка и лицензия

```bash
pnpm test
```

Лицензия: Apache-2.0. См. [`LICENSE`](LICENSE).

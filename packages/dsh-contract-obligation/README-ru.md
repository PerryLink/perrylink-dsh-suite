# dsh-contract-obligation

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Плагин извлечения договорных обязательств и локального реестра сроков для DeepSeek Harness.** Находит пункты с обязательствами и сроками, определяет ответственную сторону, нормализует даты в `dueAt` и ведёт локальный JSON-реестр для контроля сроков. Независимый плагин сообщества; **не аффилирован с DeepSeek**.

## Быстрый старт

```bash
dsh plugin --profile <name> add dsh-contract-obligation
# Или установка из локального каталога
dsh plugin --profile <name> add ./packages/dsh-contract-obligation
```

Пример запроса:

> Извлеки обязательства из `./contracts/vendor.txt` через `obligation_extract`, затем добавь их и проверь сроки на 14 дней через `obligation_ledger` (`add`, `due`).

Удаление:

```bash
dsh plugin --profile <name> remove dsh-contract-obligation
```

## Зарегистрированные инструменты

| Инструмент | Назначение | Основные входы / выходы |
| --- | --- | --- |
| `obligation_extract` | Извлечение обязательств и сроков (только чтение) | Вход `text` или `textPath`; возвращает `party`, `obligation`, `deadline`, `clause` и `line` (с 1) |
| `obligation_ledger` | Ведение локального JSON-реестра и поиск сроков | Входы `action` (`add`/`list`/`due`), опц. `ledgerPath`; `add` устраняет дубликаты; `due` возвращает открытые пункты за `days` (по умолч. `14`, включая просроченные) с сортировкой по `daysLeft` |

## Правила, состояние и ограничения

- **Извлечение и реестр**: Распознаёт формулировки обязательств на китайском/английском и относительные/абсолютные даты; файл по умолчанию — `.dsh-contract/ledger.json` (создаётся при первом `add`, переопределяется через `ledgerPath`).
- **Эвристические ограничения**: Регулярные выражения могут пропустить перефразированные пункты; сторона берётся по первому упоминанию, рабочие дни считаются как календарные.
- **Область применения**: `due` лишь фильтрует при чтении (без напоминаний). Нет PDF/DOCX/OCR, проверки подписей и **не является** юридической консультацией.

## Совместимость и безопасность

- **Хост и среда**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Архитектура и права**: Host-only, без сетевых запросов; объявлены `tools:register`, `fs:read`, `fs:write`.
- **Документация**: См. [`docs/DETAIL.md`](docs/DETAIL.md) и [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Разработка и лицензия

```bash
pnpm test
```

Лицензия: Apache-2.0. См. [`LICENSE`](LICENSE).

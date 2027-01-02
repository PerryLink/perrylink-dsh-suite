# dsh-context-atlas

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Плагин карты состава контекста для DeepSeek Harness.** Анализирует стенограмму диалога, показывая расход токенов по ролям и разделам Markdown, повторяющиеся абзацы и зафиксированные события сжатия, выдавая отчёт и рекомендации только для чтения. Независимый плагин сообщества; **не аффилирован с DeepSeek**.

## Быстрый старт

```bash
dsh plugin --profile <name> add dsh-context-atlas
# Или установка из локального каталога
dsh plugin --profile <name> add ./packages/dsh-context-atlas
```

Пример запроса:

> Запусти `context_atlas` для `./data/transcript.json` (`top: 10`), чтобы показать токены по ролям и разделам, дубликаты и события сжатия.

Удаление:

```bash
dsh plugin --profile <name> remove dsh-context-atlas
```

## Зарегистрированные инструменты

| Инструмент | Назначение | Основные входы / выходы |
| --- | --- | --- |
| `context_atlas` | Карта токенов, дубликатов и событий сжатия | Вход `transcript` или `transcriptPath`, опц. `top` (`10`); выходы `totalChars`, `totalTokens` (`ceil(chars / 4)`), `byRole`, `bySection`, `duplicates` (топ-5), `compactionEvents` и не менее 3 `recommendations` |

## Правила и ограничения

- **Гибкий ввод**: `messages[].content` принимает строки, числа или массивы блоков; выявляет события с `compact`, `summar`, `truncat`, `prune`, `compress` или `condens`.
- **Эвристические границы**: Оценка `chars / 4` не заменяет токенизатор модели и может сильно отличаться для CJK и кода; разделы определяются по заголовкам Markdown, а дубликаты — по точному совпадению абзацев от 40 символов после нормализации пробелов.
- **Только чтение**: Не сжимает и не переписывает стенограмму.

## Совместимость и безопасность

- **Хост и среда**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Архитектура и права**: Host-only, без состояния, только чтение, без сетевых запросов; объявлено только `tools:register`.
- **Документация**: См. [`docs/DETAIL.md`](docs/DETAIL.md) и [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Разработка и лицензия

```bash
pnpm test
```

Лицензия: Apache-2.0. См. [`LICENSE`](LICENSE).

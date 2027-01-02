# dsh-audit-workpaper

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Локальный плагин рабочих документов аудита для DeepSeek Harness.** Фиксирует счета, выборки, доказательства и выводы, проверяет полноту, перекрёстные ссылки и покрытие существенности (`material` / `materiality`), а также экспортирует в Markdown или CSV. Независимый плагин сообщества — **не связан с DeepSeek**.

## Быстрый старт

```bash
dsh plugin --profile <name> add dsh-audit-workpaper
# или установка из локальной копии
dsh plugin --profile <name> add ./packages/dsh-audit-workpaper
```

Создание и проверка рабочего документа в диалоге:

> Используй `workpaper_create` для создания документа по дебиторской задолженности с выборкой и доказательствами, затем `workpaper_check` для проверки ссылок и покрытия существенности.

Удаление плагина:

```bash
dsh plugin --profile <name> remove dsh-audit-workpaper
```

## Зарегистрированные инструменты

| Инструмент | Назначение | Основные вход / выход |
| --- | --- | --- |
| `workpaper_create` | Создать или сохранить рабочий документ | Локально сохраняет счета, выборки, доказательства и выводы |
| `workpaper_check` | Проверить полноту и покрытие | Проверяет обязательные поля, перекрёстные ссылки и покрытие `material` / `materiality` |
| `workpaper_export` | Экспорт рабочих документов | Сохраняет Markdown или CSV в `.dsh-audit-wp/exports/` |

## Хранение и ограничения

- **Локальное хранилище**: рабочие документы в `.dsh-audit-wp/workpapers.json`, экспорт в `.dsh-audit-wp/exports/`.
- **Структурированные проверки**: выявляет пропуски полей, битые ссылки на доказательства и нехватку покрытия существенности.
- **Ограничения**: структурированный чек-лист — **не** заменяет официальное аудиторское заключение; JSON-файл без блокировок.

## Совместимость и границы безопасности

- **Хост и среда**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Архитектура и права**: чистый Host-only, без сети; явно объявляет `tools:register`, `fs:read` и `fs:write` для `.dsh-audit-wp/`.
- **Дополнительная документация**: см. [`docs/DETAIL.md`](docs/DETAIL.md) и [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Разработка и лицензия

```bash
pnpm test
```

Лицензия: Apache-2.0. См. [`LICENSE`](LICENSE).

# dsh-workspace-index

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Лёгкий локальный плагин подстрочного индекса рабочего пространства для DSH (DeepSeek Shell), формирующий JSON-индекс из переданных вызывающей стороной записей и фильтрующий их по тексту, тегу и расширению.

> **Уведомление о независимости**: Независимый проект сообщества PerryLink, не аффилированный с DeepSeek или официальной командой DSH.

## Основные возможности

- **Построение индекса (`index_build`)**: Принимает встроенный `files` или `filesPath` с записями `{ path, size?, tags?, text? }` (`size` по умолчанию равен длине `text` в байтах UTF-8, для дублирующихся путей сохраняется последняя запись, пути приводятся относительно `root`) и записывает `.dsh-workspace-index/index.json` или указанный `indexPath`.
- **Поиск по индексу (`index_query`)**: Фильтрует сохранённый индекс или встроенный объект `index` по параметрам `{ text, tag, ext, limit }`.

## Установка и настройка

```bash
dsh plugin --profile <name> add dsh-workspace-index
# Или из локального клона монорепозитория
dsh plugin --profile <name> add ./packages/dsh-workspace-index
```

Разрешения: `tools:register`, `fs:read`, `fs:write`. Совместимость: DSH `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Примеры использования

```json
{
  "tool": "index_build",
  "arguments": {
    "root": "/workspace/demo",
    "files": [
      { "path": "/workspace/demo/src/app.js", "tags": ["core"], "text": "export function run() {}" }
    ]
  }
}
```

После построения используйте `index_query` (например, `{ "text": "export", "ext": ".js", "limit": 20 }`) для выборки совпадений.

## Локальное хранилище и ограничения

- **Хранилище**: По умолчанию `.dsh-workspace-index/index.json` (переопределяется через `indexPath`).
- **Ограничения**: Индекс подстрок, а не полнотекстовый поисковый движок (без стемминга, токенизации, ранжирования и фильтрации прав); индексирует только переданный вызывающей стороной текст и никогда не обходит ФС, не читает файлы, не следует по симлинкам, не исключает секреты и не отслеживает изменения; при изменениях индекс нужно перестроить, а крупные рабочие пространства дают большие JSON-файлы.

## Документация и лицензия

- Технические детали: `docs/DETAIL.md`
- Материалы для каталога: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Лицензия: Apache-2.0

# dsh-task-handoff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Локальный плагин структурированной передачи задач для DSH (DeepSeek Shell), фиксирующий цель, выполненные шаги, оставшиеся пункты, связанные файлы и ключевые решения при передаче между агентами, сессиями или сменами.

> **Уведомление о независимости**: Независимый проект сообщества PerryLink, не аффилированный с DeepSeek или официальной командой DSH.

## Основные возможности

- **Создание передачи (`handoff_create`)**: Создаёт структурированную запись `{ id, task, from, to, context: { goal, done, pending, files, decisions }, createdAt, status: "pending" }` и добавляет её в локальное хранилище.
- **Подтверждение приёма (`handoff_accept`)**: Помечает передачу как принятую с полями `acceptedAt` и `acceptedBy`; повторный вызов остаётся идемпотентным.
- **Список и фильтрация (`handoff_list`)**: Выводит записи от новых к старым с фильтрами `status`, `to`, `from` и поиском `q`, формируя удобные Markdown-сводки.

## Установка и настройка

```bash
dsh plugin --profile <name> add dsh-task-handoff
# Или из локального клона монорепозитория
dsh plugin --profile <name> add ./packages/dsh-task-handoff
```

Разрешения: `tools:register`, `fs:read`, `fs:write`. Совместимость: DSH `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Примеры использования

```json
{
  "tool": "handoff_create",
  "arguments": {
    "task": "Завершить предрелизную регрессию",
    "from": "agent-build",
    "to": "agent-qa",
    "context": {
      "goal": "Убедиться в прохождении основных тестов",
      "done": ["Обновлён манифест зависимостей"],
      "pending": ["Запустить smoke-тесты"],
      "files": ["package.json", "test/smoke.test.js"],
      "decisions": ["Мажорную версию не менять"]
    }
  }
}
```

Принимающая сторона вызывает `handoff_list` с фильтрами `to` и `status: "pending"`, знакомится с контекстом и фиксирует приём через `handoff_accept`.

## Локальное хранилище и ограничения

- **Хранилище**: По умолчанию `.dsh-handoff/handoffs.json` (`{ "version": 1, "handoffs": [] }`), путь можно переопределить параметром `path`.
- **Ограничения**: Локальный журнал координации, а не шина сообщений; не уведомляет получателя, не принуждает к чтению и не синхронизируется между хостами; обычный JSON без блокировок, при конкурентной записи возможна перезапись данных.

## Документация и лицензия

- Технические детали: `docs/DETAIL.md`
- Материалы для каталога: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Лицензия: Apache-2.0

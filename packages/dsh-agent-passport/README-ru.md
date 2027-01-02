# dsh-agent-passport

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Реестр идентификаторов агентов и аудит авторизации для DeepSeek Harness.** Регистрирует области действия, белые списки инструментов (`*` и шаблоны вроде `db_*`) и срок действия для каждого агента, записывая проверки в JSONL-журнал. Независимый плагин сообщества — **не связан с DeepSeek**.

## Быстрый старт

```bash
dsh plugin --profile <name> add dsh-agent-passport
# или установка из локальной копии
dsh plugin --profile <name> add ./packages/dsh-agent-passport
```

Регистрация и проверка в диалоге:

> Используй `identity_bind`, чтобы привязать `analyst-bot` к области только для чтения и списку `db_*`, затем проверь `db_query` через `identity_check`.

Удаление плагина:

```bash
dsh plugin --profile <name> remove dsh-agent-passport
```

## Зарегистрированные инструменты

| Инструмент | Назначение | Основные вход / выход |
| --- | --- | --- |
| `identity_bind` | Регистрация или обновление агента | Привязывает ID агента, области, белый список (`*`, `db_*`) и срок действия |
| `identity_check` | Проверка авторизации вызова | Возвращает `allow` / `deny` / `expired` и добавляет запись аудита |
| `identity_list` | Список зарегистрированных агентов | Возвращает реестр агентов и сводку статусов |

## Файлы состояния и ограничения

- **Локальное хранилище**: реестр в `.dsh-identity/registry.json`, журнал аудита в `.dsh-identity/audit.jsonl`.
- **Шаблоны**: поддерживаются `*` и префиксные/суффиксные маски (`db_*`); по истечении срока возвращается `expired`.
- **Ограничения**: только **рекомендательная** проверка — без шифрования, криптоподписи и хеш-цепочки; доверяет локальным часам.

## Совместимость и границы безопасности

- **Хост и среда**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Архитектура и права**: чистый Host-only, без сети; явно объявляет `tools:register`, `fs:read` и `fs:write` для `.dsh-identity/`.
- **Дополнительная документация**: см. [`docs/DETAIL.md`](docs/DETAIL.md) и [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Разработка и лицензия

```bash
pnpm test
```

Лицензия: Apache-2.0. См. [`LICENSE`](LICENSE).

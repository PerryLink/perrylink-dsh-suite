# dsh-legal-hold

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Плагин DSH для локального реестра юридических удержаний (legal hold), проверки полноты и фиксации снятия (версия `0.1.3`).

> Независимый сторонний плагин (поддерживается `perrylink`). Не связан с основным проектом DSH и платформами e-discovery.

## Возможности

`dsh-legal-hold` хранит записи в `.dsh-legal-hold/holds.json` (`{ "version": 1, "holds": [] }`, путь переопределяется через `path`) и регистрирует три инструмента:

- `hold_create`: создаёт запись `{ id, matter, custodians, sources, startedAt, releasedAt, status, notes }` и добавляет её в реестр.
- `hold_check`: проверяет встроенный объект, запись по `id` или весь реестр, выявляя `missing-matter`, `missing-custodians`, `missing-sources`, `missing-startedAt` и `invalid-startedAt`.
- `hold_release`: отмечает снятие удержания с отметкой времени и опциональной заметкой (идемпотентно).

## Установка и требования

```bash
dsh plugin --profile <name> add dsh-legal-hold
```

Или локально из монорепозитория:

```bash
dsh plugin --profile <name> add ./packages/dsh-legal-hold
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Права: `tools:register`, `fs:read`, `fs:write`

## Быстрый старт

1. Зарегистрируйте удержание через `hold_create` (`matter`, `custodians`, `sources`, `startedAt`).
2. Проверьте полноту полей и корректность дат через `hold_check`.
3. Зафиксируйте снятие через `hold_release`.

## Ограничения и отказ от ответственности

- Вспомогательный локальный реестр; не является юридической консультацией или системой сохранности доказательств.
- Не накладывает реальные удержания, не уведомляет хранителей, не замораживает данные и не обеспечивает блокировку файлов или неизменяемый аудит.

## Документация и лицензия

- [Подробный справочник](docs/DETAIL.md) · [Маркетинговый обзор (EN)](docs/MARKET-en.md) · [Маркетинговый обзор (ZH)](docs/MARKET-zh.md) · [Сценарий скриншотов](docs/SCREENSHOT-STORYBOARD.md)
- Лицензия: Apache-2.0 ([LICENSE](LICENSE))

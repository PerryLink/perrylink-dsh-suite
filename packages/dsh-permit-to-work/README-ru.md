# dsh-permit-to-work

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Офлайн-плагин DSH для проверки нарядов-допусков (Permit-to-Work), фиксации согласований и контроля срока действия (версия `0.1.3`).

> Независимый сторонний плагин (поддерживается `perrylink`). Не связан с основным проектом DSH и поставщиками EHS/MES.

## Возможности

`dsh-permit-to-work` регистрирует два инструмента:

- `permit_check` (только чтение): проверяет `permit`/`permitPath` и опциональный `now` на обязательные поля, меры безопасности для работ повышенного риска (`hot-work`/`confined-space`/`working-at-height`/`electrical`/`excavation`/`lifting`), обязательные согласования (`area-authority`, `safety`) и окно действия, возвращая `ok`, `decision`, `phase`, `findings`, `missingControls`, `missingApprovals` и `summary`.
- `permit_approve`: добавляет согласование в `permitPath` и записывает в `outPath` (либо обновляет `permitPath` на месте); отклоняет дублирующиеся роли, будущие даты, просроченные/завершённые допуски, некорректные даты и допуски, заблокированные отсутствием мер контроля.

## Установка и требования

```bash
dsh plugin --profile <name> add dsh-permit-to-work
```

Или локально из монорепозитория:

```bash
dsh plugin --profile <name> add ./packages/dsh-permit-to-work
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Права: `tools:register`, `fs:read`, `fs:write`

## Быстрый старт

1. Проверьте меры контроля, согласования и сроки действия через `permit_check`.
2. Зафиксируйте согласования ответственного за участок и службы охраны труда через `permit_approve`.

## Ограничения и отказ от ответственности

- Вспомогательный чек-лист и реестр записей; не является официальной системой выдачи нарядов-допусков и не заменяет юридическое или производственное согласование.
- Встроенные меры и роли являются примерами и сопоставляются по подстрокам; не проверяет подписи, удостоверения, показания газоанализаторов и личность, без живой интеграции с EHS/MES.

## Документация и лицензия

- [Подробный справочник](docs/DETAIL.md) · [Маркетинговый обзор (EN)](docs/MARKET-en.md) · [Маркетинговый обзор (ZH)](docs/MARKET-zh.md) · [Сценарий скриншотов](docs/SCREENSHOT-STORYBOARD.md)
- Лицензия: Apache-2.0 ([LICENSE](LICENSE))

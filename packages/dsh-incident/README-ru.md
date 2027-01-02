# dsh-incident

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Однофайловый локальный реестр инцидентов и генератор отчётов Markdown с псевдонимами серьёзности и расчётом MTTR для DSH.

> **Уведомление об отсутствии аффилиации**: `dsh-incident` — независимый плагин сообщества, поддерживаемый PerryLink, без официальной аффилиации или одобрения со стороны проекта DSH.

## Основные возможности

- **Открытие инцидента (`incident_open`)**: добавляет запись с `title`, необязательным `id` (авто `INC-N`), `severity`, `status`, временными метками, `rootCause`, `timeline` и `actions`.
- **Обновление инцидента (`incident_update`)**: обновляет по `id`—заменяет `status`/`severity`/`rootCause`/метки времени и дописывает `timeline`/`actions`; переход в `resolved` заполняет `resolvedAt`, выход из него очищает поле.
- **Отчёты Markdown и MTTR (`incident_report`)**: формирует Markdown по одному `id` или всему реестру с подсчётом серьёзности и MTTR, с опциональным сохранением в `outPath`.
- **Псевдонимы и формула MTTR**: нормализует `sev1`–`sev4` → `critical`/`high`/`medium`/`low`, `closed`/`fixed` → `resolved`, `triage`/`ack` → `investigating`; MTTR — среднее `resolvedAt - startedAt` (или `detectedAt` при отсутствии `startedAt`) по инцидентам `resolved` с корректными метками времени.

## Установка

```bash
dsh plugin --profile <name> add dsh-incident
```

Из локального пути монорепозитория:

```bash
dsh plugin --profile <name> add ./packages/dsh-incident
```

## Инструменты и файл состояния

- **`incident_open` / `incident_update` / `incident_report`**: работают с единым локальным реестром `.dsh-incident/incidents.json` и сохраняют отчёты Markdown в `outPath`.

## Требования и разрешения

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Версия пакета**: `0.1.3`
- **Разрешения**: `tools:register`, `fs:read`, `fs:write`

## Ограничения и лицензия

Однофайловый локальный реестр без контроля конкурентного доступа (одновременная запись может перезаписать данные); не отправляет оповещения, не синхронизируется с PagerDuty/Jira и не нормализует часовые пояса. Лицензия: Apache-2.0.

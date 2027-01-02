# @perrylink/dsh-pia-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Плагин DSH для предварительного скрининга оценки воздействия на приватность (PIPL/GDPR) и чек-листа из восьми контролей (пакет `@perrylink/dsh-pia-review`, версия `0.1.1`).

> Независимый сторонний плагин (поддерживается `perrylink`). Не связан с основным проектом DSH, регуляторами или юридическими фирмами.

## Возможности

`@perrylink/dsh-pia-review` не сохраняет состояние и не выполняет сетевые запросы (читает только опциональный `inputPath`), регистрируя два инструмента:

- `privacy_assess`: анализирует `input` или `inputPath` (`dataTypes`, `purpose`, `retentionDays`, `crossBorder`, `consent`, `thirdParties`) и возвращает `risk`, `score`, `findings`, `missingControls`, `recommendations` и `summary` — проверяет пропуски, чувствительные данные без отдельного согласия, трансграничную передачу без признанного механизма, третьих лиц без DPA и триггеры DPIA.
- `privacy_checklist`: возвращает чек-лист из восьми пунктов с требуемыми доказательствами и правовыми ссылками.

## Установка и требования

```bash
dsh plugin --profile <name> add @perrylink/dsh-pia-review
```

Или локально из монорепозитория:

```bash
dsh plugin --profile <name> add ./packages/dsh-pia-review
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Права: `tools:register`

## Быстрый старт

1. Проверьте план обработки персональных данных в JSON через `privacy_assess`.
2. Используйте `privacy_checklist` для подготовки доказательств к проверке юристом или DPO.

## Ограничения и отказ от ответственности

- Инструмент предварительного скрининга, не юридическая консультация и не сертификация соответствия PIPL/GDPR.
- Эвристика по переданным полям и ключевым словам; не проверяет реальные согласия, договоры и меры безопасности. Обратитесь к профильному юристу или DPO.

## Документация и лицензия

- [Подробный справочник](docs/DETAIL.md) · [Маркетинговый обзор (EN)](docs/MARKET-en.md) · [Маркетинговый обзор (ZH)](docs/MARKET-zh.md) · [Сценарий скриншотов](docs/SCREENSHOT-STORYBOARD.md)
- Лицензия: Apache-2.0 ([LICENSE](LICENSE))

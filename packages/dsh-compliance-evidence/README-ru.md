# dsh-compliance-evidence

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Плагин сборки доказательств соответствия для DeepSeek Harness.** Сканирует локальные журналы `*.jsonl`, сопоставляет их с контролями SOC 2, ISO 27001 и MLPS и формирует пакет доказательств с хэшами SHA-256 и отчётом о пробелах. Независимый плагин сообщества; **не аффилирован с DeepSeek**.

## Быстрый старт

```bash
dsh plugin --profile <name> add dsh-compliance-evidence
# Или установка из локального каталога
dsh plugin --profile <name> add ./packages/dsh-compliance-evidence
```

Пример запроса:

> Собери пакет доказательств с SHA-256 из `./audit-logs` через `evidence_collect`, затем проверь пробелы через `evidence_gaps`.

Удаление:

```bash
dsh plugin --profile <name> remove dsh-compliance-evidence
```

## Зарегистрированные инструменты

| Инструмент | Назначение | Основные входы / выходы |
| --- | --- | --- |
| `evidence_collect` | Сканирование `*.jsonl` и сборка хэшированного пакета | Входы `evidenceDir`, опц. `controlsPath`/`outputPath`; сопоставляет `type`/`action`/`evidenceType`/`types` с 8 стартовыми контролями (SOC 2 / ISO 27001 / MLPS); возвращает `items` с SHA-256, `sha256` пакета, счётчики, `gaps` и `markdown` |
| `evidence_gaps` | Оценка пробелов покрытия контролей | Входы `evidencePath` и опц. `controlsPath`; возвращает закрытые, частичные и отсутствующие контроли |

## Правила, состояние и ограничения

- **Контроли и запись**: Рекомендуемый путь своих контролей — `.dsh-compliance-evidence/controls.json`. Без `outputPath` на диск ничего не записывается.
- **Стартовые контроли**: 8 встроенных примеров требуют все `evidenceTypes`; для реального аудита замените собственной матрицей.
- **Область применения**: Только локальная систематизация доказательств — **не** сертификация и не аудиторское заключение; нет ЭЦП, TSA и контроля сроков хранения.

## Совместимость и безопасность

- **Хост и среда**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Архитектура и права**: Host-only, без сетевых запросов; объявлены `tools:register`, `fs:read`, `fs:write`.
- **Документация**: См. [`docs/DETAIL.md`](docs/DETAIL.md) и [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Разработка и лицензия

```bash
pnpm test
```

Лицензия: Apache-2.0. См. [`LICENSE`](LICENSE).

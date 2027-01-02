# dsh-tax-reconcile

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Плагин трёхсторонней налоговой сверки только для чтения для DSH (DeepSeek Shell), сопоставляющий счета, налоговые декларации и главную книгу по номеру счёта (`no`) для выявления пропусков и расхождений по сумме и налогу.

> **Уведомление о независимости**: Независимый проект сообщества PerryLink, не аффилированный с DeepSeek или официальной командой DSH.

## Основные возможности

- **Трёхсторонняя сверка (`tax_reconcile`)**: Принимает встроенные массивы (`invoices`, `filings`, `ledger`) или пути к файлам (`invoicesPath`, `filingsPath`, `ledgerPath`), поддерживает вывод `format: "json" | "csv"`.
- **Отчёт о расхождениях**: Читает записи `{ no, date, amount, tax }`, сопоставляет по `no` относительно счетов и возвращает `matched`, `missingInFiling`, `missingInLedger`, `amountDiffs` и `taxDiffs` (знаковые разницы с допуском по умолчанию `0.01`).
- **Сироты и качество данных**: Подсчитывает `orphanFilings`, `orphanLedger`, некорректные записи и дублирующиеся номера счетов.

## Установка и настройка

```bash
dsh plugin --profile <name> add dsh-tax-reconcile
# Или из локального клона монорепозитория
dsh plugin --profile <name> add ./packages/dsh-tax-reconcile
```

Разрешения: `tools:register`. Совместимость: DSH `>=0.3.0-rc.4 <0.5.0-0` (проверено на `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Примеры использования

```json
{
  "tool": "tax_reconcile",
  "arguments": {
    "invoicesPath": ".dsh-tax/invoices.json",
    "filingsPath": ".dsh-tax/filings.json",
    "ledgerPath": ".dsh-tax/ledger.json",
    "format": "json"
  }
}
```

Также поддерживаются встроенные массивы для разовой сверки и экспорт в `format: "csv"`.

## Входные данные и ограничения

- **Пути по умолчанию только для чтения**: Читает `.dsh-tax/invoices.json`, `.dsh-tax/filings.json` и `.dsh-tax/ledger.json` (простой массив или объект с ключом/`records`; отсутствующие файлы считаются пустыми) и ничего не записывает на диск.
- **Ограничения**: Сверка выполняется строго по `no` (`date` переносится без сравнения); осиротевшие записи только подсчитываются; при дубликатах сохраняется первая запись; работают только обычные числа без валютной конвертации, правил округления, расчёта ставок и импорта PDF/Office; инструмент предназначен для проверки и не является налоговой консультацией.

## Документация и лицензия

- Технические детали: `docs/DETAIL.md`
- Материалы для каталога: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Лицензия: Apache-2.0

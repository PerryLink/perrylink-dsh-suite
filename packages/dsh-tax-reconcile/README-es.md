# dsh-tax-reconcile

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin de solo lectura de conciliación fiscal tripartita para DSH (DeepSeek Shell) que cruza facturas, declaraciones y libro mayor por número de factura (`no`) para detectar omisiones y diferencias de importe o impuesto.

> **Aviso de independencia**: Proyecto comunitario independiente mantenido por PerryLink, sin afiliación con DeepSeek ni con el equipo oficial de DSH.

## Capacidades principales

- **Conciliación tripartita (`tax_reconcile`)**: Acepta matrices en línea (`invoices`, `filings`, `ledger`) o rutas (`invoicesPath`, `filingsPath`, `ledgerPath`), con salida `format: "json" | "csv"`.
- **Informe de discrepancias**: Lee registros `{ no, date, amount, tax }`, cruza por `no` usando las facturas como referencia y devuelve `matched`, `missingInFiling`, `missingInLedger`, `amountDiffs` y `taxDiffs` (diferencias con signo, tolerancia predeterminada `0.01`).
- **Conteo de huérfanos y calidad**: Informa `orphanFilings`, `orphanLedger`, registros inválidos y números de factura duplicados.

## Instalación y configuración

```bash
dsh plugin --profile <name> add dsh-tax-reconcile
# O desde un clon local del monorepo
dsh plugin --profile <name> add ./packages/dsh-tax-reconcile
```

Permisos: `tools:register`. Compatibilidad: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Ejemplo de uso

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

También puede pasar arreglos en línea o solicitar `format: "csv"` para revisión tabular.

## Entradas y límites

- **Rutas predeterminadas de solo lectura**: Lee `.dsh-tax/invoices.json`, `.dsh-tax/filings.json` y `.dsh-tax/ledger.json` (arreglo simple u objeto con clave/`records`; archivos ausentes se tratan como vacíos) y no escribe nada en disco.
- **Límites**: Cruza solo por `no` (conserva `date` sin compararlo); los registros huérfanos solo se cuentan; los duplicados conservan el primer registro; opera sobre números simples sin conversión de divisas, políticas de redondeo, cálculo de tasas ni importación de PDF/Office; es una ayuda de revisión, no asesoramiento fiscal.

## Documentación y licencia

- Detalles técnicos: `docs/DETAIL.md`
- Material de catálogo: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licencia: Apache-2.0

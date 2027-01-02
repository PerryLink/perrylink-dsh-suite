# dsh-fraud

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Escáner heurístico local y sin estado de anomalías en transacciones para DSH, con 6 detectores integrados y validación de reglas.

> **Aviso de no afiliación**: `dsh-fraud` es un plugin comunitario mantenido de forma independiente por PerryLink y no cuenta con afiliación ni respaldo oficial del proyecto DSH.

## Capacidades principales

- **Escaneo heurístico (`fraud_scan`)**: recibe `txns` o `txnsPath` y opcionalmente `rules`/`rulesPath`; devuelve `findings`, puntuación de triaje `score` (0–100), `summary` y origen de las reglas aplicadas. Las filas con `amount` no numérico se omiten en `summary.skipped`.
- **6 detectores integrados**: factura duplicada (mismo `invoiceId` o mismo proveedor+importe+fecha), importe redondo (entero `>= roundMinAmount`), fin de semana/festivo (sáb./dom. o `holidays` `YYYY-MM-DD`), transacción fraccionada (`>= splitMinCount` pagos en `splitWindowDays`, cada uno `< splitThreshold`, sumando `>= splitThreshold`), proveedor=empleado (coincidencia alfanumérica normalizada) y sobre umbral (`abs(amount) > overThreshold`, `0` desactiva).
- **Consulta y validación de reglas (`fraud_rules`)**: `action: "list"` (por defecto) muestra las reglas efectivas; `action: "validate"` revisa un objeto de reglas y devuelve `errors` y `warnings`.
- **Ponderación de triaje**: `critical: 30`, `high: 15`, `medium: 8`, `low: 3`, `info: 0`, con tope en `100` (ayuda de priorización, no probabilidad de fraude).

## Instalación

```bash
dsh plugin --profile <name> add dsh-fraud
```

Desde la ruta local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-fraud
```

## Herramientas y origen de reglas

- **`fraud_scan`**: no escribe estado; lee `.dsh-fraud/rules.json` si existe o usa las reglas predeterminadas integradas.
- **`fraud_rules`**: lista las reglas vigentes o valida reglas personalizadas.

## Requisitos y permisos

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Versión del paquete**: `0.1.3`
- **Permisos**: `tools:register`

## Límites y licencia

Solo heurísticas de cribado: los hallazgos no prueban fraude ni deben servir como base única para retener pagos o tomar medidas disciplinarias o legales. Licencia Apache-2.0.

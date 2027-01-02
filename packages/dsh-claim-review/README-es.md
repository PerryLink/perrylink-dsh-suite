# dsh-claim-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Lista de verificación determinista de pre-revisión de reclamaciones médicas y de seguros para DeepSeek Harness.** Comprueba documentos obligatorios, tipos permitidos, límites de importe, lógica de fechas y coincidencia de diagnósticos, además de resúmenes por lote. Plugin comunitario independiente — **sin afiliación con DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-claim-review
# o instalar desde una copia local
dsh plugin --profile <name> add ./packages/dsh-claim-review
```

Pre-revisa una reclamación en la conversación:

> Ejecuta `claim_check` sobre `./claims/claim-001.json` para verificar documentos, límites de importe y diagnósticos, y luego `claim_summary` para el resumen del lote.

Desinstalar el plugin:

```bash
dsh plugin --profile <name> remove dsh-claim-review
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida principal |
| --- | --- | --- |
| `claim_check` | Pre-revisar una reclamación individual | Acepta `claim` / `claimPath` y opcional `rules` / `rulesPath`; devuelve `ok: false` ante hallazgos `critical` / `high` / `medium` |
| `claim_summary` | Resumir un lote de reclamaciones | Acepta `claims` / `claimsPath`; devuelve tasa de aprobación, severidades y problemas agregados |

## Reglas y límites

- **Reglas configurables**: admite `requiredDocuments`, `allowedTypes`, `requireDiagnosis`, `diagnosisPatterns`, `diagnosisWhitelist`, `minAmount`, `maxAmount` y `maxSubmissionLagDays`.
- **Umbral de severidad**: marca `ok: false` cuando surge cualquier hallazgo `critical`, `high` o `medium`.
- **Aviso de alcance**: solo **lista de pre-revisión** determinista — **no** constituye adjudicación ni dictamen médico; usa `dsh-fraud` para reclamaciones duplicadas o alteradas.

## Compatibilidad y límites de seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y capacidades**: puro Host-only, sin estado y solo lectura, sin red, declara únicamente `tools:register`.
- **Más documentación**: consulta [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

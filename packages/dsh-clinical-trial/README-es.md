# dsh-clinical-trial

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de pre-chequeo documental de ensayos clínicos (GCP / CTMS) para DeepSeek Harness.** Revisa integridad documental, consentimiento informado, coherencia de fechas, registros de eventos adversos (AE), monitorización y desviaciones abiertas antes de la revisión humana. Plugin comunitario independiente; **no afiliado a DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-clinical-trial
# O instalar desde una carpeta local
dsh plugin --profile <name> add ./packages/dsh-clinical-trial
```

Úsalo en conversación, por ejemplo:

> Usa `trial_check` en `./data/trial.json` para revisar documentos GCP y registros AE, y `trial_summary` para resumir completitud y severidades.

Desinstalar:

```bash
dsh plugin --profile <name> remove dsh-clinical-trial
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida clave |
| --- | --- | --- |
| `trial_check` | Valida lista GCP/CTMS, fechas, consentimiento y AE | Entrada `trial` o `trialPath`; detecta ausencia de `protocol`/`icf`/`consent`/`aeLog`/`monitoring`/`deviation`, `signed: false`/`approved: false`, fechas inválidas/futuras, consentimiento previo a versión ICF, SAE sin reporte o invertido, monitorización vencida y desviaciones abiertas |
| `trial_summary` | Resume integridad documental del ensayo | Entrada `trial` o `trialPath`; devuelve presentes/faltantes, porcentaje de completitud, documentos faltantes y conteos por severidad |

## Reglas y límites

- **Lista y fechas**: Comprueba los seis grupos documentales, firmas/aprobaciones, orden de versión/aprobación/visita, fechas consentimiento-ICF y cronología de AE/SAE.
- **Rutas solo por presencia**: Las rutas referenciadas solo se verifican por presencia; nunca se abren ni analizan archivos externos.
- **Alcance**: Pre-chequeo documental únicamente — **no** es una conclusión de cumplimiento GCP ni asesoramiento regulatorio o médico.

## Compatibilidad y seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y permisos**: Solo host, sin estado, solo lectura y sin red; declara únicamente `tools:register`.
- **Más documentación**: Ver [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

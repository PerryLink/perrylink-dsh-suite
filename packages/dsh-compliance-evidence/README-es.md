# dsh-compliance-evidence

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de evidencias de cumplimiento para DeepSeek Harness.** Escanea registros locales `*.jsonl`, mapea eventos a controles SOC 2, ISO 27001 y MLPS, y genera paquetes con hash SHA-256 e informes de brechas. Plugin comunitario independiente; **no afiliado a DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-compliance-evidence
# O instalar desde una carpeta local
dsh plugin --profile <name> add ./packages/dsh-compliance-evidence
```

Úsalo en conversación, por ejemplo:

> Usa `evidence_collect` en `./audit-logs` para crear un paquete SHA-256 y `evidence_gaps` para listar controles cubiertos, parciales y faltantes.

Desinstalar:

```bash
dsh plugin --profile <name> remove dsh-compliance-evidence
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida clave |
| --- | --- | --- |
| `evidence_collect` | Escanea `*.jsonl` y arma paquete con hash SHA-256 | Entradas `evidenceDir`, opcionales `controlsPath` y `outputPath`; mapea `type`/`action`/`evidenceType`/`types` a 8 controles iniciales (SOC 2 / ISO 27001 / MLPS); devuelve `items` con SHA-256, `sha256` del paquete, conteos, `gaps` y `markdown` |
| `evidence_gaps` | Informa brechas de cobertura de controles | Entradas `evidencePath` y opcional `controlsPath`; devuelve controles cubiertos, parciales y faltantes |

## Reglas, estado y límites

- **Controles y escritura**: Ruta sugerida para controles personalizados: `.dsh-compliance-evidence/controls.json`. No escribe estado salvo que se pase `outputPath`.
- **Controles iniciales**: Incluye 8 controles de ejemplo que exigen todos los `evidenceTypes`; reemplázalos con tu matriz organizacional.
- **Alcance**: Organizador local de evidencias únicamente — **no** es certificación ni opinión de auditoría; sin firma digital, TSA ni retención obligatoria.

## Compatibilidad y seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y permisos**: Solo host, sin red; declara `tools:register`, `fs:read` y `fs:write`.
- **Más documentación**: Ver [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

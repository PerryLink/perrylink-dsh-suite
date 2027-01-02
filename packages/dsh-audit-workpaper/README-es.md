# dsh-audit-workpaper

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de papeles de trabajo de auditoría para DeepSeek Harness.** Registra cuentas, muestras, evidencias y conclusiones, valida completitud, referencias cruzadas y cobertura de materialidad (`material` / `materiality`), y exporta a Markdown o CSV. Plugin comunitario independiente — **sin afiliación con DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-audit-workpaper
# o instalar desde una copia local
dsh plugin --profile <name> add ./packages/dsh-audit-workpaper
```

Crea y revisa un papel de trabajo en la conversación:

> Usa `workpaper_create` para registrar un papel de trabajo de cuentas por cobrar con muestras y evidencias, y luego `workpaper_check` para comprobar referencias cruzadas y cobertura de materialidad.

Desinstalar el plugin:

```bash
dsh plugin --profile <name> remove dsh-audit-workpaper
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida principal |
| --- | --- | --- |
| `workpaper_create` | Crear o guardar papel de trabajo | Guarda cuentas, muestras, evidencias y conclusiones localmente |
| `workpaper_check` | Comprobar completitud y cobertura | Verifica campos requeridos, referencias cruzadas y cobertura `material` / `materiality` |
| `workpaper_export` | Exportar papeles de trabajo | Genera archivos Markdown o CSV en `.dsh-audit-wp/exports/` |

## Almacenamiento y límites

- **Persistencia local**: guarda papeles en `.dsh-audit-wp/workpapers.json` y exportaciones en `.dsh-audit-wp/exports/`.
- **Revisiones estructuradas**: detecta campos faltantes, evidencias sin referencia y cobertura de materialidad insuficiente.
- **Aviso de alcance**: lista de control estructurada — **no** constituye opinión formal de auditoría; almacén JSON local sin bloqueo de archivos.

## Compatibilidad y límites de seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y capacidades**: puro Host-only, sin red; declara `tools:register`, `fs:read` y `fs:write` para `.dsh-audit-wp/`.
- **Más documentación**: consulta [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

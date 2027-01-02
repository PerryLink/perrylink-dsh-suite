# dsh-data-guard

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de detección y enmascaramiento de datos sensibles para DeepSeek Harness.** Escanea texto en busca de teléfonos, correos, documentos de identidad, tarjetas bancarias y claves API, sustituyéndolos por `[REDACTED:TYPE]` antes de compartir o guardar. Todo se ejecuta localmente con regex; nada sale del equipo. Plugin comunitario independiente; **no afiliado a DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-data-guard
# O instalar desde una carpeta local
dsh plugin --profile <name> add ./packages/dsh-data-guard
```

Úsalo en conversación, por ejemplo:

> Usa `data_scan` en `./notes/export.txt` para detectar datos sensibles y `data_redact` para obtener el texto enmascarado.

Desinstalar:

```bash
dsh plugin --profile <name> remove dsh-data-guard
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida clave |
| --- | --- | --- |
| `data_scan` | Detecta identificadores sensibles en texto | Entrada `text` o `textPath`; devuelve `{ type, severity, start, end, match }`, conteos por tipo/severidad y severidad máxima |
| `data_redact` | Sustituye hallazgos por `[REDACTED:TYPE]` | Entrada `text` o `textPath`; devuelve el texto enmascarado y el total de reemplazos |

## Reglas, configuración y límites

- **Reglas integradas**: `phone`, `email`, `id_card`, `api_key`, `bank_card` (`id_card`/`api_key` critical, `phone`/`bank_card` high, `email` medium); los solapamientos se resuelven por orden de regla (`id_card` prevalece sobre `bank_card`).
- **Reglas personalizadas**: `.dsh-dataguard/rules.json` (solo lectura) reemplaza el paquete integrado si existe; añade siempre el flag `g` preservando `i`/`m`/`s`/`u` y omite reglas inválidas; no escribe archivos.
- **Alcance**: Guardia regex heurística, no un sistema de clasificación de datos. Sin validación Luhn/checksum, sin escaneo de imágenes/PDF/hojas ni interceptación automática; revisa siempre los hallazgos.

## Compatibilidad y seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y permisos**: Solo host, sin estado, solo lectura y sin red; declara únicamente `tools:register`.
- **Más documentación**: Ver [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

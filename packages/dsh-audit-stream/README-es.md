# dsh-audit-stream

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Flujo de auditoría JSONL encadenado con hash para DeepSeek Harness.** Mantiene un registro append-only con cadena SHA-256, verificación de integridad, lectura final y exportación a JSONL o CEF simple. Plugin comunitario independiente — **sin afiliación con DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-audit-stream
# o instalar desde una copia local
dsh plugin --profile <name> add ./packages/dsh-audit-stream
```

Registra y verifica eventos en la conversación:

> Usa `audit_append` para registrar un evento de aprobación de despliegue y luego `audit_tail` para leer las últimas 5 entradas y comprobar la cadena de hashes.

Desinstalar el plugin:

```bash
dsh plugin --profile <name> remove dsh-audit-stream
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida principal |
| --- | --- | --- |
| `audit_append` | Añadir registro con hash SHA-256 | Escribe el evento encadenado a `prevHash` (64 ceros para génesis) |
| `audit_tail` | Leer registros recientes y validar cadena | Devuelve las últimas N entradas y estado de integridad |
| `audit_export` | Exportar el flujo de auditoría | Exporta registros en formato JSONL o CEF simple |

## Almacenamiento y límites

- **Ruta predeterminada**: `.dsh-audit/stream.jsonl` (configurable con `streamPath`).
- **Evidencia de manipulación**: cada línea calcula SHA-256 con el hash anterior para detectar ediciones pasadas.
- **Aviso de alcance**: **evidencia manipulación**, pero no es a prueba de manipulación — sin firma criptográfica, anclaje remoto ni bloqueo de archivos; el truncado final no es detectable solo localmente.

## Compatibilidad y límites de seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y capacidades**: puro Host-only, sin red; declara `tools:register`, `fs:read` y `fs:write` para `.dsh-audit/`.
- **Más documentación**: consulta [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

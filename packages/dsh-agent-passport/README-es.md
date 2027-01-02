# dsh-agent-passport

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Registro de identidad por agente y auditoría de autorización para DeepSeek Harness.** Registra alcances, listas permitidas de herramientas (`*` y comodines como `db_*`) y caducidad por agente, guardando cada verificación en un log JSONL. Plugin comunitario independiente — **sin afiliación con DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-agent-passport
# o instalar desde una copia local
dsh plugin --profile <name> add ./packages/dsh-agent-passport
```

Registra y valida una identidad en la conversación:

> Usa `identity_bind` para vincular `analyst-bot` con alcance de solo lectura y lista permitida `db_*`, y luego ejecuta `identity_check` para `db_query`.

Desinstalar el plugin:

```bash
dsh plugin --profile <name> remove dsh-agent-passport
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida principal |
| --- | --- | --- |
| `identity_bind` | Registrar o actualizar identidad de agente | Vincula ID de agente, alcances, lista permitida (`*`, `db_*`) y caducidad |
| `identity_check` | Comprobar autorización de llamada | Devuelve `allow` / `deny` / `expired` y añade registro de auditoría |
| `identity_list` | Listar identidades registradas | Devuelve los agentes registrados y resumen de estado |

## Archivos de estado y límites

- **Persistencia local**: guarda identidades en `.dsh-identity/registry.json` y el historial en `.dsh-identity/audit.jsonl`.
- **Comodines**: admite `*` y patrones de prefijo/sufijo (`db_*`), devolviendo `expired` automáticamente tras vencer.
- **Aviso de alcance**: comprobación únicamente **consultiva** — sin cifrado, firma criptográfica ni encadenamiento de hashes; confía en el reloj local.

## Compatibilidad y límites de seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y capacidades**: puro Host-only, sin red; declara `tools:register`, `fs:read` y `fs:write` para `.dsh-identity/`.
- **Más documentación**: consulta [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

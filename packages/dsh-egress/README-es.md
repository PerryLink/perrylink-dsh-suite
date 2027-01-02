# dsh-egress

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de política de salida por dominio y método HTTP con auditoría JSONL para DeepSeek Harness.** Evalúa URL y método HTTP frente a la política del espacio de trabajo (`allow | deny | ask`) y añade un registro JSONL local. Es una herramienta de decisión de políticas, no un proxy de red. Plugin comunitario independiente; **no afiliado a DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-egress
# O instalar desde una carpeta local
dsh plugin --profile <name> add ./packages/dsh-egress
```

Úsalo en conversación, por ejemplo:

> Usa `egress_check` para evaluar una URL y método HTTP con `.dsh-egress/policy.json` y `egress_audit` para resumir las decisiones recientes.

Desinstalar:

```bash
dsh plugin --profile <name> remove dsh-egress
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida clave |
| --- | --- | --- |
| `egress_check` | Evalúa `{ url, method }` frente a la política | Entradas `{ url, method }` y opcional `dryRun`; devuelve `allow`/`deny`/`ask`, reglas coincidentes y registra auditoría salvo `dryRun` |
| `egress_audit` | Resume el registro local de auditoría | Lee `.dsh-egress/audit.jsonl`; devuelve conteos por acción, hosts frecuentes, métodos y decisiones recientes |

## Política, estado y límites

- **Precedencia**: `deny` > `ask` > `allow` > `default`; `*.example.org` coincide con `example.org` y cualquier subdominio.
- **Archivos de estado**: `.dsh-egress/policy.json` y `.dsh-egress/audit.jsonl`.
- **Alcance**: **No** intercepta tráfico de subprocesos shell, DNS ni peticiones a proveedores de modelos; requiere llamar explícitamente a `egress_check` antes de realizar la solicitud.

## Compatibilidad y seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y permisos**: Solo host, sin red; declara `tools:register`, `fs:read` y `fs:write`.
- **Más documentación**: Ver [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

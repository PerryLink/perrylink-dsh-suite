# dsh-contract-obligation

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de extracción de obligaciones contractuales y registro local de plazos para DeepSeek Harness.** Extrae cláusulas con obligaciones o plazos, identifica la parte responsable, normaliza fechas en `dueAt` y guarda los registros en un libro JSON local. Plugin comunitario independiente; **no afiliado a DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-contract-obligation
# O instalar desde una carpeta local
dsh plugin --profile <name> add ./packages/dsh-contract-obligation
```

Úsalo en conversación, por ejemplo:

> Usa `obligation_extract` en `./contracts/vendor.txt` y luego `obligation_ledger` (`add` y `due`) para registrar obligaciones y consultar vencimientos en 14 días.

Desinstalar:

```bash
dsh plugin --profile <name> remove dsh-contract-obligation
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida clave |
| --- | --- | --- |
| `obligation_extract` | Extractor de solo lectura de cláusulas y plazos | Entrada `text` o `textPath`; devuelve `party`, `obligation`, `deadline`, `clause` y `line` (base 1) |
| `obligation_ledger` | Gestiona el libro JSON local y consulta vencimientos | Entradas `action` (`add`/`list`/`due`) y opcional `ledgerPath`; `add` deduplica; `due` devuelve elementos abiertos dentro de `days` (`14` por defecto, incluidos vencidos) ordenados por `daysLeft` |

## Reglas, estado y límites

- **Extracción y estado**: Detecta expresiones de obligación en chino/inglés y fechas relativas/absolutas; guarda por defecto en `.dsh-contract/ledger.json` (creado en el primer `add`, configurable vía `ledgerPath`).
- **Límites heurísticos**: La extracción por regex puede omitir obligaciones parafraseadas o captar cláusulas no obligatorias; atribuye a la primera parte nombrada y cuenta días hábiles como días calendario.
- **Alcance**: `due` solo filtra al leer (no envía alertas). Sin soporte para PDF/DOCX/OCR ni validación de firmas; **no** constituye asesoría legal.

## Compatibilidad y seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y permisos**: Solo host, sin red; declara `tools:register`, `fs:read` y `fs:write`.
- **Más documentación**: Ver [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

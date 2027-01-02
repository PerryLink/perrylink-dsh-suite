# dsh-8d

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Verificador de integridad de informes 8D / CAPA para DeepSeek Harness.** Revisa las disciplinas D1–D8 y sus elementos clave, devolviendo el estado por paso, `findings`, puntuación `summary` de 0–100 y marca `ready`. Plugin comunitario independiente — **sin afiliación con DeepSeek**.

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-8d
# o instalar desde una copia local
dsh plugin --profile <name> add ./packages/dsh-8d
```

Ejecuta la comprobación en la conversación:

> Usa `eightd_check` para comprobar si `./reports/8d-2026-04.md` cubre todas las disciplinas D1–D8 y enumera los elementos faltantes.

Desinstalar el plugin:

```bash
dsh plugin --profile <name> remove dsh-8d
```

## Herramientas registradas

| Herramienta | Propósito | Entrada / Salida principal |
| --- | --- | --- |
| `eightd_check` | Comprobar integridad de informes 8D / CAPA | Acepta `input` / `inputPath` / `text` / `textPath`; devuelve estado D1–D8, `findings`, puntuación `summary` (0–100) y `ready` |
| `eightd_template` | Generar plantilla estándar 8D / CAPA | Devuelve un esqueleto estructurado con las secciones obligatorias D1–D8 |

## Reglas y alcance

- **Cobertura paso a paso D1–D8**: verifica D1 (equipo), D2 (problema), D3 (contención), D4 (causa raíz), D5 (acciones correctivas permanentes), D6 (implementación y verificación), D7 (prevención) y D8 (cierre).
- **Coincidencia léxica determinista**: usa reglas locales reproducibles para una autorevisión rápida previa al envío.
- **Aviso de alcance**: solo pre-verificación de completitud — **no** constituye dictamen de auditoría de calidad, certificación IATF 16949 ni formulario CAPA médico regulado.

## Compatibilidad y límites de seguridad

- **Host y entorno**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Arquitectura y capacidades**: puro Host-only, sin estado, sin tráfico de red, declara únicamente `tools:register`.
- **Más documentación**: consulta [`docs/DETAIL.md`](docs/DETAIL.md) y [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Desarrollo y licencia

```bash
pnpm test
```

Licencia: Apache-2.0. Consulta [`LICENSE`](LICENSE).

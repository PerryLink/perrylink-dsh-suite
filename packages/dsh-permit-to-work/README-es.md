# dsh-permit-to-work

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH para verificación offline de permisos de trabajo (PTW), registro de aprobaciones y control de vigencia (versión `0.1.3`).

> Plugin independiente de terceros (mantenido por `perrylink`). No afiliado ni respaldado por el proyecto principal de DSH ni por proveedores EHS/MES.

## Qué hace

`dsh-permit-to-work` registra dos herramientas:

- `permit_check` (solo lectura): revisa `permit`/`permitPath` y `now` opcional para campos obligatorios, controles de alto riesgo (`hot-work`/`confined-space`/`working-at-height`/`electrical`/`excavation`/`lifting`), aprobaciones requeridas (`area-authority` y `safety`) y ventana de vigencia, devolviendo `ok`, `decision`, `phase`, `findings`, `missingControls`, `missingApprovals` y `summary`.
- `permit_approve`: registra una aprobación en `permitPath` y escribe en `outPath` (o sobrescribe `permitPath` si se omite); rechaza roles duplicados, fechas futuras, permisos vencidos/terminales, fechas inválidas y permisos bloqueados por controles faltantes.

## Instalación y requisitos

```bash
dsh plugin --profile <name> add dsh-permit-to-work
```

O desde el monorepo mediante ruta local:

```bash
dsh plugin --profile <name> add ./packages/dsh-permit-to-work
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`, `fs:read`, `fs:write`

## Uso rápido

1. Audita controles, aprobaciones y vigencia con `permit_check`.
2. Registra aprobaciones de autoridad de área y seguridad con `permit_approve`.

## Límites y aviso

- Solo asistente de lista de verificación y registro; no es un sistema oficial de emisión de permisos ni aprobación legal o de seguridad.
- Los controles y roles integrados son ejemplos con coincidencia por subcadenas; no verifica firmas, certificaciones, lecturas de gas ni identidad, y no se conecta a sistemas EHS/MES en vivo.

## Documentación y licencia

- [Referencia detallada](docs/DETAIL.md) · [Resumen de mercado (EN)](docs/MARKET-en.md) · [Resumen de mercado (ZH)](docs/MARKET-zh.md) · [Guion de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: Apache-2.0 ([LICENSE](LICENSE))

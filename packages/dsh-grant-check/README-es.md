# dsh-grant-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Verificador previo y sin estado de propuestas de subvención para DSH: comprueba texto plano y datos presupuestarios mediante reglas configurables de secciones, expresiones regulares y sumas.

> **Aviso de no afiliación**: `dsh-grant-check` es un plugin comunitario mantenido de forma independiente por PerryLink y no tiene afiliación ni respaldo oficial del proyecto DSH, de la NSFC ni de ninguna agencia financiadora.

## Capacidades principales

- **Revisión previa (`grant_check`)**: recibe `text`/`textPath`, opcionalmente `data`/`dataPath` de presupuesto y `checklistPath`; devuelve `findings` por regla y `summary` con conteos (aprobadas/fallidas/omitidas) y puntuación.
- **Lista de ejemplo integrada (`checklists/nsfc.json`)**: incluye 8 reglas no oficiales estilo NSFC: `NSFC-01` sección 立项依据 (≥80 caracteres), `NSFC-02` sección 研究内容 (≥60), `NSFC-03` sección 研究基础 (≥40), `NSFC-04` suma de presupuesto, `NSFC-05` regex de ética, `NSFC-06` regex de cronograma, `NSFC-07` sección de referencias y `NSFC-08` regex de firma/sello.
- **3 tipos de reglas**: admite `section` (`aliases`, `minChars`), `regex` (`required`/`forbidden`) y `sum` (`itemsField`, `totalField`, `amountKeys`, `tolerance`; sin datos se omite como `no-data`).
- **Ejecución sin estado**: no escribe archivos de estado en disco.

## Instalación

```bash
dsh plugin --profile <name> add dsh-grant-check
```

Desde la ruta local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-grant-check
```

## Herramientas y listas de verificación

- **`grant_check`**: evalúa texto plano de la propuesta y datos presupuestarios opcionales frente a la lista integrada o personalizada.
- **`checklists/nsfc.json`**: ejemplo no oficial incluido; indique `checklistPath` para usar su propia lista.

## Requisitos y permisos

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Versión del paquete**: `0.1.3`
- **Permisos**: `tools:register`

## Límites y licencia

Solo comprobación léxica previa: no analiza PDF/DOCX, no verifica veracidad, sellos ni escaneos, no es asesoría legal, financiera ni oficial, y `100/100` no garantiza la aceptación. Licencia Apache-2.0.

# @perrylink/dsh-pia-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de evaluación preliminar PIPL/GDPR de impacto en privacidad y lista de verificación de ocho controles (paquete `@perrylink/dsh-pia-review`, versión `0.1.1`).

> Plugin independiente de terceros (mantenido por `perrylink`). No afiliado ni respaldado por el proyecto principal de DSH ni por reguladores o despachos jurídicos.

## Qué hace

`@perrylink/dsh-pia-review` no escribe estado ni realiza llamadas de red (solo lee un `inputPath` opcional) y registra dos herramientas:

- `privacy_assess`: evalúa `input` o `inputPath` (`dataTypes`, `purpose`, `retentionDays`, `crossBorder`, `consent`, `thirdParties`) y devuelve `risk`, `score`, `findings`, `missingControls`, `recommendations` y `summary`, detectando campos faltantes, datos sensibles sin consentimiento separado, transferencias transfronterizas sin mecanismo reconocido, terceros sin DPA y disparadores de DPIA.
- `privacy_checklist`: devuelve la lista de ocho controles con la evidencia a solicitar y el anclaje legal.

## Instalación y requisitos

```bash
dsh plugin --profile <name> add @perrylink/dsh-pia-review
```

O desde el monorepo mediante ruta local:

```bash
dsh plugin --profile <name> add ./packages/dsh-pia-review
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capacidades: `tools:register`

## Uso rápido

1. Analiza un plan de tratamiento en JSON con `privacy_assess`.
2. Consulta `privacy_checklist` para preparar evidencias antes de la revisión con un abogado o DPO.

## Límites y aviso legal

- Solo asistente de cribado previo, no asesoramiento legal ni certificación de cumplimiento PIPL/GDPR.
- Opera por heurística sobre los campos y palabras clave aportados; no verifica consentimientos reales, contratos ni medidas de seguridad. Consulta a un abogado de privacidad o DPO cualificado.

## Documentación y licencia

- [Referencia detallada](docs/DETAIL.md) · [Resumen de mercado (EN)](docs/MARKET-en.md) · [Resumen de mercado (ZH)](docs/MARKET-zh.md) · [Guion de capturas](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: Apache-2.0 ([LICENSE](LICENSE))

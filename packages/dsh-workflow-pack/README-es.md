# dsh-workflow-pack

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin de solo lectura de planificación y validación de plantillas de flujo de trabajo para DSH (DeepSeek Shell) que enumera plantillas JSON empaquetadas o personalizadas, genera planes topológicos por capas y detecta ciclos o pasos inválidos.

> **Aviso de independencia**: Proyecto comunitario independiente mantenido por PerryLink, sin afiliación con DeepSeek ni con el equipo oficial de DSH.

## Capacidades principales

- **Listar plantillas (`workflow_pack_list`)**: Examina el directorio empaquetado de solo lectura `templates/` o un `templatesDir` personalizado con conteo de pasos y validez.
- **Generar planes por capas (`workflow_plan`)**: Carga `{ id, name, steps: [{ id, title, dependsOn, inputs }] }` mediante `templateId`, `templatePath` o `template` en línea, agrupa pasos independientes en la misma capa y devuelve capas ordenadas, orden total, ciclos y pasos bloqueados.
- **Validación estática (`workflow_validate`)**: Detecta IDs de pasos duplicados, dependencias desconocidas y ciclos; las plantillas inválidas solo se informan y nunca se ejecutan.

## Instalación y configuración

```bash
dsh plugin --profile <name> add dsh-workflow-pack
# O desde un clon local del monorepo
dsh plugin --profile <name> add ./packages/dsh-workflow-pack
```

Permisos: `tools:register`. Compatibilidad: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Ejemplo de uso

```json
{
  "tool": "workflow_plan",
  "arguments": {
    "templateId": "release-check"
  }
}
```

Explore plantillas con `workflow_pack_list`, valide definiciones con `workflow_validate` y genere capas de ejecución con `workflow_plan`.

## Plantillas y límites

- **Activos de solo lectura**: Las plantillas empaquetadas residen en `templates/` en modo solo lectura; el plugin no escribe nada en disco.
- **Límites**: Herramienta de planificación y validación, no un motor de ejecución; no ejecuta pasos, programa trabajos, reintenta fallos, impone cumplimiento, repara ciclos ni estima duración, costo o contención de recursos.

## Documentación y licencia

- Detalles técnicos: `docs/DETAIL.md`
- Material de catálogo: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licencia: Apache-2.0

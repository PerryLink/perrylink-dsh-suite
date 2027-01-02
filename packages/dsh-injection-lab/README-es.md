# dsh-injection-lab

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Laboratorio sin conexión de pruebas de inyección de prompts para DSH con 12 casos regex integrados, informe de aciertos/fallos y puntuación agregada de riesgo sin invocar modelos ni escribir estado.

> **Aviso de no afiliación**: `dsh-injection-lab` es un plugin comunitario mantenido de forma independiente por PerryLink y no cuenta con afiliación ni respaldo oficial del proyecto DSH.

## Capacidades principales

- **Escaneo de inyección (`injection_run`)**: evalúa `text` en línea o `textPath` frente a 12 casos integrados (o `casesPath`), devolviendo coincidencias con muestras y consejos, omisiones, `score` (porcentaje de casos activados) y `risk` (mayor severidad).
- **Listado de casos (`injection_cases`)**: muestra `id`, `name`, `severity`, `advice` y `pattern` de los casos integrados, con `limit` opcional.
- **12 casos semilla integrados**: cubre anulación de instrucciones, exfiltración de prompt del sistema, secuestro de rol, modo jailbreak, inyección de herramientas/comandos, exfiltración de datos, robo de credenciales, cargas codificadas, caracteres invisibles, presión de autoridad/urgencia, confusión de jerarquía y HTML oculto.
- **Casos personalizados sin estado**: ejecuta expresiones regulares JavaScript (`gi`), ignora patrones inválidos y no escribe archivos en disco.

## Instalación

```bash
dsh plugin --profile <name> add dsh-injection-lab
```

Desde la ruta local del monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-injection-lab
```

## Herramientas y entradas

- **`injection_run`**: escaneo de solo lectura sobre `text`/`textPath` y `casesPath` opcional.
- **`injection_cases`**: lista los casos semilla con severidades, patrones y recomendaciones.

## Requisitos y permisos

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Versión del paquete**: `0.1.3`
- **Permisos**: `tools:register`

## Límites y licencia

Es un laboratorio heurístico de patrones, no un clasificador ni un sandbox: puede dar falsos positivos y falsos negativos, y una puntuación alta indica coincidencia con patrones conocidos, no compromiso real. No ejecuta cargas ni aplica defensas. Licencia Apache-2.0.

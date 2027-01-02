# dsh-task-handoff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin local de traspaso estructurado de tareas para DSH (DeepSeek Shell) que registra objetivos, elementos completados, pendientes, archivos relacionados y decisiones clave entre agentes, sesiones o colaboradores por turnos.

> **Aviso de independencia**: Proyecto comunitario independiente mantenido por PerryLink, sin afiliación con DeepSeek ni con el equipo oficial de DSH.

## Capacidades principales

- **Crear traspasos (`handoff_create`)**: Genera un registro estructurado `{ id, task, from, to, context: { goal, done, pending, files, decisions }, createdAt, status: "pending" }` y lo añade al almacén local.
- **Aceptar traspasos (`handoff_accept`)**: Marca un traspaso como aceptado con `acceptedAt` y `acceptedBy`; las llamadas repetidas son idempotentes.
- **Listar y filtrar (`handoff_list`)**: Muestra los traspasos del más reciente al más antiguo, filtrables por `status`, `to`, `from` o palabra clave `q`, con resúmenes legibles en Markdown.

## Instalación y configuración

```bash
dsh plugin --profile <name> add dsh-task-handoff
# O desde un clon local del monorepo
dsh plugin --profile <name> add ./packages/dsh-task-handoff
```

Permisos: `tools:register`, `fs:read`, `fs:write`. Compatibilidad: DSH `>=0.3.0-rc.4 <0.5.0-0` (verificado en `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Ejemplo de uso

```json
{
  "tool": "handoff_create",
  "arguments": {
    "task": "Completar pruebas de regresión previas al lanzamiento",
    "from": "agent-build",
    "to": "agent-qa",
    "context": {
      "goal": "Verificar que pasen las pruebas principales",
      "done": ["Manifiesto de dependencias actualizado"],
      "pending": ["Ejecutar pruebas smoke"],
      "files": ["package.json", "test/smoke.test.js"],
      "decisions": ["Mantener la versión mayor sin cambios"]
    }
  }
}
```

El receptor puede consultar `handoff_list` filtrando por `to` y `status: "pending"`, revisar el contexto y confirmar la recepción con `handoff_accept`.

## Almacenamiento local y límites

- **Almacenamiento**: Por defecto en `.dsh-handoff/handoffs.json` (`{ "version": 1, "handoffs": [] }`), sustituible con el argumento `path`.
- **Límites**: Es un registro local de coordinación, no un bus de mensajes; no notifica al receptor, no fuerza la lectura ni sincroniza entre máquinas; al ser JSON plano sin bloqueo, las escrituras concurrentes pueden sobrescribirse.

## Documentación y licencia

- Detalles técnicos: `docs/DETAIL.md`
- Material de catálogo: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licencia: Apache-2.0

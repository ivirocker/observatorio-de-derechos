---
name: cierre-de-fase
description: Actualiza la memoria Git del Observatorio de Derechos al cerrar un hito o preparar su relevo a otro agente.
---

# Cierre de fase

1. Revisa el diff, la evidencia y el estado anterior. Registra el resultado verificable en [estado](../../../docs/PROJECT_STATUS.md) y enlaza la evidencia que otro agente pueda consultar.
2. Revisa [decisiones](../../../docs/DECISIONS.md) y [problemas](../../../docs/KNOWN_ISSUES.md). Registra cambios cuando existan. Al sustituir una decisión, marca la anterior como sustituida y referencia su sucesora. Conserva el identificador de un problema al actualizarlo o cerrarlo.
3. Actualiza el [relevo](../../../docs/SESSION_HANDOFF.md) con fecha, próximo paso concreto y condiciones de avance. Enlaza las decisiones y bloqueos pertinentes. Registra los hitos en el [historial](../../../CHANGELOG.md).
4. Aplica la revisión de datos y permisos de las [reglas](../../../docs/PROJECT_RULES.md). Añade los cambios pertinentes al índice, ejecuta la [comprobación](../../../README.md) y revisa `git diff --cached` antes de confirmar. Verifica el resultado con `git log -1 --oneline` y `git status --short`. Entrega el identificador de commit y cualquier comprobación pendiente.

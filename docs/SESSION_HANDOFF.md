# Relevo de sesión

1. Confirma la rama, el SHA remoto de main, las PR concurrentes, sus cambios y la revisión servida por HTTPS. Un commit de documentación no tiene por qué desplegar.
2. Lee el [registro maestro](PROJECT_STATE.json). Para la auditoría en curso, consulta únicamente sus entradas abiertas y el checkpoint en [INTEGRAL_AUDIT.json](INTEGRAL_AUDIT.json), sin crear un segundo trabajo para el mismo defecto.
3. Protocolo del cron posterior a la PR 92: aplica [la comparación programada](PERFORMANCE_PHASES_1_2.md#propuesta-de-fase-7-y-control-programado--2026-12-08). No adelantar ni repetir adquisiciones para fabricar una comparación.
4. Si cambia el catálogo, ejecuta el diagnóstico [de reconciliación](MEMORY_OPERATIONS.md) antes de consultar documentos o modificar el registro del Auditor.
5. Cada PR requiere controles del head exacto y una autorización posterior antes de integrar o desplegar. La autorización no se hereda de una PR anterior.

Historial íntegro a 2026-12-08: [versión archivada](HISTORY_SESSION_HANDOFF_2026-12-08.md). Sus cifras y estados corresponden a su propio corte.

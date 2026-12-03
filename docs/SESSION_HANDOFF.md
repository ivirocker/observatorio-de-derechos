# Relevo de sesión

**Actualizado el 2026-12-03.**

La reconstrucción histórica de F4 conserva los puntos de control locales del BOE en `local/historical/boe/` y las pruebas de cobertura en el nuevo corte. Se añadió el calendario oficial, el inventario de índices XML del Senado y el cotejo documental de cambios de 2020 a 2026. Véanse el [estado](PROJECT_STATUS.md), la [guía histórica](HISTORICAL_BACKFILL.md) y la [ADR-011](DECISIONS.md).

El motor de comparación y sus casos reales están en el corte `2026-12-02.3`. Consulta la [metodología](ANALYSIS_METHOD.md) y la [ADR-012](DECISIONS.md) para añadir comparaciones y actos con sus referencias. El flujo asistido prepara y valida borradores locales pendientes.

Tras retomar Workers AI se completaron los lotes, el registro de fallos y la verificación local. La [guía](WORKERS_AI.md) permite reproducir el plan con fichas oficiales. Queda pendiente el primer lote autenticado y su cotejo cuando se autoricen cuenta y secretos en [KI-003](KNOWN_ISSUES.md). Conserva el registro privado de cuota entre ejecuciones.

La [auditoría de neutralidad](NEUTRALITY_AUDIT.md) verificó el conjunto local y dejó el corte `2026-12-03.2` con cuatro correcciones trazables. Conserva los archivos de cortes anteriores. Aplica la [ADR-017](DECISIONS.md#adr-017--separación-de-vigencia-evidencia-e-incertidumbre) antes de incorporar nuevas votaciones o interpretaciones.

## Próximos pasos

La [revisión de puesta en servicio](../prompts/027-puesta-en-servicio-f1-f7.md) recibió autorización expresa. El repositorio es público y está sincronizado, Actions está activo y Pages tiene HTTPS obligatorio con el entorno restringido a `main`. Antes de subir artefactos, confirma el bloqueo de gasto en la cuenta personal. Luego activa la variable de Pages y sigue el [manual](OPERATIONS.md#activar-el-entorno-autorizado). El [informe de migración](../GITHUB_MIGRATION_REPORT.md) enlaza el ensayo alojado correcto sobre `965d72e` y registra los criterios de F7 todavía pendientes.

El [archivo editorial cifrado](WORKERS_AI.md#archivo-editorial-cifrado) permite recuperar propuestas de IA en otro equipo autorizado. Queda configurar la clave pública y los secretos de una cuenta Workers Free autorizada, generar el primer borrador y comprobar la recuperación y el cotejo. El primer despliegue y la primera actualización se pueden verificar con la IA desactivada.

La tarea interrumpida fue la [entrega definitiva](../prompts/026-entrega-definitiva.md). Ya existían el clon limpio, las baterías completas de la revisión de partida y el primer borrador de los manuales. La reanudación consolidó los documentos, retomó la medición del artefacto y registró la matriz de [aceptación](../INFORME_FINAL.md). La etiqueta estable depende del resultado pendiente en GitHub, la cobertura y las comprobaciones de calidad. La [medición de rendimiento](../INFORME_FINAL.md#informe-final-de-pruebas) define el perfil para continuar KI-010.

La [auditoría integral](SOFTWARE_AUDIT.md) registra las correcciones y los pendientes por gravedad. Para la aceptación final acredita primero el HTTPS público y la ejecución alojada de Actions. Después completa el cotejo editorial y las comprobaciones de recepción y acceso con los casos del informe.

En la primera ejecución autorizada, registra tiempos y uso de Actions y contrasta el primer lote de Workers AI con el panel de cuota. Usa la [medición local y los presupuestos](RESOURCE_OPTIMIZATION.md) como referencia. Si el catálogo se acerca a 3 MB, divide la proyección pública por periodos con pruebas de equivalencia y navegación sin red.

Para verificar la publicación, ejecuta `deploy` con el bloqueo de gasto confirmado y registra la URL real, el SHA, la redirección HTTPS y los recorridos públicos de [KI-007](KNOWN_ISSUES.md). El artefacto local ya incluye favicon, metadatos, sitemap y página 404.

Incluye en la comprobación pública la [instalación PWA](PWA.md) en un Android físico. Comprueba el arranque en modo avión, las fechas del corte y la actualización al reconectar. El [estado](PROJECT_STATUS.md) registra los recorridos de Chromium con perfil móvil y el ensayo de instalación en Chrome para Windows.

Para continuar la interfaz, parte del [sistema de diseño](DESIGN_SYSTEM.md) y la [guía de funcionalidades avanzadas](ADVANCED_FEATURES.md). La prueba de recepción requiere el buzón institucional autorizado. Amplía la muestra del radar y los desgloses por grupo con evidencia fechada. Prioriza el lector de pantalla y los navegadores adicionales antes de la aceptación general de accesibilidad.

Para verificar la fase semanal alojada, toma el resultado de `preview` del [informe de migración](../GITHUB_MIGRATION_REPORT.md). Una vez comprobado el primer despliegue, ejecuta `update`, coteja el SHA de `persist` con el de Pages y registra el primer evento programado y una recuperación. Para comprobar IA autenticada, sigue la configuración de [Workers Free](WORKERS_AI.md). Continúa la revisión jurídica con las evidencias y los estados de `weekly/status.json` cuando exista.

1. Reanuda el cotejo jurídico en bloques por materia y trimestre. Empieza por las leyes reformadoras de 2020 sobre empleo y prestaciones. Usa `report` con `--theme`, fechas, `--limit` y `--offset`. Contrasta los originales y registra el motivo cuando una disposición resulte fuera del alcance o quede pendiente.
2. Amplía la revisión parlamentaria y autonómica de [KI-002](KNOWN_ISSUES.md). Coteja los expedientes de la ficha con el Diario de Sesiones si falla el detalle electrónico. Consulta el boletín autonómico originario antes de registrar la fecha de publicación. Para el RDL 42/2026, busca el acto oficial de convalidación o derogación y coteja la Diputación Permanente mientras ejerza las facultades de la Cámara disuelta.
3. Para el siguiente corte jurídico, usa el [contrato v2](DATA_SPEC.md) y el [inventario histórico](HISTORICAL_BACKFILL.md) para ampliar el conjunto verificable. Para el análisis, separa las observaciones que puedan compararse de los efectos que queden pendientes.

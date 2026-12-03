# Guía de recuperación

Antes de intervenir, registra en Actions el evento, el SHA, el intervalo, el primer trabajo que falló y la última publicación correcta. Compara el archivo público `observatorio-release.json` con la ejecución. Los resultados detallados de fuentes y reintentos están en la [actualización semanal](UPDATE_PIPELINE.md). No incluyas secretos ni documentos nominales en los registros de incidencia.

| Situación | Recuperación |
| --- | --- |
| El BOE falla o el lote no supera los esquemas | Conserva los JSON publicados. Corrige el motivo observado y ejecuta `update`. El intervalo nuevo parte del último lote guardado. Para una muestra pendiente, conserva la evidencia anterior y revisa el resultado del reintento. [Fuentes y alternativas](SOURCES.md#conectores-y-alternativas) |
| Workers AI alcanza cuota o queda indisponible | Deja las tareas pendientes y conserva la revisión válida. Revisa el plan y el registro de reserva. Espera al siguiente día UTC si se agotó la cuota. Para continuar sin el proveedor, usa la opción de desactivación de la [guía de sustitución](AI_PROVIDER.md). |
| `persist` falla o `main` avanzó | Coteja SHA, padre del commit semanal, rutas autorizadas y protección de `main`. Con permisos correctos, ejecuta `update` sobre el nuevo `main`. La transferencia exige avance rápido. |
| Los datos ya se guardaron y falla Pages | Ejecuta `deploy` en `main`. Confirma la revisión, el HTTPS, la página 404 y la lectura de la aplicación. [Verificación alojada](OPERATIONS.md#verificar-la-primera-ejecución-alojada) |
| La versión nueva causa una regresión | Localiza en Actions el SHA completo de una versión anterior comprobada. Ejecuta `rollback` con ese SHA. El trabajo exige que sea antecesor de `main` y genere el artefacto requerido. Para que la restauración perdure tras el siguiente despliegue, incorpora a `main` una corrección o una reversión revisada que conserve el historial. |
| La PWA muestra un corte guardado | Consulta la fecha de sincronización. Reconecta y vuelve a abrir la app o usa el reintento visible. Si la copia ha caducado o se borró, abre la aplicación con conexión para descargarla. [Guía PWA](PWA.md) |
| Se pierden puntos de control históricos | Recupera el [inventario depurado](../data/history/) del repositorio y reconstruye desde las referencias oficiales las fechas necesarias. Continúa por intervalos acotados. [Guía histórica](HISTORICAL_BACKFILL.md#buscar-y-reanudar) |

En **Actions**, activa para tu cuenta las notificaciones de fallos y verifica su recepción en una comprobación autorizada. Registra el enlace de recuperación, el corte y el resultado en el [informe de migración](../GITHUB_MIGRATION_REPORT.md). [Notificaciones de GitHub Actions](https://docs.github.com/en/actions/how-tos/monitor-workflows/notifications-for-workflow-runs)

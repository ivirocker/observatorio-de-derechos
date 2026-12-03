# Guía de mantenimiento

La ejecución ordinaria se realiza en GitHub después de la activación del [manual de administración](OPERATIONS.md). Se puede mantener desde un clon autorizado desde cualquier equipo compatible. Los comandos, datos y criterios editoriales están versionados. El flujo de publicación está diseñado para funcionar sin un agente, una suscripción a ChatGPT ni el equipo donde se desarrolló. La [entrega](../INFORME_FINAL.md) registra su aceptación alojada.

## Revisar cada actualización

1. En Actions, comprueba el estado de **Actualizar y publicar Observatorio** y abre el resumen del último intento. Contrasta el intervalo, las fuentes pendientes, el estado de `persist` y `deploy`, y el indicador de frescura público. Usa la [documentación del workflow](UPDATE_PIPELINE.md) para interpretar cada trabajo.
2. Revisa las comparaciones recuperadas y la cola editorial. Para corregir o ampliar una ficha, contrasta los originales y sus versiones, aplica la [metodología](ANALYSIS_METHOD.md) y prepara un nuevo corte con el [procedimiento histórico](HISTORICAL_BACKFILL.md#preparar-el-corte-y-exponer-la-cobertura). Conserva los archivos de cortes anteriores y registra las correcciones.
3. Controla el presupuesto, la caducidad de credenciales, las notificaciones y el indicador de cuota de la cuenta autorizada. Mantén fuera de Git las cachés, los documentos nominales, los secretos y los borradores. Revisa la [política de costes](COST_POLICY.md) antes de modificar límites o servicios.

## Actualizar el código y los datos

1. En Windows o en otro equipo con Git, Node 24, npm y Python 3, sigue la [instalación](../README.md#ejecutar-la-aplicación-en-windows). Identifica el SHA coherente con el [estado](PROJECT_STATUS.md). Al sincronizar un remoto autorizado usa `git pull --ff-only` desde `main` limpio y crea una rama para tus cambios.
2. Aplica cambios incrementales. Si una dependencia necesita actualizarse, comprueba su uso, avisos y licencia, y conserva `package-lock.json`. Prueba primero lo que cambió y antes de integrar ejecuta las [baterías y validaciones completas](../README.md#pruebas-y-comandos).
3. Actualiza la memoria con [AGENTS.md](../AGENTS.md) y registra pruebas, decisiones y pendientes. Tras la revisión y la autorización de sincronización, integra sin sobrescribir historial. Verifica qué revisión sirve Pages y cómo se ve en navegador.

Los datos desplegados, las versiones de código y el inventario histórico depurado viajan en Git. Los puntos de control detallados pueden reconstruirse selectivamente desde los documentos oficiales como indica la [guía histórica](HISTORICAL_BACKFILL.md#buscar-y-reanudar). Aplica la [guía de recuperación](RECOVERY.md) si falla una actualización o queda interrumpida la publicación.

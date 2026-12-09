# Hoja de ruta

| Fase | Resultado esperado | Criterios de aceptación y evidencia |
| --- | --- | --- |
| F0 · Memoria local | Estructura, skills y reglas permanentes recuperables desde Git. | Desde un clon nuevo se pueden seguir las referencias de `AGENTS.md` hasta las reglas, el estado y el relevo. El validador de memoria pasa en Windows desde PowerShell. El catálogo y el encargo de las reglas están versionados. Véanse [MEM-001, MEM-002 y DEV-001](REQUIREMENTS.md). |
| F1 · Acceso remoto | Historial accesible en GitHub para los agentes autorizados y primera comprobación del workflow. | El destino y la visibilidad tienen autorización. El commit remoto coincide con la revisión acordada. Una cuenta autorizada confirma el acceso y el workflow termina correctamente en esa revisión. Registra el commit y el enlace a la ejecución en el estado. Véase [KI-001](KNOWN_ISSUES.md). |
| F2 · Definición del producto | Alcance, diseño técnico, datos, automatización y plan verificados documentalmente. | El encargo está archivado. Cada requisito define una comprobación observable y tiene una fase asignada. Arquitectura, pendientes y relevo están registrados. |
| F3 · Primera versión local | Crear el proyecto React con Vite y TypeScript estricto. Entregar un recorrido vertical de datos versionados a ficha navegable, con diseño base en español. | En Windows y Visual Studio Code funcionan instalación, desarrollo, tipos y compilación. Vitest valida el contrato y Playwright abre una ficha respaldada por una fuente oficial bajo la ruta base prevista. Demuestra la base local de APP-001, APP-002, OPS-001 y QA-001. |
| F4 · Datos históricos y metodología | Implementar y probar el contrato v2. Aplicar los adaptadores y la [reconstrucción incremental](HISTORICAL_BACKFILL.md) a las fuentes estatales. | El contrato comprueba versiones, fechas, identificadores, recuentos, estados, impactos por colectivo y correcciones. Para cerrar la fase, demostrar el corte inicial de 2020 con datos oficiales y documentar cobertura y huecos por fuente y categoría. Aceptar APP-003 a APP-006 para el conjunto revisado. |
| F5 · Experiencia pública local | Completar el panel, la búsqueda, los filtros, el comparador, la cronología, las novedades, el radar, la metodología, el asistente y el seguimiento. Preparar la comunicación de errores. | Verificar APP-001, APP-002 y APP-007 a APP-015 con datos oficiales y pruebas unitarias, de integración y navegador. Para APP-013, comprobar el contrato de envío en un entorno de prueba y mantener pendiente la recepción real si falta canal autorizado. Ejecutar QA-001 y QA-002 en móvil, tableta y escritorio. |
| F6 · Automatización y entrega reproducible | Implementar preparación de Pages, actualización semanal, validaciones y recuperación. Ejecutar los comandos de actualización en modo de verificación antes de habilitar credenciales o publicación. | Con las pruebas de OPS-002 y OPS-003, demostrar detección de diferencias, idempotencia, trazabilidad y conservación del último corte ante fallos. Construir y comprobar localmente el artefacto exacto de OPS-004 con la ruta base prevista. Registrar el presupuesto previo a la activación. |
| F7 · Puesta en servicio autorizada | Aprobar remoto, credenciales, cuotas y canal de errores. Activar Pages, el primer corte público y el trabajo semanal previsto. | F1 completada. Verificar OPS-001 a OPS-004 en los entornos autorizados, incluida una ejecución programada y la recuperación de una ejecución fallida. Una sesión anónima prueba los flujos esenciales y la recepción real de APP-013. QA-001 y QA-002 tienen evidencia de salida. Registrar URL, commit, corte de datos y ejecución. |
| F8 · PWA adicional | Incorporar instalación y consulta del último corte accesible sin red. | Aceptar EXT-001 y comprobar que la aplicación publicada sigue cargando datos actuales tras recuperar la conexión. |
| F9 · Optimización integral | Reducir la carga inicial, las descargas repetidas y el presupuesto operativo. | Medir frente al mismo corte, comprobar equivalencia de datos y rutas, demostrar la reutilización del corte y la navegación PWA y ejecutar las baterías completas. Registrar por separado el consumo real de servicios cuando estén autorizados. Véase la [auditoría](RESOURCE_OPTIMIZATION.md). |
| F10 · Entrega y relevo | Preparar la documentación y los procedimientos reproducibles sin un agente. | Completar el [informe](../INFORME_FINAL.md), comprobar los manuales, el archivo de encargos, el catálogo de skills y las baterías. La etiqueta estable depende de la aceptación esencial. |

F3 a F6 pueden avanzar localmente sin esperar F1. La publicación y las integraciones con credenciales se solicitan cuando sean necesarias para F7. La [ficha de requisitos](REQUIREMENTS.md) contiene el detalle de las comprobaciones.

La [migración a GitHub](../GITHUB_MIGRATION_REPORT.md) registra el progreso verificable de F1, F6 y F7. La aceptación en la nube requiere una ejecución limpia, un despliegue por HTTPS, un lote que genere y publique un commit, y la ejecución del horario configurado. Registra cada resultado por separado.

La [guía de funcionalidades avanzadas](ADVANCED_FEATURES.md) describe la entrega local de F5. La recepción de avisos y la ampliación de la evidencia parlamentaria se acreditan con [KI-004 y KI-006](KNOWN_ISSUES.md).

## Cierre de cualquier fase

Define sus criterios concretos antes de empezar. Registra en [estado](PROJECT_STATUS.md) cada resultado verificado, con el comando o recorrido ejecutado, el entorno y la evidencia pertinente. Los criterios pendientes mantienen abierta la fase y se reflejan en [problemas](KNOWN_ISSUES.md) o en el [relevo](SESSION_HANDOFF.md).

En las fases de implementación distingue la comprobación de tipos y compilación de la aceptación funcional. Comprueba los recorridos afectados desde su punto de entrada habitual, incluido el comportamiento ante errores cuando aplique. Si la fase afecta al flujo de desarrollo, comprueba el recorrido en Windows y Visual Studio Code. Si afecta a servicios, registra la estimación conforme a la [política de costes](COST_POLICY.md).

## Mejoras futuras

| Prioridad | Trabajo | Resultado comprobable |
| --- | --- | --- |
| Antes de la versión estable | Poner en servicio GitHub Pages y verificar actualización autónoma, recuperación, destinatario de avisos y PWA sobre HTTPS. | Registrar URL, revisión, ejecución `update`, evento programado, recuperación, recepción e instalación real. Seguir las [acciones de aceptación](../INFORME_FINAL.md#acciones-manuales-pendientes). |
| Antes de la versión estable | Completar el cotejo editorial exigido por el alcance y la aceptación de calidad. Empezar por trabajo, prestaciones, territorios y actividad parlamentaria. | Publicar cobertura por fuente y periodo, documentar huecos y verificar íntegramente los criterios de [QA-002](REQUIREMENTS.md), incluidos rendimiento y revisión manual de accesibilidad. |
| Tras la puesta en servicio | Ampliar el radar y automatizar la comprobación de accesibilidad de enlaces institucionales. | Acreditar más fases, recuentos y vínculos por fecha con ejemplos cotejados. Registrar los fallos de acceso y la ruta documental alternativa. |
| Conforme crezca el catálogo | Dividir las tablas públicas por periodos con índices compartidos y revisar descubrimiento de fichas sin fragmentos. | Medir la transferencia y la navegación móvil. Preservar enlaces existentes, trazabilidad jurídica, filtros y consulta offline. |
| Si se autoriza el servicio | Acreditar un espacio privado para los borradores y evaluar la sustitución de Workers AI cuando cambien cuotas o disponibilidad. | Recuperar el borrador exacto, comprobar evidencia y coste, y verificar el retorno al modo determinista. [Procedimiento de IA](AI_PROVIDER.md) |

## Etiqueta estable

La etiqueta estable requiere que la [matriz de entrega](../INFORME_FINAL.md#estado-de-las-funcionalidades-y-criterios) acredite los criterios esenciales, incluidas las comprobaciones públicas y la recuperación. Una vez acreditados, comprueba el historial de versiones y crea una etiqueta Git anotada para el SHA validado. La sincronización de esa etiqueta y una publicación de GitHub requieren autorización.

## Ampliación F11

En la [PR de F11](https://github.com/ivirocker/observatorio-de-derechos/pull/1) se comprueban el corte independiente, la navegación y los lotes. La aceptación del software requiere cubrir los flujos pendientes y verificar el SHA de publicación. La aceptación histórica requiere cotejar los periodos y expedientes pendientes con denominadores documentados.

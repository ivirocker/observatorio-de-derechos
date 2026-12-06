# Optimización de recursos

Medición local del 3 de diciembre de 2026 en Windows con Node 26 y Vite 8.4.0, comparada con `fab5fc2`. Se usó el mismo corte `2026-12-03.2`. Los tamaños están en bytes y la columna gzip usa compresión local por archivo como aproximación. Los tiempos y máximos de memoria son muestras, sensibles a la caché del sistema y a la carga del equipo.

| Comprobación | Antes | Después |
| --- | ---: | ---: |
| JavaScript que referencia la portada | 353.185 bytes | 309.458 bytes |
| JavaScript que referencia la portada, gzip | 105.607 bytes | 95.409 bytes |
| JavaScript total, incluidas rutas diferidas, gzip | 105.607 bytes | 115.811 bytes |
| Sitio estático completo | 5.909.405 bytes | 4.753.079 bytes |
| Conjunto de los 55 archivos JSON públicos | 5.378.480 bytes | 4.213.809 bytes |
| Manifiesto y fragmentos del corte activo | 1.328.128 bytes | 1.041.571 bytes |
| Solicitudes para recargar un corte ya guardado y sin cambios | 10 | 1 |
| Compilación Vite para Pages según el propio compilador | 1,56 s | 1,96–2,24 s |
| Informe histórico de cobertura, `--limit 0` | 8,55 s y 282.160 KiB de RSS máximo | 8,11 s y 183.364 KiB de RSS máximo |
| Validación de publicación de los cortes de origen en Node | 0,61 s y 100.804 KiB de RSS máximo | 0,81 s y 107.704 KiB de RSS máximo |
| Dependencias directas de ejecución y desarrollo | 2 y 11 | 2 y 11 |
| Favicon e iconos PNG | 6.251 bytes | 6.251 bytes |

El JavaScript inicial baja un 9,7 % en gzip. La suma de los fragmentos aumenta con la separación de rutas y el código de integridad, y la primera instalación de la PWA descarga el código de esas vistas para que puedan abrirse sin conexión. La compresión de los JSON disminuye un 19,6 % el artefacto total. Se contrastaron los 55 JSON publicados con su origen por igualdad estructural, retirando del manifiesto únicamente las huellas de transporte para la comparación. Permanecen 14 fichas, sus evidencias y todos los cortes archivados. El informe histórico conserva 171.044 disposiciones únicas, 13.202 candidatas, 2.180 días recuperados y 348 días sin edición acreditados en el mismo intervalo. Esos recuentos describen adquisición, sin modificar la cobertura del cotejo jurídico.

La caída de memoria se midió en el informe histórico de cobertura. Ese proceso retiene identificadores y conflictos de todo el intervalo, las categorías pertinentes y los registros detallados solo cuando encajan en el filtro y se solicita una lista. La validación de cortes mantiene solo dos revisiones consecutivas para comparar sus transiciones. La medida aislada de RSS de esa validación subió en este entorno. Conserva todas las comprobaciones de identidad, historia, transiciones y datos publicados.

## Presupuestos y límites

- **Artefacto.** El validador para Pages detiene la publicación al superar 100 MB para el sitio, 3 MB para el corte activo o 115 kB gzip de JavaScript inicial. La distribución compacta mantiene el archivo por corte y los cambios por año. La próxima división útil al acercarse al límite sería proyectar tablas de evidencia por periodo con índices globales para enlaces, filtros y votaciones. El catálogo actual se valida en conjunto antes de sustituir la copia. Conserva las siete jornadas de validez offline y verifica las huellas antes de hacer un reemplazo. Los PNG y las dos tipografías locales se conservaron por su peso y compatibilidad. El Service Worker reaprovecha recursos con nombre versionado al actualizarse.
- **Fuentes.** La ejecución semanal mantiene un máximo de 14 días nuevos y un intervalo en recuperación. Los topes por intervalo, incluidos reintentos, son 60 solicitudes al BOE y 14 al Congreso; sin nuevas consultas automáticas al Senado. Los conectores limitan el tiempo, tamaño de las respuestas y mantienen hasta 16 MiB de cuerpos por cliente. El BOE puede reutilizar en el runner una respuesta fresca entre adquisición e IA. La huella de las dos redacciones se vuelve a contrastar antes de inferir. Cuatro comprobaciones de IA admiten hasta ocho solicitudes adicionales al BOE, frente a las 16 del máximo anterior, aparte de hasta 148 solicitudes de adquisición en los dos intervalos. Son techos de diseño y el uso real depende del lote, la deduplicación y la caché.
- **Workers AI.** Workers Free admite 10.000 neuronas diarias por cuenta, con renovación a las 00:00 UTC. El código reserva hasta 4.000 por día con un máximo de cuatro comparaciones por lote semanal y dos intentos por comparación. Un intento puede reservar hasta 501 neuronas. Una comprobación de suscripción precede a la primera inferencia. Las tareas restantes conservan su prioridad. Al agotar el presupuesto local o recibir un rechazo de cuota, el procesador aplaza el trabajo restante y conserva el último corte. Los borradores siguen sujetos a validación y revisión editorial. En Workers Paid se pueden facturar excesos y algunos modelos requieren facturación, por lo que la operación exige Workers Free y el modelo autorizado. [Cuotas y precios de Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [Modelo](https://developers.cloudflare.com/workers-ai/models/llama-3.3-70b-instruct-fp8-fast/)
- **GitHub.** Los runners estándar en repositorios públicos son gratuitos. La referencia vigente indica para GitHub Free 12 USD mensuales de cómputo incluido para uso facturable, 500 MB de almacenamiento compartido y 10 GB de caché por repositorio por defecto. El uso privado puede facturarse si se agota la asignación y la cuenta tiene un medio de pago. Mantén la parada por presupuesto antes de autorizar un ensayo privado y la retención del artefacto en un día. Después de activar Pages, los cambios de aplicación en `main` ejecutan una sola batería completa en el workflow de publicación. Para `rollback` se descarga el historial completo y para el resto basta el checkout superficial. El tope es de 40 minutos acumulados por ejecución en los tres trabajos, con hasta 200 minutos para cinco ejecuciones. La adquisición diaria dispone de 40 consultas parlamentarias y 20 del BOE, y el circuito editorial diario conserva el máximo de cuatro minutos para obtener comparaciones. Una cuota agotada puede bloquear nuevos trabajos o dejar la caché en solo lectura. El último sitio válido permanece disponible mientras el alojamiento siga sirviéndolo. [Facturación de Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [Límites de caché](https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching)
- **Pages.** El límite de sitio publicado es 1 GB, el de tráfico es flexible a partir de 100 GB por mes y el despliegue tiene diez minutos. GitHub puede limitar las solicitudes si se supera el uso admitido. Revisa el informe de consumo si se acerca a la cuota de cuenta. [Límites de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## Reproducir

1. Ejecuta `npm.cmd run deploy:prepare`. El validador informa del tamaño del artefacto, el corte activo y el JavaScript inicial. Para uso local focalizado, ejecuta `npm.cmd test -- tests/integration/history.test.ts` o `npm.cmd run test:e2e:prepared -- pwa.spec.ts` sobre una compilación actualizada. Antes de publicar, ejecuta `npm.cmd test` y `npm.cmd run test:e2e` para reconstruir y comprobar todas las rutas.
2. Para medir el informe de cobertura, invoca `historyCommand(['report','--from','2020-01-01','--to','2026-12-02','--limit','0'])` desde Node en la raíz y lee `performance.now()` y `process.resourceUsage().maxRSS` antes de salir. Usa los mismos puntos de control acreditados. El procesamiento es local y no requiere volver a consultar el BOE.
3. La prueba Playwright de PWA observa las peticiones del corte en una visita inicial y en la recarga. Verifica también recuperación sin conexión, caducidad, actualización del Service Worker y navegación sin red a una vista diferida.

Los tiempos y costes reales de Actions, Pages y Workers AI están pendientes de la primera ejecución autorizada. El objetivo sigue en 0 €/mes, con servicios externos sin activar en esta fase. Véanse la [política de costes](COST_POLICY.md) y el [estado de la migración](../GITHUB_MIGRATION_REPORT.md).

La entrega añadió una [medición móvil de LCP y CLS](../INFORME_FINAL.md#rendimiento-móvil) sobre el mismo corte y verificó la mejora del desplazamiento visual. El criterio de LCP queda abierto en [KI-010](KNOWN_ISSUES.md).

## Fases de rendimiento 1 y 2 (2026-12-06)

Publicado con autorización expresa: [línea base, contrato de caché, pruebas y relevo](PERFORMANCE_PHASES_1_2.md). Cotejo nominal comparable 120→40 consultas (-66,7%), 139,3→109,5 s (-21,4%); falta medir adquisición productiva. Sin ampliación de presupuesto, horario ni alcance.

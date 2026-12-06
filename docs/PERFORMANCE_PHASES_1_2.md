# Rendimiento: fases 1 y 2 (preparación, 2026-12-06)

**NO PUBLICAR.** Encargo expreso: implementar únicamente pruebas eficientes y caché documental compartida; sin cambiar calendario, presupuestos, límites de adquisición, catálogo, política jurídica ni autorización del Auditor. Base `68915703e5bae8ff113307f006d96c4098e67681`. PR 52 `39feed340a7ed1ef85f01bfe7be93ef029fa9a8e` independiente, sin modificaciones.

## Línea base observada

- [Actualización 47613847825](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47613847825), 6/12: prepare 248 s; adquisición semanal 21 s; histórico 64 s; compilación y navegador 109 s; extremo a extremo desde inicio del primer job hasta fin del último ~354 s.
- [CI PR51 47676335433](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47676335433): checks 139 s, 227 pruebas de Vitest y 106 Playwright. [Cotejo nominal 47664953828](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47664953828): tres actos en 29 s.
- No se dispone de contador previo de red por ficha ni de acceso a la facturación privada.

## Fase 1

La comprobación de aplicación conserva su nombre y el control íntegro de todo cambio de código, datos, configuración, dependencias, workflows, pruebas o alcance indeterminado. Solo una PR exclusivamente documental (diff del merge checkout contra su primer padre, sin renombres ni eliminaciones) evita instalar Node/Chromium y repetir Vitest/Playwright. Verifica memoria, JSON de memoria si cambia y pruebas de clasificación. Un cambio documental en una PR mixta conserva el control íntegro. La auditoría nominal cancela únicamente ejecuciones de PR obsoletas, no manuales. Durante iteraciones locales: `npm test -- tests/integration/shared-source-cache.test.ts`; al cerrar cualquier PR con código, `npm test` y `npm run test:e2e`. No se reutiliza un resultado de CI de otro código como autorización.

## Fase 2

- Reutilizar la caché existente de respuestas oficiales en `local/source-cache/`, con opt-in para los clientes del histórico, semanal y auditoría nominal. Node y Python usan idéntica clave SHA-256 de URL, tipo y límite para originales de votación. JSON y PDF continúan siendo evidencias distintas; cotejo nominal y comprobaciones de huellas no cambian. Las publicaciones PDF del histórico también admiten caché, con sus opciones de formato propias.
- TTL 24 horas desde consulta original; no se renueva en lectura. Votaciones recientes (menos de 15 días completos desde fecha UTC de la ruta) y catálogos parlamentarios no se comparten por disco. El BOE conserva TTL y opciones vigentes. Errores HTTP no se guardan; entradas corruptas/caducadas o de tipo distinto requieren consulta. Fallos de escritura no impiden utilizar la fuente oficial. No se usa un dato caducado como alternativa.
- GitHub Actions restaura y guarda solo este directorio acotado a 64 MiB por instantánea, máximo 48 horas de antigüedad de fichero para almacenamiento; caché de PR aislada por GitHub, no asciende a main. No almacenar claves, borradores IA ni el árbol de trabajo. Una caché ausente o fallo de restauración no bloquea el trabajo. Cache de datos públicos, no sustituto de evidencia: los SHA no autentican por sí solos la procedencia. La consulta real sigue siendo obligatoria cuando se exige nueva evidencia. El despacho nominal manual descarga de nuevo por defecto; localmente `OBSERVATORIO_FRESH_SOURCES=1` fuerza omitir lecturas de disco (se permite deduplicación dentro de un cliente).
- Telemetría: SOURCE CACHE (red, disco, memoria, solicitudes coalescidas, errores de escritura; nominal incluye fechas originales). La prueba controlada compara tres clientes sin/con disco y registra tiempos y solicitudes. Los tiempos dependen del runner y los datos reales; no constituyen una mejora de producción demostrada.

## Validación y relevo

Pruebas Python de clasificación, interoperabilidad, caducidad, integridad y límite de archivo; Vitest de reutilización, consulta fresca, fallos y documentos recientes. CI integral y cotejo nominal real en PR requeridos. Registrar los identificadores y medidas finales en la conversación de la PR para evitar disparar otro ciclo documental. Mientras no existan resultados del head exacto, estado: preparado, validación pendiente. No integrar ni desplegar. Tras autorización independiente, verificar primera adquisición real, hit rate, tamaño de caché, ausencia de errores y comparar p50/p95 de varias ejecuciones equivalentes. No aumentar presupuesto. Las fases 3–7 quedan fuera de alcance.

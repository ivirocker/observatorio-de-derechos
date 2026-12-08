# Estado del proyecto

**Actualizado el 2026-12-04.**

La interfaz vigente se documenta en [Votaciones del Congreso](#votaciones-del-congreso). Las fases anteriores conservan su evidencia histórica.

| Fase | Estado | Evidencia |
| --- | --- | --- |
| F0 | Completada localmente | Estructura, catálogo y reglas versionados. En Windows con PowerShell, pasó [`python .github/workflows/check_memory.py`](../README.md#comprobar-la-memoria) y se comprobó la ruta de recuperación desde un clon nuevo. |
| F1 | Completada | Se sincronizó el repositorio autorizado y [Actions validó la revisión 965d72e](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47174381332) en un runner estándar. Véase el [informe de migración](../GITHUB_MIGRATION_REPORT.md). |
| F2 | Completada localmente | [Encargo 004](../prompts/004-definicion-observatorio-de-derechos.md) archivado. Requisitos, contrato de datos y automatización enlazados con sus fases de aceptación. Verificación de trazabilidad y del validador de memoria en Windows con PowerShell. |
| F3 | Completada localmente | React, TypeScript estricto y Vite. Catálogo y ficha del artículo 49 con corte JSON y fuentes oficiales. Lint, tipos, compilación local y de Pages, 7 pruebas de Vitest y 3 recorridos Playwright verificados en Windows con PowerShell. |
| F4 | En curso | Modelo v2, conectores y [reconstrucción incremental](HISTORICAL_BACKFILL.md) comprobados. El [corte vigente](../public/data/manifest.json) contiene fichas de 2020 a 2026 e indicadores públicos. Continúa la revisión jurídica, parlamentaria y territorial de [KI-002](KNOWN_ISSUES.md). |
| F5 | Funciones avanzadas verificadas localmente | [Guía de funcionalidades](ADVANCED_FEATURES.md). La recepción de avisos y la cobertura completa del radar y los desgloses permanecen en [KI-004 y KI-006](KNOWN_ISSUES.md). |
| F6 | Actualización manual y publicación verificadas en GitHub | El flujo alojado recuperó un intervalo parcialmente, guardó el commit semanal y desplegó el mismo SHA. [KI-005](KNOWN_ISSUES.md) registra el pendiente del calendario. |
| F7 | Sitio público verificado | [Pages](https://ivirocker.github.io/observatorio-de-derechos/) sirvió la revisión autorizada por HTTPS. El [informe](../GITHUB_MIGRATION_REPORT.md) registra el despliegue, el estado del flujo semanal y los criterios pendientes. |
| F8 | PWA probada en Pages | [PWA](PWA.md) instalable, con copia normativa validada y caducidad. Pasó el ensayo offline por HTTPS en Android emulado. Falta la instalación en Android físico en [KI-008](KNOWN_ISSUES.md). |
| F9 | Optimización medida localmente | [Resultados y presupuestos](RESOURCE_OPTIMIZATION.md). La cuota en cuentas y el consumo de Actions y Workers AI se medirán en las primeras ejecuciones autorizadas de F6 y F7. |
| F10 | Entrega publicada, aceptación final pendiente | [Manual e informe de entrega](../INFORME_FINAL.md). Quedan el primer disparo semanal, la cobertura, el canal de avisos y los criterios pendientes de calidad. |

La F0 incluye también el [catálogo de skills](SKILLS.md). Quedaron instaladas siete skills de terceros y dos propias. Codex detectó el catálogo y su validador comprobó los metadatos de las skills. El procedimiento jurídico se contrastó con el caso de la reforma del artículo 49 recogido en [fuentes](SOURCES.md). Las pruebas sobre una PR real dependen del acceso remoto autorizado.

La F3 usó el corte piloto `2026-12-01.1`. Se verificó el sumario real del 17 de febrero de 2024 y su referencia BOE-A-2024-3099. El corte `2026-12-01.2` conserva la ficha con el [contrato v2](DATA_SPEC.md). La comprobación de lint, tipos, datos, Vitest y Playwright se reproduce con los [comandos del README](../README.md). El [relevo](SESSION_HANDOFF.md) marca el próximo alcance.

Las comprobaciones en vivo abarcaron el BOE original y consolidado, las descargas de iniciativas y votos del Congreso y el acta de la reforma del artículo 49. El flujo alternativo coteja las huellas de PDF antes de la revisión editorial. En Windows pasaron 36 pruebas de Vitest y 4 recorridos Playwright, con lint, tipos, validación de datos y compilación para Pages.

Al retomar F4 se recuperaron los puntos de control existentes y se completó el corte `2026-12-02.1`. Se verificaron la deduplicación, el reintento de un sumario fallido, la reconstrucción del artículo 156, el enlace entre expediente y votación, la validación de la edición y la vista de cobertura. El [historial del corte](../public/data/releases/2026-12-02.1/history.json) registra 41 sumarios recuperados de 2.528 días y 2.767 referencias BOE-A disponibles para cribado. Siguen pendientes la revisión jurídica y la cobertura completa por materia, fecha y fuente.

Pasaron 42 pruebas de Vitest y cinco recorridos de Playwright en Windows, además de lint, TypeScript estricto, validación del catálogo, compilación para Pages y comprobación de la memoria.

El corte `2026-12-02.2` completa la adquisición del BOE entre el 1 de enero de 2020 y el 2 de diciembre de 2026. De los 2.528 días, se recuperaron 2.180 sumarios y el calendario oficial acreditó 348 días sin edición. Quedaron cero fechas sin resolver. El inventario contiene 171.044 referencias BOE-A distintas y el filtro por título devuelve 13.202 candidatas para revisión. El corte estático contiene 14 fichas verificadas y 12 votaciones vinculadas. Véase el [historial del corte](../public/data/releases/2026-12-02.2/history.json).

La ventana y los indicadores de APP-003 están comprobados para este corte. APP-004 y APP-005 tienen evidencia en las fichas incluidas, que muestran la comparación, la procedencia y el alcance de cada evaluación. APP-006 tiene evidencia de órganos y votaciones en las fichas enlazadas. Quedan la cobertura por materias, el resto de los diarios territoriales y la revisión parlamentaria y de atribuciones documentadas de [KI-002](KNOWN_ISSUES.md).

En Windows pasaron 48 pruebas de Vitest y siete recorridos de Playwright. Se comprobaron lint, tipos estrictos, el catálogo v2, la compilación para Pages y la memoria Git. Los recorridos comprueban los indicadores, la convalidación del Congreso y la fecha originaria de la publicación autonómica.

El corte `2026-12-02.3` conserva 14 fichas e incorpora 11 comparaciones estructuradas en ocho de ellas. La [metodología](ANALYSIS_METHOD.md) describe el cálculo, la justificación y las referencias por colectivo. El expediente de voto en el extranjero separa iniciativa, aprobación, recuentos parlamentarios y una instrucción posterior de ejecución. La evidencia de APP-005 y APP-006 se amplía al conjunto revisado. La cobertura de fuentes y el transporte autorizado de IA permanecen en [KI-002 y KI-003](KNOWN_ISSUES.md).

En Windows pasaron 60 pruebas de Vitest y nueve recorridos de Playwright sobre el artefacto de Pages, con lint, TypeScript estricto y validación del catálogo. La terminal reprodujo el resultado mixto de vivienda, preparó una solicitud acotada y mantuvo la propuesta local en revisión editorial. También se comprobó la memoria Git.

La tarea interrumpida era la integración de Workers AI. La copia de trabajo ya contenía el adaptador REST, el esquema editorial, los lotes, la cuota, la caché y pruebas iniciales. La reanudación terminó la verificación, registró los casos aplazados y precisó la procedencia de las citas. El [procedimiento](WORKERS_AI.md) recoge los criterios comprobados y [KI-003](KNOWN_ISSUES.md) mantiene pendiente la aceptación con una cuenta real.

En Windows pasaron 73 pruebas de Vitest, lint, TypeScript estricto, validación del catálogo y compilación para Pages. Chromium abrió una ficha y la metodología sin red. El artefacto carece del adaptador REST y de variables de credenciales. La terminal preparó dos fichas, registró un lote sin cuenta como pendiente y conservó el corte `2026-12-02.3`. La conexión directa al bloque del BOE quedó pendiente en este entorno. Se comprobó el mismo flujo de selección con el XML oficial archivado del artículo 156, cuya huella permitió verificar las dos redacciones sin otra descarga.

La migración incorpora el inventario histórico depurado, las novedades y la [operación semanal](UPDATE_PIPELINE.md). Pasaron 78 pruebas de Vitest y 11 de Playwright, y el ensayo de adquisición recuperó el BOE y la muestra del Senado. El [informe](../GITHUB_MIGRATION_REPORT.md) concentra las verificaciones, la visibilidad y los resultados pendientes.

La fase de identidad visual incorporó Newsreader e Instrument Sans locales, filtros por tema, año, colectivo e impacto, un gráfico anual con tabla equivalente, una cronología por hito, un comparador y las vistas de actividad parlamentaria, novedades y transparencia. Se verificaron 78 pruebas de Vitest y 18 de Playwright, incluidos los recorridos originales. Las capturas de Chromium cubren 320, 360 y 390 píxeles en móvil, 800 en tableta y 1440 en escritorio. Los ensayos incluyeron cambios de tema, navegación por teclado, foco, blancos principales de 44 × 44 píxeles y contraste de los pares del sistema. Axe-core 4.14.1 no detectó incidencias en sus reglas WCAG 2.2 A y AA aplicables en las diez vistas, verificadas en escritorio claro y móvil oscuro. El corte actual carece de desgloses por partido e iniciativas en tramitación con evidencia suficiente para ampliar el radar. Sigue pendiente una comprobación con lectores de pantalla y otros motores de navegador.

El corte `2026-12-03.1` registra una corrección real y el desglose de una votación con evidencia del grupo y su vinculación a EAJ-PNV. El radar separa el expediente en enmiendas de las normas publicadas y el tablón incorpora el lote real del 26 de noviembre al 2 de diciembre. La consulta del Congreso del lote quedó pendiente. El [asistente](ADVANCED_FEATURES.md#asistente-y-seguimiento) se verificó con resultados opuestos del mismo cambio y un caso sin evidencia suficiente. También se comprobó la persistencia de temas, la recuperación con almacenamiento bloqueado y la generación del aviso sin envío automático.

Pasaron 86 pruebas de Vitest y 25 recorridos de Playwright en Windows, con lint, tipos estrictos, validación de datos y compilación para Pages. Axe-core no detectó incidencias en las comprobaciones aplicables del radar, el asistente, el seguimiento y los avisos en escritorio claro y móvil oscuro. Se comprobó el enlace de correo con una dirección de prueba en una compilación aislada, sin abrir el cliente de correo ni enviar un mensaje. La recepción editorial depende de [KI-004](KNOWN_ISSUES.md).

La [auditoría de neutralidad, transparencia y fiabilidad jurídica](NEUTRALITY_AUDIT.md) verificó el conjunto local de 14 fichas, 12 votaciones y un expediente de radar. El corte `2026-12-03.2` registra cuatro correcciones trazables. El radar conserva el proyecto de violencia vicaria como expediente caducado. Las fichas y la metodología separan respaldo documental, incertidumbre interpretativa y vigencia. Se mantienen los pendientes de cobertura de [KI-002 y KI-006](KNOWN_ISSUES.md) y la publicación remota de F7.

En Windows pasaron 93 pruebas de Vitest y 26 recorridos de Playwright sobre el artefacto de Pages, con lint, tipos estrictos, validación de datos y comprobación de la memoria. ESLint excluye el material de trabajo de `local/`, que puede contener compilaciones de comprobación fuera de Git.

La fase semanal se reanudó desde la implementación local del registro de reintentos, la cola de IA, el indicador público y la separación de permisos en Actions. El ensayo aislado repitió la consulta de fuentes del intervalo del 26 de noviembre al 2 de diciembre, registró recuperación parcial y conservó el corte `2026-12-03.2`. En esa comprobación inicial el repositorio era privado, Actions estaba deshabilitado y Pages carecía de despliegues. La verificación posterior consta en el [informe de migración](../GITHUB_MIGRATION_REPORT.md). Véanse [F6 y F7 en la hoja de ruta](ROADMAP.md) y [KI-003 y KI-005](KNOWN_ISSUES.md).

Pasaron 97 pruebas de Vitest y 29 recorridos de Playwright en Windows, con lint, tipos estrictos, datos, memoria, compilación para Pages y actionlint. Un ensayo independiente transfirió el commit de datos mediante un bundle, comprobó su padre y sus rutas en un clon superficial y conservó el mismo SHA tras el push a un remoto local de prueba. La regresión de fuentes comprueba que un reintento con menos evidencia conserva los registros ya recuperados.

La preparación de publicación incluye la ruta base de Pages, metadatos de portada, favicon, sitemap y una página 404 que funciona sin JavaScript. En Windows pasaron 97 pruebas de Vitest y 32 recorridos de Playwright, con escenarios a 360 y 1.440 píxeles. La validación del artefacto midió 5.895.085 bytes y dos marcadores sintéticos de credenciales quedaron fuera de `dist/`. La consulta de solo lectura confirmó que `main` remoto sigue en `6c58049`, privado, con Actions deshabilitado y sin Pages. [KI-007](KNOWN_ISSUES.md) registra el criterio de cierre público.

La fase PWA incorpora la [instalación y consulta sin red](PWA.md). En Windows pasaron 97 pruebas de Vitest y 35 recorridos de Playwright sobre el artefacto de Pages, además de lint, tipos estrictos, validación de datos y actionlint. El perfil móvil de Chromium acreditó la identidad del manifiesto, el arranque sin red, la reconexión y la validez de la copia. También se forzaron un corte incompleto, la caducidad y un cambio de Service Worker. En un perfil temporal de Chrome para Windows se comprobó la instalación real, la apertura en ventana autónoma y la recarga de una ficha sin red. Después se comprobó la retirada de los recursos y del acceso directo de esa instalación de prueba.

La optimización conserva el corte `2026-12-03.2` y los 55 archivos JSON de distribución. Pasaron 99 pruebas de Vitest y 36 recorridos de Playwright. También se verificaron los límites del artefacto con lint, TypeScript estricto, comprobación de memoria y actionlint. El ensayo local de transferencia entre clones superficiales conservó el padre y el SHA del bundle semanal. Véase la [auditoría de recursos](RESOURCE_OPTIMIZATION.md).

La [auditoría integral](SOFTWARE_AUDIT.md) corrigió recuperación del historial, avisos y caducidad offline, el acceso a una sentencia y la política de contenido. En Windows pasaron 99 pruebas de Vitest y 41 recorridos de Playwright. El ensayo semanal local consultó fuentes reales y conservó la carga parcial del Congreso. La comprobación de Pages devolvió 404. La puesta en servicio y la cobertura completa continúan pendientes.

La entrega reanudada consolidó los manuales, verificó 26 archivos de prompts y 10 skills y ejecutó las baterías finales. La medición móvil redujo el CLS de 0,315 a 0,011 en panorama, explorador y ficha. El LCP sigue por encima del criterio de laboratorio. [Pruebas, límites y aceptación](../INFORME_FINAL.md#informe-final-de-pruebas)

La revisión de F1 y F7 comprobó el SHA remoto `6c58049`, nueve commits locales de adelanto al iniciar la revisión y respuesta anónima HTTP 404. La comprobación remota y la [secuencia de activación](../GITHUB_MIGRATION_REPORT.md) están registradas. El archivo editorial se ensayó en Windows con 102 pruebas Vitest en 12 archivos, cuatro recorridos Playwright de publicación, lint, tipos estrictos, validación del catálogo, compilación para Pages, actionlint y comprobación de 167 documentos de memoria. Las pruebas nuevas cubren recuperación con clave protegida, integridad, límites y exclusión de resultados pendientes o sin huella válida. Sigue pendiente la ejecución de IA alojada y la comprobación real con Workers Free.

El [despliegue de GitHub](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47180544671) publicó el corte [2026-12-03.3](../public/data/releases/2026-12-03.3/manifest.json) con 102 pruebas de Vitest y 41 recorridos Playwright. Pasaron dos comprobaciones adicionales de las fichas públicas en móvil emulado, sus votaciones y fuentes. Este corte amplía el catálogo a 16 fichas y 15 votaciones. Añade el permiso retribuido por actos preparatorios de donación en vivo y el grado III+ de dependencia extrema. El [registro de fuentes](SOURCES.md#cotejo-de-la-ampliación-editorial-del-3-de-diciembre-de-2026) documenta originales, redacciones y recuentos. Se inspeccionaron los inventarios anuales de 2020 a 2026, que mantienen 13.202 candidatas para cribar. No equivalen a normas o cambios de derechos verificados.

La [ejecución editorial manual](WORKERS_AI.md#ensayar-una-ficha-publicada-en-github) comparte la reserva, la comprobación de Workers Free y el archivo cifrado con el modo semanal. El plan de las dos fichas nuevas estimó 378 y 379 neuronas por intento, respectivamente. La ejecución real depende de los secretos y la clave editorial autorizada.

El 4 de diciembre de 2026 se reanudó la conexión de Cloudflare. Se verificaron 24 skills oficiales instaladas en el perfil de Codex y se registró el MCP oficial. La primera solicitud de OAuth caducó. La segunda se completó y el panel mostró el formulario de revisión del token de cuenta con Workers AI Read y Billing Read. GitHub confirmó que aún faltaba la configuración de producción. Pasaron 27 pruebas dirigidas de inferencia, archivo, actualización y automatización. El operador creó el token y GitHub confirmó los dos secretos. Se corrigió el rechazo de la primera página completa de suscripciones cuando Cloudflare devuelve un indicador de página siguiente en vez de un total. Pasaron 30 pruebas dirigidas y una llamada real de hasta 24 tokens de salida devolvió HTTP 200 y el JSON esperado. El operador entregó la clave pública RSA. Se validó y se comprobó su registro en GitHub junto a la activación del flujo semanal de IA. El [ensayo editorial alojado](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47232420749) del 4 de diciembre completó la reserva de cuota, la inferencia y la entrega del artefacto cifrado. Se descargó el sobre y se comprobó su coincidencia con la clave pública. El cotejo por la custodia y el primer uso programado con una comparación elegible siguen en [KI-003](KNOWN_ISSUES.md).

## F11 — Ampliación integral

- El [encargo 029](../prompts/029-ampliacion-integral-observatorio-2020.md) conserva el texto de la ampliación. El [modelo independiente](../shared/model/parliamentary-inventory.ts) y el [clasificador](../shared/analysis/initiative-assessment.ts) preservan el corte v2 y distinguen la tramitación de la situación jurídica.
- El corte conserva [ocho iniciativas y ocho votos cotejados](../public/data/parliamentary/2026-12-04.3.json). Incluye jornada, subsidio, pensiones, una moción sanitaria y el decreto y proyecto de cotización de autónomos. Las ocho votaciones tienen huellas verificadas. La atribución por partido y representante sigue pendiente. Los nueve desgloses de jornada son de grupos.

## Continuación de F11

El catálogo normativo 2026-12-03.3 conserva 16 fichas y 15 votos vinculados. La [PR 1](https://github.com/ivirocker/observatorio-de-derechos/pull/1) y la [PR 2](https://github.com/ivirocker/observatorio-de-derechos/pull/2) quedaron integradas. El [backfill alojado](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47312132061) guardó el avance y publicó el SHA `82d8e10`. La prueba anónima verificó la huella del corte, la ficha de jornada y su recarga offline en Chromium móvil.

El [informe de entrega F11](F11_DELIVERY.md) detalla las cifras por fuente y año, las comprobaciones y el estado de publicación.

Los [indicadores del BOE](../public/data/boe-review-coverage.json) y del [Parlamento](../public/data/parliamentary-coverage.json) son el resultado reproducible de los lotes. El BOE conserva 2.181 sumarios y 348 días sin edición entre 2020 y el 3 de diciembre de 2026. Los 13.209 candidatos del BOE siguen un cribado diferenciado de la revisión jurídica. Los pendientes se conservan en [KI-011](KNOWN_ISSUES.md).

## Identidad visual unificada

El logotipo aprobado el 4 de diciembre de 2026 sustituye los recursos de marca anteriores en la web, Pages y la PWA. Se conserva el original en Git y se publican 12 archivos derivados que suman unos 230 kB. El artefacto comprueba dimensiones, geometría común, metadatos de instalación y precache. La publicación conserva la política de contenido `img-src 'self'` y verifica los recursos por HTTPS. [Sistema de diseño](DESIGN_SYSTEM.md#logotipo-oficial)

## Fichas detalladas de derechos

La ficha jurídica y la de iniciativa usan el mismo orden de lectura y conservan sus rutas públicas y los contratos de los dos cortes. Los resultados políticos mantienen la fase, la cámara y el sentido documentado. La prueba de jornada coteja el rechazo, el efecto vigente, los desgloses pendientes y los datos de grupo. La reforma del artículo 49 comprueba el historial de correcciones archivado y la descarga de la ficha con sus fuentes. [Sistema de diseño](DESIGN_SYSTEM.md#fichas-detalladas-de-derechos) · [Pruebas de ficha](../tests/e2e/right-detail.spec.ts)

En Windows pasaron 117 pruebas de Vitest y 61 recorridos de Playwright sobre el artefacto de Pages. La inspección en Chromium cubrió cinco fichas reales a 320, 390 y 1440 px, en claro y oscuro. Se comprobaron el foco por teclado, el ancho de las fichas y la apertura de fuentes y desgloses. Axe-core 4.14.1 comprobó las 30 combinaciones sin incidencias en las reglas WCAG 2.2 A y AA aplicables. El estado de la publicación se puede cotejar en el [flujo de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/workflows/deploy-pages.yml).

La [PR 5](https://github.com/ivirocker/observatorio-de-derechos/pull/5) integró el rediseño en `f3c33e8`. El [flujo de Pages](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47347018007) publicó esa revisión y comprobó el manifiesto y la huella parlamentaria por HTTPS. La prueba anónima comparó el SHA del [marcador público](https://ivirocker.github.io/observatorio-de-derechos/observatorio-release.json?revision=f3c33e81832661811de897d7ad8e867cf465f3fa) y ejecutó cuatro recorridos sobre la URL pública. Verificó la recarga móvil y de escritorio, la PWA sin conexión, la corrección del artículo 49 con exportación y la ficha de jornada. En el primer intento, la recarga de Playwright canceló una solicitud de Newsreader en curso. La prueba espera a la carga de las fuentes antes de recargar.

## Votaciones del Congreso

La portada pasa directamente del encabezado a los filtros. La cobertura se conserva íntegra en Acerca del Observatorio → Fuentes, sin repetir el panel en Votaciones. La [prueba de navegación](../tests/e2e/parliamentary.spec.ts) comprueba el acceso, la fecha de la última votación y la carga bajo demanda de los informes.

La lectura de ficha parte de un único resumen ciudadano y del recuento con acceso directo a la fuente oficial. «Ver votos por grupo» y «Ver detalles» conservan el desglose, situación jurídica, cronología, contexto y evidencia. El examen de la ficha no implica ningún cambio en las fuentes o en la cobertura.

Sobre `44f17cb`, el encargo de simplificación dejó preparados la portada unificada, la selección por cámara y el detalle con contexto integrado. La interrupción se produjo antes de validar los recorridos y actualizar el relevo. Se corrigió la importación sin uso detectada por TypeScript y ESLint, y se adaptaron la PWA, las pruebas y la documentación al alcance [APP-016](REQUIREMENTS.md#alcance-del-producto).

APP-016 queda completado localmente. La portada reúne 18 votaciones del Congreso de los cortes `2026-12-03.3` y `2026-12-04.3`. Se verificaron el acceso por enlace, el filtrado, la disponibilidad parcial, el contexto y la exclusión de las votaciones del Senado, los votos por partido, los votos individuales y «Cómo me afecta». Un ensayo con datos de prueba aislados comprobó las exclusiones también en el inventario parlamentario. [ADR-024](DECISIONS.md#adr-024--aplicación-centrada-en-las-votaciones-del-congreso) · [Pruebas parlamentarias](../tests/e2e/parliamentary.spec.ts)

En Windows con PowerShell pasaron `npm.cmd test` con 117 pruebas de Vitest y `npm.cmd run test:e2e` con 39 recorridos sobre el artefacto de Pages, incluidos compilación, lint, tipos, datos, navegación por teclado, anchos de 320 a 1920 px y consulta sin red. Se comprobó con capturas la lista en escritorio y el detalle en móvil oscuro. `python -X utf8 .github/workflows/check_memory.py` validó 171 documentos Markdown. Quedan la publicación de esta revisión y la comprobación del SHA servido en Pages cuando se autoricen. La revisión manual con lectores de pantalla y la cobertura documental permanecen en [KI-009 y KI-011](KNOWN_ISSUES.md).

### Fichas y registro diario

Las fichas muestran la explicación al inicio y el desglose por grupo a la vista. Los votos a favor, en contra y las abstenciones conservan sus nombres y usan los mismos colores en las tarjetas y el detalle. El enlace de vuelta recupera la búsqueda y la portada reserva los filtros avanzados para quien los necesite. [Manual de usuario](USER_GUIDE.md)

El primer registro local contiene 55 ficheros oficiales agregados de los siete años entre 2020 y 2026. Se comprobó que las cifras de los grupos concuerdan con los totales de fuente. El ensayo del BOE sumó dos metadatos y tres análisis para 2020 y guardó los intentos fallidos en cola. El workflow configura el lote diario para las 05:41 en Europe/Madrid. [Índice de votaciones](../public/data/congress/index.json) · [Actualización diaria](UPDATE_PIPELINE.md#lote-diario-e-histórico)

Pasaron 118 pruebas de Vitest y 40 de Playwright. Axe no detectó incidencias en las comprobaciones aplicables de portada y ficha a 320, 390 y 1440 píxeles. La [publicación del rediseño](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47387190295) se completó después de hacer que la prueba de regreso esperara el cambio de ruta.

El [ensayo del lote diario en GitHub](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47387447081) persistió y publicó `20be84b`. El registro pasó de 55 a 63 resultados, 62 con recuento por grupo. El lote añadió dos análisis documentales del BOE en 2020 y un metadato en 2021. Una prueba anónima confirmó 70 votaciones en la portada, la restauración de los filtros de jornada y la consulta de una votación incorporada por el lote sin conexión. El primer evento disparado por el horario permanece pendiente. [Revisión pública](https://ivirocker.github.io/observatorio-de-derechos/observatorio-release.json?revision=20be84b00a850cffece1039fd8e498e0ab083846)

## Unicidad de votaciones (2026-12-05)

La [PR 7](https://github.com/ivirocker/observatorio-de-derechos/pull/7) se integró en `main` como `c57fb339`. La [verificación de aplicación](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47496204392) superó 122 pruebas unitarias/de integración y 40 recorridos Playwright, lint, tipos, datos y compilación. El [despliegue](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47496310594) verificó la misma revisión por HTTPS. La adquisición diaria real del nuevo código queda pendiente del siguiente lote; los casos sin identidad suficiente o recuentos incompatibles requieren cotejo, sin fusionar por similitud de título.
La consolidación aplica una identidad oficial común a las tres fuentes, preserva alias, evidencia y contexto, y bloquea conflictos antes de publicar. Auditoría de partida: 71 registros únicos y 11 coincidencias documentadas entre fuentes; no se retiraron actos ni archivos históricos.

## Cobertura documental de las fichas (2026-12-05)

La PR 8 fue publicada con 126 pruebas unitarias/de integración y 40 recorridos de navegador. La siguiente mejora amplía las 21 notas parciales con referencias oficiales y localizadores, explica el límite de lo acreditado y recupera publicaciones de expedientes en el lote diario. No se declara completo el texto de una enmienda que no se haya cotejado.

La PR 9 publicó 79 actos del registro, 150 de 151 enlaces respondieron (un fallo temporal) y superó 129 pruebas unitarias/de integración y 40 de navegador ([ejecución](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47499706753)).

## Fuentes ciudadanas legibles

Se centraliza la selección de enlaces públicos y se retiran los accesos a archivos técnicos de votaciones, grupos, contexto, historial y componentes de transparencia. Se mantiene la evidencia interna y la navegación. La [PR 10](https://github.com/ivirocker/observatorio-de-derechos/pull/10) se integró como `3e540eae`. [CI](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47501385546) y [publicación](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47501493943) superaron 133 pruebas unitarias/de integración y 41 recorridos Playwright, incluido el recorrido de las 86 fichas de votación con todos sus enlaces del DOM (también los plegados). La publicación HTTPS verificó la misma revisión. No se modificaron los 79 registros originales. El filtro confirma identidad y formato admitido, no disponibilidad HTTP futura ni lectura semántica de cada documento externo; nuevas fuentes no reconocidas requieren revisión. Los archivos técnicos siguen sirviéndose para consumo de la aplicación, no como enlaces ciudadanos.

## Refuerzo autónomo (2026-12-05)

El [evento diario programado](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47484521661) funcionó y publicó 71 actos (`d9656a2`). La nueva mejora amplía los lotes a 40/20, elimina las consultas automáticas al Senado y prepara el circuito editorial diario con diagnóstico de IA y recuperación del objeto del expediente. Pendiente verificar la nueva ejecución y publicación.


### Resultado verificado del lote autónomo ampliado — 2026-12-05
- PR #11: https://github.com/ivirocker/observatorio-de-derechos/pull/11. Lote real https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47503479827: 105 votaciones registradas (+26), 112 fichas visibles, 616 votaciones localizadas y 317 sesiones (43 procesadas). Sin consultas nuevas al Senado. Cloudflare confirmó credenciales, modalidad gratuita, clave de archivo y presupuesto 4000; no hubo candidatos elegibles para inferencia.
- PR #13: https://github.com/ivirocker/observatorio-de-derechos/pull/13. Reintento https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47504326394: 3 expedientes y 2 PDF recuperados; 4 extractos de enmienda en el estado de adquisición. 139 pruebas unitarias/integración y 41 E2E superadas; publicación HTTPS verificada. Revisión publicada 27bd8b8b985d38c29d5c68ac88db1daee2df588d.
- Pendientes: 511 votaciones de las ya localizadas, 274 sesiones, 785 trabajos activos de distintas clases; cobertura no exhaustiva. Explicaciones jurídicas completas y enmiendas ambiguas requieren contraste documental. La IA de BOE no sustituye la revisión editorial ni analiza todos los votos. Primera ejecución programada con los cambios todavía por observar; auditoría previa de enlaces: 165 accesibles, 2 fallos temporales, 19 sin comprobar por límite de tiempo.

## Mejora de lectura de fichas (2026-12-05)

Se reduce el titular en móvil, se conserva íntegro el título oficial y se distingue el apartado votado en las tarjetas. La explicación principal y el resultado tienen jerarquía compacta; las fuentes y textos técnicos se agrupan más abajo. El desglose conserva cifras, tabla semántica y diferencia entre cero y ausencia de dato. Sin cambios en datos, filtros ni adquisición. CI y publicación HTTPS verificadas. [PR #15](https://github.com/ivirocker/observatorio-de-derechos/pull/15), [pruebas](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47505870827) y [despliegue](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47506126849): 139 pruebas unitarias/integración y 43 E2E superadas en ambos flujos; 112 fichas auditadas a 320 px, matriz de título largo a 320/390/768/1440 px en ambos temas y prueba de ampliación al 200 % (640 px equivalentes a 320 px de espacio). Revisión publicada `ba26f2596c940217faa43703e09675d2e3173d86`. Se conserva la CSP y se corrigen los desbordamientos de texto ampliado. Pendiente comprobación física en Android/iOS; no bloquea la publicación.


## Lema de portada (2026-12-05)

Se incorpora «Lo que votan. Lo que te afecta.» bajo el titular de la portada, conservando la descripción del listado, el aviso de cobertura y la fecha de consulta. Sin cambios en los datos, filtros ni automatización. Se añade una comprobación de visibilidad al recorrido E2E público; la ejecución y publicación se verifican en GitHub Actions.


## Evolución incremental de la experiencia ciudadana (2026-12-05)

Encargo: entregar y publicar cada una de las siete mejoras por separado, con revisión del usuario antes de comenzar la siguiente. Orden: 1) resumen ciudadano; 2) accesos rápidos por temas; 3) gráficos de votaciones; 4) comparador de grupos; 5) situación jurídica; 6) novedades de la semana; 7) personalización y aportaciones. Al cerrar cada fase, proponer refinamientos adicionales sin ejecutarlos sin aprobación.

Fase 1: se añade un resumen común a toda ficha del Congreso, incluidas las futuras. Distingue acto, propuesta, colectivos, resultado formal y consecuencia documentada; las comparaciones numéricas solo se muestran para una iniciativa verificada vinculada inequívocamente y una dimensión comparable. No se infieren beneficiarios a partir del tema ni la vigencia a partir de una mayoría. Se conserva el detalle original de votos, fuentes y contexto; la comprobación E2E recorre todas las fichas a 320 px. Se han añadido pruebas unitarias. Pendiente comprobar CI/publicación y revisión del usuario antes de iniciar la fase 2.


### Refinamiento de fase 1 (2026-12-05)

Se corrigen las seis observaciones de la revisión: selección del expediente del trámite de autónomos, resultados concretos según el acto, enlaces recíprocos de pensiones/autónomos y otros actos documentados, cantidades destacadas, alcance de decretos completos y separación de contenido repetido (objeto oficial plegado). Las fuentes y cifras de origen no se modifican. Se añaden pruebas unitarias y de navegador sobre pensiones y autónomos. Pendiente verificar el despliegue y obtener revisión del usuario antes de fase 2.


### Fase 1.2: lectura ciudadana y filtros (2026-12-05)

Se incorpora cronología de actos relacionados, grado de respaldo documental del resumen y titulares ciudadanos revisados por identidad para 98 actos, conservando el título oficial y la búsqueda por ambos. Los títulos sin revisión mantienen la denominación original. Tema sigue visible; asunto/expediente y año pasan a «Más filtros» sin duplicación ni pérdida de parámetros. Nuevas comprobaciones de navegación, verificación y diseño. Pendiente comprobar CI/publicación y revisión del usuario antes de fase 2.


### Cierre de validación de fase 1.2 (2026-12-05)

La primera ejecución de fase 1.2 superó las pruebas unitarias, compilación y 44 de 46 pruebas E2E; dos recorridos quedaron desactualizados por la apertura automática de filtros con año y por la aparición de un segundo texto de resultado en la cronología. Se ajustan los recorridos al comportamiento nuevo, incluyendo el titular simplificado. Se añaden recuentos dinámicos por tema según los demás filtros, sin contar dos veces una ficha dentro de un tema, y pruebas de facetas con cero/una coincidencia. Pendiente verificar nueva CI y publicación antes de fase 2.


## Fase 2: accesos rápidos por temas (2026-12-05)

La fase 1.2 quedó publicada y verificada en [ejecución 47513199267](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47513199267). A petición del usuario se retira el filtro de sentido del voto y se ignoran parámetros antiguos; los votos y las fuentes de las fichas permanecen intactos. Se añaden nueve accesos visuales compactos con iconos SVG locales, recuentos compartidos con el desplegable y selección accesible mediante aria-pressed. El selector completo sigue disponible. Los accesos conservan año, búsqueda, grupo, legislatura y resultado; pulsar el activo o Quitar tema limpia solo el tema. Pruebas E2E de sincronización, navegación, cero coincidencias y compatibilidad con enlaces antiguos. Pendiente CI, publicación y aprobación del usuario antes de fase 3.


### Fase 2.1: indicador de votaciones recientes (2026-12-05)

Fase 2 publicada y verificada en [ejecución 47514015934](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47514015934). Se añade indicador de actos celebrados durante los últimos siete días naturales, incluidos hoy y seis días previos en Madrid, tanto en los accesos rápidos como en el selector completo. No se confunde la incorporación de una ficha histórica con una votación reciente. Los recuentos respetan filtros, se calculan sobre fichas reconciliadas y no requieren una IA ni nuevas fuentes. Se añade prueba de límites temporales y deduplicación de temas. El usuario autoriza avanzar a fase 3 después de esta mejora.


## Fase 3: gráficos de votaciones (2026-12-05)

Autorizada por el usuario tras la fase 2. Se reemplazan los tres medidores independientes por una barra horizontal proporcional compacta en catálogo y ficha. La ficha añade porcentajes y denominador explícito; la tabla de grupos conserva cifras exactas y muestra una barra por grupo con recuento completo. Se omiten las barras/porcentajes en recuentos incompletos o suma cero. La paleta azul/violeta/ámbar distingue sentidos sin asignar valor político; resultado formal en color neutral. Pruebas unitarias de porcentajes, cero y ausencia de datos y prueba E2E sobre jornada. Pendiente verificar CI/publicación y revisión del usuario antes de fase 4.


## Fase 4: Cómo vota cada partido (2026-12-05)

Fase 3 publicada y verificada en [ejecución 47514688327](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47514688327). El usuario autoriza la fase 4 y el título «Cómo vota cada partido». Se habilita una sección independiente en #/comparador con entrada desde la portada, tema, año y elección de 2–4 grupos. Reutiliza fichas reconciliadas y etiquetas oficiales. La tabla compara actos idénticos, muestra las tres cifras exactas, identifica división y datos ausentes y enlaza cada ficha conservando filtros. Los gráficos estadísticos usan únicamente la muestra común con datos completos y cuentan actos por sentido único, división o cero; no se puntúan grupos ni se presupone su existencia. Se añaden pruebas unitarias y de navegación, retorno y diseño móvil. Pendiente CI, publicación y revisión antes de fase 5.


### Fase 4.1: discrepancias y enlace compartible (2026-12-05)

Fase 4 inicial publicada con éxito en [ejecución 47515785983](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47515785983). A petición del usuario se añade filtro de discrepancias (conjuntos de sentidos de voto distintos entre al menos dos grupos, con recuento completo de todos) al resumen y matriz; ausencia y cero no se consideran discrepancia por sí solos. Se añade URL directa y copia al portapapeles con alternativa manual, conservando todos los parámetros y navegación de regreso. La URL utiliza el catálogo disponible, no un corte congelado. Pruebas unitarias de discrepancias y E2E de copia, reapertura y retorno. Pendiente comprobar nueva CI y publicación. No iniciar fase 5 sin autorización.


## Fase 5: situación jurídica de la medida (2026-12-05)

Fase 4.1 publicada y verificada en [ejecución 47516507283](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47516507283); filtro de discrepancias opcional y desactivado por defecto. El usuario autoriza fase 5. Se añade situación jurídica independiente del resultado parlamentario, resumen en listado y bloque de detalle con alcance, revisión, fechas y fuentes legibles. Se reutilizan expedientes verificados inequívocamente vinculados y normas verificadas con hitos oficiales; no se presume vigencia actual ni se confunde caducidad del proyecto con derogación del decreto. Los casos sin evidencia quedan pendientes. Pruebas unitarias y recorrido de todas las fichas a 320 px. Pendiente CI, publicación y aprobación antes de fase 6.


### Fase 5.1: filtro de situación jurídica (2026-12-05)

Se añade filtro opcional por situación jurídica en Más filtros, independiente del resultado parlamentario; conserva criterios al volver y actualiza las facetas de temas. La fase 5 original no se publicó: CI superó unitarias/integración y compilación, pero el artefacto excedió 115 kB gzip de JavaScript inicial. Se extrae el selector de iniciativa documentada y se carga la vista del listado de forma diferida, sin relajar el presupuesto. Se añade prueba E2E de coincidencia, ausencia y retorno. Pendiente verificar la nueva CI y publicación antes de fase 6.


### Verificación de fase 5.1

La ejecución 47518552669 supera 161 pruebas unitarias e integración, lint, tipos, validación de datos y presupuesto de carga (106153 bytes gzip frente a 115000). 49 de 50 pruebas E2E pasan; audita 112 fichas a 320 px. La única prueba fallida espera el nombre accesible exacto del enlace de regreso, cuyo pseudoelemento añade un carácter. Se fija aria-label explícito, se comprueba que la URL preserve el filtro y se amplía la auditoría de las 112 fichas para contrastar la igualdad del estado jurídico del listado y detalle. Se conserva el límite de tamaño original. Nueva ejecución pendiente.


## Fase 6: Noticias y novedades (2026-12-05)

Fase 5.1 publicada y verificada en [ejecución 47519124845](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47519124845). El usuario autoriza fase 6. Se añade tablón documental independiente, ventanas 7/30/90 días, tipos separados, recuentos, fuentes y retorno a fichas. Se añade fecha opcional firstRecordedOn al registro automático, conservada por identidad mediante comparación con el corte previo validado, sin asignar fechas retrospectivas a fichas existentes. Se separan hitos jurídicos y correcciones de la fecha de revisión. No se amplía la cobertura ni se crean noticias artificiales. Se añaden pruebas; pendiente CI y publicación. No iniciar fase 7 sin autorización.


### Fase 6.1: contador y resumen semanal (2026-12-05)

Fase 6 publicada y verificada en [ejecución 47520233972](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47520233972). A petición del usuario, se comparte la carga del historial y cálculo de novedades entre portada y tablón. Contador de siete días en el acceso y resumen semanal independiente de los filtros, con desglose y último hecho por tipo, fechas, enlaces y aviso de datos parciales. Sin IA adicional ni tareas de pago. Pruebas de igualdad de recuentos, ventana semanal y deduplicación. Pendiente CI y publicación; no iniciar fase 7.


## Fase 7: Mi Observatorio (2026-12-05)

Fase 6.1 publicada y verificada en [ejecución 47520750492](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47520750492). El usuario autoriza fase 7. Biblioteca local versionada de favoritos y búsquedas, marcador en listado y ficha, recuperación de filtros, copia de enlace y WhatsApp por acción explícita, avisos con borrador revisable y fuente oficial. No se envían preferencias ni avisos automáticamente. Buzón editorial no configurado según última ejecución; preparar/copiar el aviso no equivale a recibirlo. Pruebas de límites, alias, rutas, persistencia, navegación y móvil. Pendiente CI y despliegue. Cobertura histórica completa y aceptación física móvil siguen pendientes.


### Fase 7.1: temas, copia de preferencias y participación (2026-12-05)

Fase 7 publicada y verificada en [ejecución 47521982135](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47521982135). Se añade seguimiento temático con recuentos, acceso desde filtro y Mi Observatorio, exportación e importación local versionada con vista previa y confirmación. Repositorio público con Issues habilitados: se ofrece abrir borrador de incidencia con aviso y consentimiento, sin publicar automáticamente. No se ha configurado buzón editorial privado: falta dirección autorizada y prueba de recepción; la consulta de variables privadas no está disponible por este conector. Pruebas de migración, copia, datos inválidos, persistencia, móvil y consentimiento. Pendiente nueva CI y publicación.


### Fase 7.2: cierre y buzón en proceso (2026-12-05)

Fase 7.1 publicada y verificada en [ejecución 47522819631](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47522819631): pruebas unitarias/integración, compilación/navegador y comprobación HTTPS superadas. Por decisión del usuario, el buzón privado queda explícitamente no disponible y se informa como mejora en proceso en Mi Observatorio y avisos. Se elimina el envío por correo de la vista vigente, independientemente de variables de compilación. Se mantienen los borradores locales y la opción pública de GitHub con consentimiento. Pruebas nuevas comprueban aviso visible y ausencia de mailto antes y después de preparar borrador. Pendiente verificar esta última CI y publicación. KI-004 aplazado por decisión del usuario; cobertura histórica y aceptación física móvil siguen siendo limitaciones conocidas.


## Auditoría integral: fase 1 de consolidación (2026-12-05)

Fase 7.2 publicada, [ejecución 47523992024](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47523992024): 169 pruebas unitarias/integración, 54 de navegador, 112 fichas auditadas y 107976 bytes gzip inicial. El usuario autoriza comenzar fase 1 de la auditoría. Correcciones: ausencia/copia del registro visible globalmente, categoría histórica estable por retraso de siete días en primera inclusión, deduplicación conservadora de hitos por BOE de publicación/tipo/fecha, fuentes unidas, filtro de explicación según nivel documental, retorno desde resumen semanal con filtros, validación de valores de filtros guardados y URL. Se añaden pruebas de regresión. Sin cambios de diseño, adquisición, textos jurídicos ni buzón. La coherencia temporal entre tres cortes y títulos nuevos requieren revisión de adquisición/editorial en fase 2; la publicación y CI de este cambio están pendientes. No iniciar fase 2 sin comprobar publicación y autorización del usuario.


## Auditoría fase 2: ampliación documental y adquisición (2026-12-05)

Fase 1 publicada en [47525735961](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47525735961). Diagnóstico anterior: 105 registros, 102 con grupos, 71 con notas, 37 notas con fuentes adicionales, 64 expedientes por registro/nota, 4 extractos de enmienda, 317 sesiones localizadas/43 recuperadas, 785 trabajos pendientes. Se incorporan 24 revisiones explícitas por identidad (12 decretos, 8 comisiones, 4 actos separados de febrero de 2020), respaldadas por resoluciones BOE y Diario de Sesiones 6/7; guardas de título/encabezado y recuento en Diario. No se afirma que todas las fichas tengan revisión jurídica integral. Se muestran publicaciones de expediente recuperadas, estado documental en cada ficha y cobertura con fechas independientes. El lote prioriza actualidad y documentación existente, mantiene rotación histórica y conserva registros previos en caso de ausencia/discrepancia. La derogación RDL 16/2025 se acredita por BOE-A-2026-2024 y BOE-A-2025-26458; otras vigencias quedan pendientes. Los títulos no revisados mantienen la denominación oficial. Sin cambios en buzón, arquitectura ni cuotas. Pendiente CI, lote de fuentes y publicación; no iniciar fase 3 sin autorización.

Fase 2: primera ampliación publicada y verificada por [CI 47527007848](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47527007848). Segundo lote: conservar desglose, acto y enlaces oficiales ante descargas incompletas, admitir completado de un recuento compatible sin combinar documentos parciales, y propagar hitos BOE revisados a novedades. Se prueba el panel de cobertura y la conservación de datos. Se solicita lote real [backfill] dentro de las cuotas existentes; sus resultados dependen de disponibilidad de fuentes. No equivale a revisión jurídica integral de las 112 fichas iniciales.


## Auditoría fase 2 · nuevo lote de cotejo (2026-12-05)

[47527353003](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47527353003) publicada, persistencia y HTTPS correctos: 125 registros, 132 fichas visibles, 174 pruebas unitarias/integración y 57 de navegador, 132 fichas auditadas. 54 sesiones y 11 expedientes recuperados; 915 trabajos pendientes al descubrir nueva actividad. Auditoría HTTP: 174 accesibles, 1 fallo temporal, 91 sin consultar. Se amplían 35 actos con resultado explícito y contexto documental (Diarios 7, 53, 74, 89-C1, 153, 154, 193, 239, 271; resoluciones BOE 2020-2897 y 2023-2156; originales BOE y BOCG ya recuperados). Incluye eutanasia, vivienda, transparencia, Registro Civil, derechos electorales, discapacidad, incentivos laborales, trámites y nueve votaciones de enmiendas financieras. Resultado formal acreditado no elimina el aviso de contenido parcial. El Diario 89-C1 informa 150 abstenciones en la PNL rural mientras el registro da 149; se conserva el desglose publicado y queda pendiente la reconciliación, con nota explícita y fuente. Corregida la fecha de publicación de RDL 30/2021 al 23 de diciembre de 2021. No se infiere vigencia actual ni contenido de enmiendas no cotejadas. Capturas PDF de varios diarios no disponibles, cotejo por texto recuperado y fuentes oficiales. Pendiente CI, publicación y resto de revisión documental.

El lote de 35 actos (59 revisiones explícitas acumuladas, guardas de identidad y recuento comprobadas contra los registros actuales) superó las pruebas unitarias/integración en [47529140747](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47529140747), pero el JavaScript inicial superó el límite de 115 kB gzip. Se separa la carga del módulo de reconciliación y contenido editorial, en paralelo con los tres cortes, antes de mostrar los resultados; se conserva el presupuesto y se muestra un error explícito si no carga. Todos los chunks siguen incluidos en el precache PWA. Se añade prueba de navegador para enmiendas parciales y discrepancia de PNL rural. Pendiente nueva CI y publicación.


## Alcance material del catálogo (2026-12-05)

El usuario solicita retirar votaciones menores que no puedan afectar directamente a la ciudadanía. Se conserva el registro original y se añade una selección pública única tras reconciliación por identidad: incluidas, fuera de alcance y pendientes. Se incluyen decisiones normativas materiales (convalidación/derogación, aprobación/rechazo, toma en consideración, devolución y enmiendas sustantivas con alcance acreditado), no mociones/PNL no vinculantes, comisiones/investigaciones, prórrogas, avocaciones, trámites de decreto como proyecto ni organización interna. Una aprobación no prueba vigencia y un rechazo de reforma material sigue siendo relevante. Se revisan explícitamente 62 actos del corte, con motivo por identidad; los tipos excluidos se reconocen de forma uniforme. Casos dudosos, especialmente bloques de enmiendas y tratados sin efecto concreto cotejado, permanecen en cola. Nuevos actos solo se admiten con vinculación material verificada o coincidencia de fase legislativa decisiva y medida específica identificada en título oficial, sin inferir su resultado. La selección se aplica a todas las vistas y rutas por alias; los favoritos retirados se conservan localmente sin ficha activa. Se reduce la recuperación auxiliar de expedientes de actos claramente excluidos, sin borrar datos ni detener adquisición general. Marco: https://www.congreso.es/es/cem/tit5, https://www.congreso.es/es/web/guest/cem/tit6, https://www.congreso.es/es/cem/tit10. Pendiente pruebas y publicación. No avanzar a fase 3.

La primera CI 47532219008 detectó un error de tipado en el nuevo test del comparador: recibe objetos ComparisonGroup, no cadenas. Corregido sin modificar el motor ni reducir la cobertura. Pendiente nueva validación.

Segunda ejecución [47532330302](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47532330302): tipado y pruebas unitarias/integración superados, 42 fichas públicas auditadas. Tres pruebas E2E conservaron expectativas obsoletas (trámite de autónomos retirado, enmienda organizativa y moción retiradas, resultado de devolución de violencia vicaria ya acreditado). Se corrigen con comprobaciones equivalentes de actos incluidos y exclusiones explícitas. El registro de 125 actos se reparte en 37 relevantes, 77 excluidos y 11 pendientes antes de reconciliar otras fuentes. Pendiente última CI y despliegue. El criterio se documenta como APP-017.


## Fichas visuales y lectura individual (2026-12-05)

Último alcance publicado y verificado: [47532646070](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47532646070), 42 fichas, 182 pruebas unitarias/integración y 61 de navegador. El usuario solicita implementación directa, no prompts. Se añade lectura individual de 42 actos por identidad/alias (punto clave y límites), basada en el contenido editorial y documentos vinculados; no es una revisión completa de vigencia. Se incorporan cuatro resultados formales cotejados con fuentes oficiales: dos enmiendas de protección del acceso a clínicas (DSCD-14-PL-156, p. 89; BOCG-14-B-167-4, pp. 15–17), RDL 23/2026 (BOE-A-2026-18828 y 19845) y toma en consideración de Formentera (BOCG-15-B-6-2; reforma posterior BOE-A-2026-10881). Se mantiene cautela para el bloque de enmiendas y expedientes pendientes. La captura de los PDF del Congreso no respondió; se cotejó el texto extraído. Nueva marca temática vectorial, panel Lo esencial, límites, índice interno con foco sin alterar hash, cronología jurídica con fuentes y grupos adaptados al móvil. Colores de sentido de voto neutrales existentes, no semáforo político. No se eliminan fuentes, controles ni contenido detallado. Prueba integral verifica las lecturas de todas las fichas del corte, móvil y navegación. Pendiente CI y despliegue; sin afirmar verificación jurídica exhaustiva.


Revisión complementaria: la primera CI 47534499081 superó 62 pruebas de navegador y auditó las 42 fichas con lectura individual. Se amplían otros dos actos de 29/09/2026 (notas oficiales 52453 y 52454), con cifras de propuestas de curso judicial y alcoholemia, no de legislación vigente. Se resaltan diez magnitudes con su contexto; se añaden hitos jurídicos posteriores de Formentera y entradas en vigor de eutanasia. Se contempla una lectura rápida genérica explícitamente pendiente de revisión para nuevas incorporaciones, para que las futuras actualizaciones no queden bloqueadas por exigir una nota editorial previa. Prueba de diagnóstico por ficha y de resultados, sin exigir que el catálogo futuro tenga exactamente 42 actos. Pendiente nueva CI y publicación.

## Navegación principal (2026-12-05)

Implementación de barra fija inferior de cuatro destinos existentes, con estado activo, claro/oscuro, reflujo, retorno al listado filtrado y contador semanal en portada. Se eliminan los tres accesos redundantes de la lista. Prueba Playwright específica añadida en `tests/e2e/navigation.spec.ts` y selectores de pruebas existentes adaptados. Validación de tipos, pruebas y despliegue pendientes del workflow de GitHub; no se ha ejecutado un navegador local en esta sesión.

La ejecución [47536193115](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47536193115) superó 183 pruebas unitarias/integración, lint y tipos; detuvo el despliegue porque el contador elevaba el JavaScript inicial a 126,39 kB gzip (límite 115 kB). Se separa el contador en un módulo de carga diferida y se mantiene el presupuesto. Pendiente comprobar la nueva ejecución y los recorridos de navegador.

La ejecución [47536454021](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47536454021) publicó y verificó la revisión `0f6ab8a` con 183 pruebas unitarias/integración, 63 de navegador y 97.916 bytes de JavaScript inicial gzip. El usuario solicita fijar también la cabecera y eliminar los enlaces de regreso de las secciones: se aplica sticky con compensación de altura, se sustituyen los retornos de las fichas y vistas principales por los destinos existentes de la barra y se adaptan los recorridos. Pendiente verificar la nueva ejecución y publicación, y Android físico.

## Corrección de devoluciones de proyectos (2026-12-05)

El despliegue [47537123520](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47537123520) confirmó cabecera fija y navegación con 183 pruebas unitarias/integración y 64 de navegador. Se distingue ahora resultado formal de devolución y consecuencia del proyecto en la clasificación pública. Casos cotejados con el Congreso: jornada de 37,5 horas (10/09/2025, expediente 121/000058, nota 49536) y violencia vicaria (30/09/2026, 121/000106, nota 52420). Añadida prueba del catálogo completo y del filtro. Pendiente comprobar CI y despliegue; no supone un nuevo cotejo jurídico integral de cada norma.

La ejecución [47539099702](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47539099702) confirmó la auditoría de las 42 fichas: exactamente dos devoluciones, jornada (rechazado) y violencia vicaria (tramitación). Una prueba de cautela documental falló; se conserva explícitamente la incertidumbre sobre el efecto jurídico concreto si no existe iniciativa o hecho editorial acreditado, sin negar la consecuencia procedimental conocida. Pendiente nueva validación.

La ejecución 47539181083 superó las pruebas unitarias, compilación y presupuesto de tamaño (98.025 bytes gzip); 63 de 65 recorridos E2E pasaron. Detectados dos fallos: nombre accesible ambiguo del filtro Resultado y falta de autorización explícita de la URL oficial del Reglamento. Se corrigen ambos sin relajar los controles generales de fuentes y se añade prueba unitaria de esa URL. Pendiente nueva CI.

## Portada editorial (2026-12-05)

La corrección de devoluciones quedó publicada y verificada en [47539801410](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47539801410), 185 pruebas unitarias/integración, 65 de navegador, 42 fichas auditadas y 98.023 bytes gzip iniciales. Nuevo encargo aprobado: portada editorial centrada en «Lo que votan. Lo que te afecta.», degradado en ambos temas, silueta SVG local, h1 funcional y métricas reales. Se conserva la cobertura parcial, el acceso a temas y la navegación fija. Añadida prueba Playwright de contraste, dimensiones, recuento y filtros; pendiente ejecución CI, despliegue y comprobación manual en dispositivo real. Sin nuevas dependencias ni cambios de datos.

Revisión de la prueba de portada: se corrige el doble escape de la expresión regular del contador para comprobar cifras reales y se conserva la comparación con el panel de cobertura. Las pruebas unitarias de 47541367382 habían superado su paso; pendiente nueva ejecución completa y publicación.

La ejecución [47541577943](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47541577943) pasó lint, tipos, datos, compilación, presupuesto de JavaScript (98.026 bytes gzip) y 65/66 recorridos. La nueva comprobación de altura de portada a 320 px falló (451,14 px frente al objetivo <400 px). Se compacta el encabezado móvil mediante espaciado, tamaño de SVG y redacción más breve, conservando la información y la exigencia de la prueba. Pendiente comprobar nueva CI y publicación.

La ejecución [47541851000](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47541851000) confirma compilación y presupuesto (98.030 bytes gzip) y 65/66 E2E; la comprobación de altura a 320 px en claro ya pasa. El siguiente fallo, contraste oscuro tinta/fondo (3,374 frente a 4,5), coincide con interpretar el blanco minificado `#fff` como rojo por el lector hexadecimal de la prueba, que solo admitía seis dígitos. Se normalizan formatos CSS de tres y seis dígitos, se rechazan entradas inválidas y se añade regresión con contraste blanco/negro 21:1 y equivalencia de ambos formatos. No se modifican los colores, el umbral AA ni el límite de altura. Pendiente repetir CI y verificar publicación.

La ejecución [47542127290](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47542127290), intento 2, supera 185 pruebas unitarias/integración y 67 de navegador, incluida la matriz de portada, y audita 42 fichas. Compilación y presupuesto de JavaScript correctos (98.030 bytes gzip). Pages impide el despliegue porque encuentra dos artefactos llamados `github-pages` del mismo flujo reintentado. Se identifica el artefacto por intento de preparación y se transmite su nombre exacto a deploy mediante outputs, para que incluso un reintento solo del despliegue use el paquete validado. Sin modificar pruebas, permisos ni datos. Pendiente verificar nuevo flujo y HTTPS.

## Cabecera de utilidades y origen del proyecto (2026-12-05)

La portada editorial quedó publicada y verificada por HTTPS en [47543408372](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47543408372), con 185 pruebas unitarias/integración, 67 de navegador, 42 fichas auditadas y 98.030 bytes gzip iniciales. Por encargo del usuario se incorpora buscador global, menú informativo, apariencia automática, consulta de fechas documentales, compartir, instalación compatible, indicador de desplazamiento en fichas y autoría pública expresamente aprobada. Se amplía el índice de búsqueda con referencias jurídicas, artículos, leyes, temas e identificadores de iniciativas. Se recuperan las rutas informativas con contenido ajustado al alcance del Congreso, sin introducir votaciones del Senado. Añadidos recorridos Playwright de las nuevas utilidades. Pendiente comprobar CI, publicación y Android físico. Sin cambios en datos ni dependencias.

La ejecución [47545148524](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47545148524) supera las pruebas unitarias, lint, tipos, datos, compilación y presupuesto de JavaScript (101.116 bytes gzip); 70/71 pruebas de navegador pasan y se auditan las 42 fichas. La única prueba fallida exigía tres enlaces de cabecera/pie y que las rutas metodología y fuentes siguieran retiradas. Se actualiza a la nueva especificación autorizada: las cuatro secciones realmente retiradas siguen inaccesibles y sin enlaces; las tres vistas informativas aprobadas deben abrirse por URL directa y la navegación principal conserva exactamente cuatro enlaces. Se mantienen los recorridos nuevos de cabecera. Pendiente nueva CI y HTTPS.


## Auditoría responsive integral (2026-12-05)

Revisión estática sobre `6d37ea8e`, cuyo despliegue [47551154453](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47551154453) superó la validación y HTTPS. Se prepara ajuste de zonas seguras, reserva inferior según altura real y barras compactas en paisaje, sin modificar datos ni rutas. La nueva matriz Playwright recorre portada, ficha y desplegables, comparación con grupos seleccionados, novedades, preferencias, avisos y páginas informativas, con ambos temas y seis tamaños. Pendiente ejecución de CI de esta rama, revisión visual y verificación física de Safari/iOS, Android/PWA y otros motores; no se da por aprobada la matriz antes de obtener los resultados.

La primera ejecución [47551856312](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47551856312) pasó 185/185 unitarias/integración, lint, tipos, datos, compilación y validación de Pages; 76/77 E2E, incluidas las 42 fichas. Falló exclusivamente la medición del pie de Novedades a 390 × 844 en oscuro. El historial editorial añade contenido asíncrono y la prueba desplazaba una sola vez antes de medir. En `fa51017` se espera el fin de carga y se repite el desplazamiento al medir, conservando el umbral original. Es una hipótesis de carrera de prueba, pendiente de confirmar con la siguiente CI completa. No se modifica la interfaz para ocultar el fallo. No integrar hasta CI verde.

La matriz responsive corregida se publicó en `88795b0`: [47552948544](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47552948544), 185/185 unitarias/integración, 77/77 E2E y HTTPS verificado.

## Márgenes de fichas y pulsación de tarjeta (2026-12-05)

El usuario detectó texto pegado a los bordes en móvil y solicitó apertura al tocar cualquier zona sin abrir al deslizar. El bloque `.vote-brief` conservaba el fondo y borde pero había perdido el relleno al cambiar su composición. Se restaura relleno de 0,9–1,4 rem y se refuerza el reflujo, los recuentos y los márgenes de los desplegables. La tarjeta conserva un enlace nativo al título y el botón de favoritos independiente; se añade acceso por pulsación en el resto de la superficie, se descarta desplazamiento de más de 8 px CSS, cancelación, arrastre y selección de texto. Pruebas nuevas: clic, teclado, favorito, deslizamiento táctil Chromium y márgenes de todas las fichas a 320/390 px con desplegables abiertos. Pendiente resultado de CI, autorización de publicación y prueba física. Sin cambios en datos ni dependencias.

Primera CI [47557969214](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47557969214): 185/185 unitarias, compilación y validación correctas; 80/81 E2E. Pasaron las dos auditorías de márgenes con desplegables abiertos y el deslizamiento táctil con toque posterior. Falló la apertura por clic de ratón en el margen tras arrastrar. En `a0f2890` se distingue la selección previa de texto de la selección creada por el gesto actual, posible causa del bloqueo del clic posterior; se mantiene la misma prueba y el umbral de movimiento. Pendiente confirmar hipótesis en nueva CI completa; no integrar antes de superarla.

La corrección de tarjetas se publicó en `c1c8eff`: [47558797905](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47558797905), 185/185 unitarias/integración, 81/81 E2E y HTTPS verificado. Pendiente dispositivo físico.

## Posición de la cobertura documental (2026-12-05)

Por petición del usuario, el desplegable «Cobertura y calidad de los datos» pasa de antes del explorador temático a después del cuadro completo de exploración, incluidos selector, filtros adicionales y casilla de explicación, fuera de dicho cuadro y antes del listado. Conserva su contenido, carga diferida y estado inicial cerrado. Se añade prueba de orden, apertura, cierre y ancho en 320, 390 y 1440 px. Pendiente CI y publicación.

La nueva ubicación de cobertura se publicó en `312345e`: [47560724235](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47560724235), CI previa 185/185 unitarias/integración y 82/82 E2E; despliegue y HTTPS correctos.

## Estilo editorial de enlaces de fichas (2026-12-05)

A petición del usuario, se retira el subrayado permanente de títulos de tarjetas, accesos documentales principales y enlaces de votaciones relacionadas. Los títulos conservan su enlace nativo y una pequeña flecha; las fuentes principales reutilizan DetailSourceLink con pictograma y flecha; los enlaces en texto corrido conservan el subrayado. Se mantiene el foco visible, los destinos, el área táctil y el comportamiento sin activación por arrastre. Se añade prueba de estilos, foco, navegación y ancho en 320, 390 y 1440 px, ambos temas. Pendiente CI, publicación y comprobación física.

Estilo editorial de fichas publicado en `f6d9721`: [47561676998](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47561676998), CI previa 185/185 unitarias/integración y 83/83 E2E; despliegue y HTTPS correctos.

## Tarjetas compartidas de Novedades y Votaciones (2026-12-05)

Se extrae `VoteCard` y su superficie de interacción a un componente común. Novedades usa la misma cuadrícula, título, tema, resultado, situación jurídica, recuento y favoritos; conserva tipo, fecha del hecho, descripción y fuentes específicas. Cuando el hecho no es una votación celebrada, se identifica expresamente la votación vinculada y su fecha y se atribuye el recuento a ella. Los desplegables y favoritos actúan independientemente del acceso a la ficha; los hechos sin enlace quedan estáticos. El resumen semanal conserva su formato compacto. Se añaden pruebas de equivalencia visual, interacción y reflujo en 320, 390 y 1440 px. Pendiente CI, publicación y revisión física.


## 2026-12-05 · Novedades, rediseño fase 1 (propuesta sin publicar)

- Separación de actualidad y archivo editorial, con periodos de 7/30/90 días, recuentos filtrables y sin repetir titulares en el resumen.
- Fichas con el título antes del contexto; se conserva el recuento en votaciones recientes y se evita atribuirlo a hitos del BOE o correcciones. Metodología plegable, estado vacío y aviso de datos parciales.
- Conserva catálogo, fuentes, navegación, gestos y enlaces antiguos. Pruebas Playwright actualizadas para siete anchos y ambos temas; ejecución en GitHub Actions y aprobación de publicación pendientes.

La rama `review/novedades-fase-1` contiene la propuesta; no se ha integrado en main ni desplegado. El entorno del asistente no permite clonar el repositorio ni ejecutar npm con sus dependencias. El workflow de verificación de PR es la comprobación pendiente; no se declara superada.

## 2026-12-05 · Novedades, fase 2 (propuesta)

- Síntesis ciudadana reutilizada de la ficha detallada: propuesta, colectivos, consecuencia de la votación y cautelas de alcance. Los hitos legales se etiquetan por su hecho específico y muestran contexto de la medida solo con respaldo documental, sin atribuirles la consecuencia de otra votación. Archivo y correcciones se mantienen como hechos editoriales.
- Fuentes del hecho y del contexto diferenciadas, textos sin truncado y pruebas de regresión de rechazo, hitos y cobertura pendiente. Sin nuevas afirmaciones jurídicas ni modificación del catálogo. Pruebas y publicación pendientes de comprobación y autorización.

Rama de revisión `review/novedades-fase-2`. Reutiliza el contenido documentado existente; no constituye un nuevo cotejo jurídico ficha por ficha. El despliegue de la fase 1 se verificó en https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47565522360. La fase 2 se valida mediante CI de PR; no se declara superada antes del resultado.

## 2026-12-05 · Novedades, fase 3 (revisión)

- Búsqueda sin tildes y por todos los términos; filtros combinables de tema, tipo, periodo y temas seguidos. Recuentos de la sección sobre resultados filtrados y contador general semanal independiente, compartido desde App. Selectores nativos etiquetados, cronología por fecha real y carga progresiva; los enlaces antiguos de página se interpretan como número de bloques visibles.
- Retorno con filtros y posición local de sesión; compartir el hecho por su identificador y fecha, con API nativa o copia de enlace. Los enlaces no contienen preferencias. Mi espacio enlaza a las novedades de temas seguidos. Sin nuevos datos, dependencias ni servicios externos.
- Se añaden pruebas unitarias y de navegador. Pendientes CI y autorización de publicación. Fase 2 publicada y verificada por HTTPS en la ejecución 47567721256.

La primera CI de fase 3 (47569030451) superó 194 pruebas unitarias/de integración, lint, tipos, datos y compilación, pero el artefacto excedió el presupuesto de 115 kB gzip de JavaScript inicial. La revisión difiere la importación del constructor de novedades y del historial, manteniendo el límite sin modificarlo. Verificar de nuevo el artefacto y la suite de navegador antes de fusionar.

La CI 47569545733 confirmó 194 pruebas unitarias/de integración y el presupuesto inicial (102247 bytes gzip), con 88/93 pruebas de navegador. Se corrigen etiquetas accesibles explícitas, el argumento numérico de la comprobación de desplazamiento y la reutilización persistente del historial inmutable con validación en cada lectura; caché limitada y descartada ante fallo. Pendiente nueva CI.

La revisión 5730835 superó CI 47570056837 y memoria 47570056823. Se reconcilia con main 1c5376f, que reordena la navegación y ajusta Más filtros en Votaciones, conservando ambas modificaciones y sus pruebas. Validar la integración antes de publicar.

## 2026-12-05 · Novedades, fase 4 (revisión)

- Distribución diaria de los 40 trabajos del Congreso: 16 para el año vigente, 15 para años anteriores (desde 2025 hasta 2020 en 2026, rotación por año), 9 para catálogos y documentación. Las cuotas son preferencias de selección: se presta capacidad no utilizada a otros bloques. El año vigente cambia automáticamente en enero; el año anterior pasa al histórico. Se conserva el registro y sus puntos de control, el límite de llamadas, el ámbito desde 2020, la exclusión del Senado de la adquisición parlamentaria pública y el horario existente. No se aumenta la cuota de IA ni se automatiza la validación jurídica humana. El flujo semanal sigue preparando borradores, no leyes verificadas.
- Informe opcional compatible con cortes anteriores: trabajos distintos intentados, recuperados, con error y pendientes por bloque en el último día registrado. La fecha de consulta no implica éxito ni cobertura completa. La sección Novedades muestra fuentes, últimas fechas y horario programado, bajo demanda.
- Cronología relacionada bajo demanda por vínculos documentados y claves de normas; al consolidar un mismo hito se conservan todos los votos relacionados sin cambiar su identificador compartible. Se distingue fecha del hecho, incorporación, consulta y revisión cuando constan; no se fabrican hitos ni se promete exhaustividad del historial. Indicadores de explicación separados de la evidencia del hecho.
- Pendientes CI y publicación autorizada. Fase 3 publicada y verificada por HTTPS en la ejecución 47571967634. La primera ejecución real del nuevo reparto requiere comprobar el informe tras activar la revisión en main; los ensayos de PR no consultan fuentes reales ni escriben en el registro público.

La CI 47573590652 superó 198 de 199 pruebas. El ensayo simulado del reparto diario agotó los cinco segundos al esperar los intervalos reales de recuperación HTTP 503; se utiliza ahora un reloj virtual que conserva la semántica de espera sin retrasar la prueba. No se modifican las pausas de producción ni las aserciones. Pendiente nueva CI.

## 2026-12-05 · Desglose de votos visible en la ficha (revisión)

- Se elimina el desplegable «Ver votos por grupo». El componente `CongressGroups` aparece directamente debajo del resultado general, antes de los accesos documentales. Mantiene el diseño de tabla en escritorio y tarjetas en móvil, cifras, barras, fuentes y el mensaje explícito cuando no hay desglose. «Ver detalles» conserva su comportamiento. Se ajusta la impresión para permitir que la tabla larga pagine por filas.
- Se actualizan las pruebas de todas las fichas, orden de lectura, teclado, recarga sin conexión y adaptación a dispositivos. No se modifican votos ni datos. Pendiente CI y autorización de publicación.

## 2026-12-05 · Apariencia activa y simplificación de filtros (revisión)

- El botón de cabecera muestra sol en claro y luna en oscuro, incluso cuando se sigue el sistema. Conserva el nombre accesible estable «Modo oscuro», `aria-pressed` y un título que indica el estado y la acción. No cambia la persistencia ni el menú de apariencia.
- Se retira el selector Legislatura de Más filtros. Asunto a ancho completo; año y grupo en la primera fila, resultado y situación jurídica en la segunda, dos columnas iguales desde 576 px y una en móvil estrecho. Los enlaces y búsquedas antiguas con legislatura conservan su semántica y muestran un aviso con acción explícita para eliminar ese criterio sin perder los demás; no se ofrecen nuevas selecciones de legislatura. Sin cambio en el registro ni la identidad parlamentaria.
- Pruebas de iconos, cambios de sistema, persistencia, compatibilidad de rutas antiguas y retícula en seis perfiles. Desglose visible de la ficha publicado y verificado por HTTPS en la ejecución 47575813722. Pendientes CI y autorización de publicación de estos dos ajustes.

## 2026-12-05 · Simplificación de Más filtros (revisión)

- Votaciones conserva Tema como selector principal y solo Asunto o expediente, Año, Resultado y Situación jurídica como criterios adicionales. Se eliminan los selectores de grupo y la casilla de explicación; Situación jurídica ocupa una fila completa. No se restringe por documentación o grupo en nuevas búsquedas, ni se cambian datos, indicadores documentales, fichas o Comparar.
- Por compatibilidad, enlaces y preferencias anteriores con legislatura, grupo o explicación conservan su semántica. Cada criterio retirado activo aparece explícitamente en Más filtros con acción de eliminación individual. No se alteran silenciosamente las búsquedas guardadas. Se actualizan recorridos de enlaces antiguos, reflujo en seis perfiles y ausencia de controles retirados. Pendientes CI y autorización de publicación. La revisión de icono de apariencia y legislatura anterior quedó publicada en 47578907393.

La CI 47579789542 superó las 199 pruebas unitarias/de integración, lint, tipos, datos, compilación y presupuesto de arranque (102648 bytes gzip), y 91/97 de navegador, incluidas las 42 fichas. Los seis recorridos de adaptación agotaron su tiempo al buscar mediante etiqueta exacta el selector genérico de año, cuya etiqueta implícita incorpora opciones en la consulta de Playwright. Se añade `aria-label` explícito al componente FilterSelect, y se verifica el selector mediante rol y nombre exacto con espera acotada; se conservan todas las comprobaciones geométricas y de navegación. Pendiente nueva CI antes de publicar.

## 2026-12-06 · Lenguaje ciudadano en Cobertura y calidad de los datos (revisión)

- Se reorganizan todos los textos del desplegable de Votaciones en cinco bloques: qué puedes consultar, qué queda fuera y por qué, cuándo se revisó la información, búsqueda de información en el Congreso y revisión del BOE. Etiquetas y avisos explican la diferencia entre localizar, obtener datos y verificar un cambio de derechos. Las cifras no cambian. Las consultas pendientes no equivalen a votaciones faltantes; latestResolved es la fecha más reciente con adquisición resuelta (incluye días sin edición), no la verificación jurídica de todos los días previos. Se mantiene la carga bajo demanda y la alternativa de reconsulta ante un fallo. Sin cambios en datos, automatización ni otras secciones.
- Se actualizan recorridos de texto, reflujo y error/reintento. Pendiente CI y autorización de publicación. La simplificación de filtros fue publicada con HTTPS en 47581467111; esta revisión parte de main 37bf20a, que ya incorpora el nuevo logo parlamentario.

## Simplificación de fichas — preparación 2026-12-06

Propuesta autorizada para implementar y probar en rama, NO PUBLICAR: [política común](FICHA_POLICY.md). Mantener las 48 identidades y datos; adaptar plantilla, cola de revisiones, recolectores y pruebas. Verificación pendiente de CI de la PR; no afirmar despliegue.

PR 51: CI inicial 47672861400 correcta; 47672861413 pasó 222 unitarias/integración, lint, tipos, datos y build Pages, 104/106 E2E (48 fichas recorridas); dos regresiones identificadas. Se prepara corrección de advertencia duplicada y cronología vacía, excepción para adquisición reciente, pruebas de novedades y descansos semanales. Nueva CI pendiente, no integrar ni publicar.

Seguimiento PR 51: memoria 47674671902 correcta; 225/227 unitarias/integración en 47674671945, incluidas las excepciones de adquisición de novedades y el caso de complementos opcionales. Se corrigen los dos escenarios semanales incompatibles con fechas de descanso y se prueba la reentrada exacta. Pendiente CI completa del nuevo head. Sin publicación.

PR 51: 227/227 unitarias/integración superadas. Se corrige el tipo del mock semanal (pendingBoe obligatorio), único error TS2322 detectado. Pendiente compilación y navegador en la nueva revisión. Sin publicación.

PR 51: controles completos superados en 822a67ee768a3ca931d95a818303040c65bda30b (227 unitarias/integración, 106 navegador, 48 fichas recorridas; ejecuciones 47675404092 y 47675404047). Código validado, no publicado. El commit documental de cierre requiere comprobar su CI antes de autorización; registrar ese último resultado en la conversación de la PR para evitar recursión de commits de memoria. No se certifica con estas pruebas el contenido jurídico completo ni la ejecución real de futuras actualizaciones programadas.

## PR 51 — publicada y verificada (2026-12-06, 18:24 Madrid)

Head autorizado c11bcf3e133e89385be4d874f4de46328f2b92f4, integrado y servido por HTTPS como 2bf54048e3ee10ce27bb06cbbe49689abb471bb3. [Despliegue 47678456802](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47678456802): 227 unitarias/integración, 106 Playwright, 48/48 fichas leídas, revisión pública exacta, manifiestos, integridad parlamentaria, PWA y redirección correctos. Memoria del merge 47678456834 correcta. Se mantienen los datos históricos y la separación de tareas esenciales y complementarias. El cron de adquisición no se ejecutó en este despliegue; queda por comprobar su próxima ejecución real. Acceso directo desde el chat no disponible; HTTPS verificado por Actions. Autorización consumida. No publicar otra vez.

## Optimización de rendimiento 1–2 — publicada y verificada (2026-12-06, 23:58 Madrid)

[Informe de cambios, mediciones y publicación](PERFORMANCE_PHASES_1_2.md). PR 54 integrada con autorización expresa, revisión pública `97d7d7c83eac49e38d17933dd0c0080a2a178393`, [despliegue 47713072474](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47713072474) correcto: 235 Vitest, 110 Playwright, 48/48 fichas y HTTPS exacto. Cotejo nominal previo 40 actos, 13.982 registros; 120→40 peticiones y -21,4% de tiempo con caché caliente. Próximo control: cron productivo real, no ejecutado aquí. Fases 3–7 sin implementar. Autorización consumida.

## Novedades prioriza las últimas votaciones — preparación 2026-12-07

Cambios de interfaz únicamente: [orden de secciones y compatibilidad](DESIGN_SYSTEM.md#2026-12-07--votaciones-recientes-primero-en-novedades). Verificar fechas reales, ventana vacía y enlaces existentes con [los recorridos de Novedades](../tests/e2e/news.spec.ts). No altera las fichas ni la adquisición de Congreso y BOE. Sin integrar ni desplegar hasta autorización.

Verificado localmente: 237 pruebas unitarias/de integración, compilación y validación de Pages, y memoria del repositorio. La vista móvil de 390 px verifica que las fichas anteriores al intervalo llevan fecha real y no se etiquetan como votaciones recientes.

## Comparar: lectura directa de las votaciones — 2026-12-07

Se da prioridad a cómo votó cada grupo en cada acto. Filtros, recuentos y resumen se pliegan; el filtro de discrepancias conserva la misma base de comparación antes y después de activarse. Véanse [el diseño](DESIGN_SYSTEM.md) y [las pruebas de navegador](../tests/e2e/group-comparison.spec.ts). Publicación autorizada tras verificar la aplicación y la memoria.

## Buscar, entender y seguir votaciones — 2026-12-07

El buscador y el listado entienden expresiones habituales como «alquiler», «paro» y «37,5 horas» y distinguen la ausencia de coincidencias del efecto de los filtros. Todas las tarjetas y fichas del catálogo ofrecen «Efecto documentado» sin confundir la decisión del Congreso con la entrada en vigor. El seguimiento local usa expedientes acreditados o la votación exacta; las novedades solo enlazan hechos documentados posteriores, sin agrupar por tema ni inferir el orden de actos celebrados el mismo día. No se altera la adquisición ni los datos originales.

Pruebas: [búsqueda ciudadana](../tests/e2e/vote-search.spec.ts), [recorrido completo del catálogo](../tests/e2e/readable-sources.spec.ts) y [seguimiento local](../tests/e2e/personal.spec.ts). Verificar la revisión pública por HTTPS después de integrar estas tres mejoras.

## Auditoría multidispositivo ampliada — publicada 2026-12-07

[Plan y evidencia](RESPONSIVE_AUDIT.md). PR 64, matriz de tres motores y texto ampliado sobre main reconciliado tras PR 63. Correcciones verificadas: 180/180 escenarios de tres motores, 248 Vitest y 129 Playwright, 48 fichas. Publicación autorizada y verificada por HTTPS en la revisión ca9d95a43a90ecc78983f02df90eeade995e47bb. Evidencias y límites en [el informe](RESPONSIVE_AUDIT.md).

## Correcciones derivadas de la revisión pública — 2026-12-07

Se corrigen etiquetas y textos que podían confundir el efecto de los votos con la vigencia de una norma, el estado de Fuentes cuando no hay datos y la navegación del comparador. No se convierte la falta de datos en ausencia de actividad, una adscripción desconocida en grupo ni la toma en consideración en aprobación definitiva. Se conservan las preferencias y se priorizan las secciones pobladas en Mi espacio. Véase [el relevo](SESSION_HANDOFF.md#correcciones-de-la-revisión-pública--2026-12-07).

## Novedades: cronología sin filtros y fichas vistas (2026-12-07)

La vista general mezcla los tipos documentales en orden inverso de fecha, conserva el rango y deja el estado de fuentes dentro de actividad. Las rutas antiguas y los enlaces a un hecho conservan su alcance. El distintivo «Ya vista» usa visitas y marcado explícito registrados localmente, sin inferir visitas del catálogo inicial. Ver [diseño](DESIGN_SYSTEM.md#2026-12-07--cronología-de-novedades) y [recorrido](../tests/e2e/news.spec.ts).

## ID 15 · Novedades sin consultar — 2026-12-07

[PR 77](https://github.com/ivirocker/observatorio-de-derechos/pull/77) separada de otras mejoras, implementación `c3e1e7ee9c219299a29e2b1871cb7cbd516ec808`. [Alcance, decisión local y pruebas](ID15_NOVEDADES.md); [registro de 40 IDs](IMPROVEMENTS_CONTROL.json). Mantiene las 48 fichas de partida, el diseño de Novedades, enlaces y adquisición. Sin cuentas ni cambios del Auditor. Consulta el head de entrega y sus comprobaciones en la PR. No integrar, publicar ni desplegar sin autorización expresa posterior del head exacto.

## Otros cambios en filas compactas (2026-12-08)

Las incorporaciones históricas sustituyen las tarjetas por filas con título y dos fechas, sin repetirlas en la descripción. «Otros cambios» sigue plegado inicialmente, con enlace directo si hay elementos en el periodo. Los hitos legales van primero, las correcciones conservan el cambio acreditado y ambos mantienen fuentes oficiales. Sin cambios en datos, navegación general ni adquisición.

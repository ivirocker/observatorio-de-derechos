# Estado del proyecto

**Actualizado el 2026-12-03.**

| Fase | Estado | Evidencia |
| --- | --- | --- |
| F0 | Completada localmente | Estructura, catálogo y reglas versionados. En Windows con PowerShell, pasó [`python .github/workflows/check_memory.py`](../README.md#comprobar-la-memoria) y se comprobó la ruta de recuperación desde un clon nuevo. |
| F1 | Historial sincronizado y clon verificado | Falta validar en GitHub Actions. Véanse el [informe de migración](../GITHUB_MIGRATION_REPORT.md) y [KI-001](KNOWN_ISSUES.md). |
| F2 | Completada localmente | [Encargo 004](../prompts/004-definicion-observatorio-de-derechos.md) archivado. Requisitos, contrato de datos y automatización enlazados con sus fases de aceptación. Verificación de trazabilidad y del validador de memoria en Windows con PowerShell. |
| F3 | Completada localmente | React, TypeScript estricto y Vite. Catálogo y ficha del artículo 49 con corte JSON y fuentes oficiales. Lint, tipos, compilación local y de Pages, 7 pruebas de Vitest y 3 recorridos Playwright verificados en Windows con PowerShell. |
| F4 | En curso | Modelo v2, conectores y [reconstrucción incremental](HISTORICAL_BACKFILL.md) comprobados. El [corte vigente](../public/data/manifest.json) contiene fichas de 2020 a 2026 e indicadores públicos. Continúa la revisión jurídica, parlamentaria y territorial de [KI-002](KNOWN_ISSUES.md). |
| F5 | Diez vistas verificadas en Chromium | [Sistema de diseño](DESIGN_SYSTEM.md), filtros reproducibles, evaluación por colectivo y consulta de actividad parlamentaria. Siguen abiertos la ampliación de fuentes, el canal público de errores, el asistente y el seguimiento previstos en la [hoja de ruta](ROADMAP.md). |
| F6 | En verificación | [Adquisición semanal](UPDATE_PIPELINE.md) y tablón comprobados localmente. La implementación conserva el corte jurídico y permite emitir un commit por adquisición válida. |
| F7 | Pendiente de activación | Publicación, cuota, permisos y canal real según [informe](../GITHUB_MIGRATION_REPORT.md) y [problemas abiertos](KNOWN_ISSUES.md). |
| F8 | Adicional | PWA tras la aplicación base. |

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

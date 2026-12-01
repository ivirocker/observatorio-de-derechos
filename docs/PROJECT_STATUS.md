# Estado del proyecto

**Actualizado el 2026-12-01.**

| Fase | Estado | Evidencia |
| --- | --- | --- |
| F0 | Completada localmente | Estructura, catálogo y reglas versionados. En Windows con PowerShell, pasó [`python .github/workflows/check_memory.py`](../README.md#comprobar-la-memoria) y se comprobó la ruta de recuperación desde un clon nuevo. |
| F1 | Pendiente de autorización | [KI-001](KNOWN_ISSUES.md). |
| F2 | Completada localmente | [Encargo 004](../prompts/004-definicion-observatorio-de-derechos.md) archivado. Requisitos, contrato de datos y automatización enlazados con sus fases de aceptación. Verificación de trazabilidad y del validador de memoria en Windows con PowerShell. |
| F3 | Completada localmente | React, TypeScript estricto y Vite. Catálogo y ficha del artículo 49 con corte JSON y fuentes oficiales. Lint, tipos, compilación local y de Pages, 7 pruebas de Vitest y 3 recorridos Playwright verificados en Windows con PowerShell. |
| F4 | Planificada | Preparación del catálogo histórico. Véase [KI-002](KNOWN_ISSUES.md). |
| F5 | Planificada | Flujos del producto y validación funcional. |
| F6 | Planificada | Actualización y artefacto verificables localmente. |
| F7 | Pendiente de implementación y autorización | Publicación, cuota, permisos y canal real según [problemas abiertos](KNOWN_ISSUES.md). |
| F8 | Adicional | PWA tras la aplicación base. |

La F0 incluye también el [catálogo de skills](SKILLS.md). Quedaron instaladas siete skills de terceros y dos propias. Codex detectó el catálogo y su validador comprobó los metadatos de las skills. El procedimiento jurídico se contrastó con el caso de la reforma del artículo 49 recogido en [fuentes](SOURCES.md). Las pruebas sobre una PR real dependen del acceso remoto autorizado.

La F3 usa el corte piloto `2026-12-01.1`. Se verificó el sumario real del 17 de febrero de 2024 y su referencia BOE-A-2024-3099. Las pruebas de navegador cubrieron búsqueda, ficha y recarga directa, tema y ancho móvil, y recuperación tras un fallo del catálogo. La comprobación y la vista previa se reproducen con los [comandos del README](../README.md). El [relevo](SESSION_HANDOFF.md) marca el próximo alcance.

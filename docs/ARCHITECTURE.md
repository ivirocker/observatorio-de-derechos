# Arquitectura del proyecto

## Memoria y lectura

El sistema utiliza un repositorio Git con texto versionado. Un agente abre el árbol de un commit y recorre las referencias de [AGENTS.md](../AGENTS.md) según su tarea. Cada documento conserva su propio ámbito. El historial de Git permite recuperar estados anteriores y determinar en qué revisión cambió un hecho.

## Ejecución y colaboración

La rama de referencia es `main`, alojada en GitHub conforme al [informe de migración](../GITHUB_MIGRATION_REPORT.md). Los clones permiten trabajar, revisar y abrir solicitudes de incorporación. La distribución y la actualización programada se preparan en Actions en el entorno autorizado.

El [validador](../.github/workflows/check_memory.py) comprueba archivos obligatorios, destinos de enlaces Markdown en línea, numeración de prompts, archivos ignorados incorporados al índice y algunos formatos de credenciales. Usa la biblioteca estándar de Python. El [workflow](../.github/workflows/check-memory.yml) se ejecuta en solicitudes de incorporación y en cambios de `main`. Su permiso sobre el contenido es de lectura.

## Aplicación estática

La base F3 usa React, Vite y [TypeScript en modo estricto](https://www.typescriptlang.org/tsconfig/strict.html) con `compilerOptions.strict` en `true`. La comprobación de tipos se ejecuta por separado. Los JSON versionados en Git constituyen el conjunto público. El mismo artefacto estático se comprueba localmente bajo la ruta de Pages. La actualización semanal posterior se rige por la [especificación de automatización](UPDATE_PIPELINE.md).

| Responsabilidad | Límite |
| --- | --- |
| Interfaz | Presenta resultados y estados, recoge entradas y llama a los casos de uso. Aplica una jerarquía editorial que prioriza artículo, fecha, fuente y estado de verificación. |
| Lógica de negocio | Aplica las reglas y cálculos del dominio y coordina los casos de uso. |
| Datos | Lee el manifiesto y los JSON del mismo corte, adapta su formato y conserva su procedencia según el [contrato](DATA_SPEC.md). |
| Análisis jurídico | Asocia afirmaciones con su evidencia y fechas. Implementa la clasificación y separa hechos, interpretaciones y pendientes. |
| Servicios externos | Encapsulan fuentes oficiales, Workers AI y, cuando se autorice, la recepción de errores. Configuración privilegiada y credenciales se resuelven fuera del navegador. |

Centraliza cada cálculo y validación en el módulo responsable. Reutiliza las funciones, tipos y esquemas existentes. La comprobación de formato en una frontera complementa la validación del dominio, y las dos consumen reglas compartidas cuando representan la misma condición.

### Navegación, datos y procesos

- La navegación pública abre la lista y las fichas de votación del Congreso. Los enlaces históricos de cambios e iniciativas abren la lista vinculada. La base de Vite y los fragmentos de URL permiten abrir y recargar fichas y filtros bajo el subdirectorio de Pages. La preferencia de tema se guarda en el navegador.
- La compilación de Pages incluye favicon e identidad editorial, metadatos de portada y una página `404.html` con enlaces al prefijo público. El sitemap contiene la portada canónica. Las fichas y los filtros se comparten dentro del fragmento del navegador y quedan fuera del sitemap. El [manual](OPERATIONS.md#comprobar-el-artefacto-de-publicación) describe la comprobación.
- El navegador valida el catálogo normativo y el inventario parlamentario en paralelo. [La selección compartida de votaciones](../src/data/congress-votes.ts) alimenta el buscador y las fichas. El código de detalle y el historial de correcciones se cargan cuando se consultan.
- La actualización se ejecuta en tareas de duración acotada. Workers AI apoya el trabajo editorial sujeto a disponibilidad y cuota. Mantén separados el registro operativo depurado, las propuestas pendientes y el JSON distribuido. Guarda la historia del conjunto en Git.
- Vitest comprueba unidades e integración y Playwright prueba la navegación sobre el artefacto de Pages. La [PWA](PWA.md) versiona los recursos esenciales por compilación. IndexedDB conserva un corte normativo completo validado y reaprovecha fragmentos por huella. El inventario parlamentario guarda una copia validada con caducidad en el almacenamiento local. Los datos quedan fuera de la caché del Service Worker.

### Módulos

| Módulo | Responsabilidad actual |
| --- | --- |
| `src/components/`, `src/pages/` y `src/design-system/` | Vistas públicas y [sistema de diseño](DESIGN_SYSTEM.md) con tipografía local, modo claro y oscuro y adaptación móvil. |
| `src/navigation/` | Navegación por fragmentos, apta para acceso directo y recarga en alojamiento estático. |
| `public/data/` y `src/data/` | Manifiesto y cortes versionados, con entidades compartidas, cambios por año e historial. El adaptador de navegador lee el corte declarado. Las vistas reutilizan filtros, recuentos e hitos derivados del mismo corte. |
| `shared/model/`, `shared/analysis/` y `shared/validation/` | Esquemas ejecutables de los que se derivan los tipos, clasificación de efectos acreditados y validación de fechas, referencias, deduplicación y evidencia. |
| `shared/data/` y `automation/validation/` | Proyección de los dos formatos a la interfaz y comprobación del linaje y del inventario de datos antes de compilar o desplegar. |
| `automation/sources/` y `automation/legislation/` | Cliente de solo lectura para el sumario BOE y normalización de identificadores. No se incluyen en el artefacto público. |
| `automation/ai/` y `automation/cli.ts` | Comandos locales, validación de borradores y [lotes de Workers AI](WORKERS_AI.md) con reserva diaria. La ejecución autenticada y la programación dependen del entorno autorizado. |
| `automation/weekly/`, `public/data/weekly/` y `data/history/` | Adquisición semanal y trazabilidad versionada para las novedades. El inventario histórico depurado permanece en el repositorio para consulta editorial. |
| `config/`, `.github/workflows/` y `tests/` | Configuración de ruta compartida, comprobaciones de aplicación, flujo de Pages y pruebas de Vitest y Playwright. |

El frontend solo importa contratos y lógica puros de `shared/`. ESLint rechaza dependencias del frontend hacia la automatización. Vite expone como configuración propia únicamente el buzón editorial público, si cumple su formato. Las credenciales de [.env.example](../.env.example) se resuelven en procesos Node o Actions. React y React DOM son las dependencias de ejecución. Las demás dependencias corresponden a compilación, tipos, linting y pruebas.

La [metodología de análisis](ANALYSIS_METHOD.md) documenta el motor puro compartido entre la terminal y la proyección pública. Las razones de diseño se documentan en [decisiones](DECISIONS.md).

## Ampliación F11

El catálogo v2 mantiene sus puntos de entrada y archivos por año. El corte parlamentario se carga como suplemento por versión y se coteja con su manifiesto. Los puntos de control históricos quedan fuera del artefacto de Pages y la interfaz recibe recuentos compactos. Las rutas de iniciativa y votación usan los enlaces con fragmento de la aplicación existente.

El inventario del BOE reúne un archivo de jornadas ya resueltas y un punto de control incremental para fechas posteriores. El despliegue coteja el SHA de publicación y descarga el manifiesto y el corte parlamentario desde Pages para verificar su contenido.

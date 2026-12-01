# Arquitectura del proyecto

## Memoria y lectura

El sistema utiliza un repositorio Git con texto versionado. Un agente abre el árbol de un commit y recorre las referencias de [AGENTS.md](../AGENTS.md) según su tarea. Cada documento conserva su propio ámbito. El historial de Git permite recuperar estados anteriores y determinar en qué revisión cambió un hecho.

## Ejecución y colaboración

La rama inicial es `main`. GitHub puede alojar el mismo historial como remoto autorizado. Una solicitud de incorporación puede incluir su validación documental y la revisión de permisos antes de integrar los cambios.

El [validador](../.github/workflows/check_memory.py) comprueba archivos obligatorios, destinos de enlaces Markdown en línea, numeración de prompts, archivos ignorados incorporados al índice y algunos formatos de credenciales. Usa la biblioteca estándar de Python. El [workflow](../.github/workflows/check-memory.yml) se ejecuta en solicitudes de incorporación y en cambios de `main`. Su permiso sobre el contenido es de lectura.

## Aplicación estática

La aplicación se construirá con React, Vite y [TypeScript en modo estricto](https://www.typescriptlang.org/tsconfig/strict.html) con `compilerOptions.strict` en `true`. La comprobación de tipos se ejecutará de forma explícita. Los JSON validados y versionados en Git constituyen el conjunto público. Pages servirá el artefacto estático tras autorización. GitHub Actions ejecutará validaciones, actualización y despliegue según la [especificación de automatización](UPDATE_PIPELINE.md).

| Responsabilidad | Límite |
| --- | --- |
| Interfaz | Presenta resultados y estados, recoge entradas y llama a los casos de uso. Aplica una jerarquía editorial que prioriza artículo, fecha, fuente y estado de verificación. |
| Lógica de negocio | Aplica las reglas y cálculos del dominio y coordina los casos de uso. |
| Datos | Lee el manifiesto y los JSON del mismo corte, adapta su formato y conserva su procedencia según el [contrato](DATA_SPEC.md). |
| Análisis jurídico | Asocia afirmaciones con su evidencia y fechas. Implementa la clasificación y separa hechos, interpretaciones y pendientes. |
| Servicios externos | Encapsulan fuentes oficiales, Workers AI y, cuando se autorice, la recepción de errores. Configuración privilegiada y credenciales se resuelven fuera del navegador. |

Centraliza cada cálculo y validación en el módulo responsable. Reutiliza las funciones, tipos y esquemas existentes. La comprobación de formato en una frontera complementa la validación del dominio, y las dos consumen reglas compartidas cuando representan la misma condición.

### Navegación, datos y procesos

- Organiza la navegación alrededor del panel, el explorador histórico, las fichas, el radar, las novedades y la metodología. Para el alojamiento estático bajo un subdirectorio, usa la base de Vite correspondiente y enlaces internos por fragmento que puedan abrirse y recargarse directamente. Conserva los filtros reproducibles en la URL y las preferencias de tema y seguimiento en el navegador.
- Carga primero el manifiesto y los datos necesarios para la vista. Carga fichas y segmentos adicionales según se consulten. Genera índices derivados de la misma versión para búsqueda, estadísticas y cronología. La navegación ordinaria usa datos validados del artefacto.
- El asistente informativo consulta las fichas verificadas y cruza condiciones documentadas con elecciones temáticas. Resuelve la explicación con lógica y textos trazables en el navegador. Workers AI interviene en la actualización de datos como apoyo sujeto a disponibilidad y cuota.
- La actualización se ejecuta en tareas de duración acotada. Mantén separados el registro operativo depurado, las propuestas pendientes y el JSON distribuido. Guarda la historia del conjunto en Git. La interfaz de comunicación de errores usará el canal aprobado en [KI-004](KNOWN_ISSUES.md).
- Vitest comprobará unidades e integración, y Playwright la navegación. La PWA se añadirá después de validar la aplicación base. Consulta los [criterios de fase](ROADMAP.md).

Las razones de diseño se documentan en [decisiones](DECISIONS.md).

# Decisiones de arquitectura

## ADR-001 · Git como fuente de verdad

**Aceptada el 2026-12-01.**

**Contexto.** Los agentes deben poder retomar el proyecto sin acceso a conversaciones previas.

**Decisión.** Versionar documentos Markdown y prompts en Git y usar `AGENTS.md` como índice operativo. Conservar cada hecho en su documento de referencia.

**Justificación.** Los archivos de texto se pueden revisar, buscar y recuperar por commit en herramientas distintas. La lectura selectiva reduce el contexto que necesita cada tarea.

**Consecuencia.** La continuidad requiere que cada fase deje un relevo y que el commit incluya las referencias necesarias.

## ADR-002 · Verificación local y en GitHub

**Aceptada el 2026-12-01.**

**Contexto.** El sistema debe verificarse incluso con el acceso a GitHub pendiente.

**Decisión.** Usar Git y Python estándar para la comprobación y reutilizar el mismo comando en GitHub Actions. Preparar GitHub como remoto sujeto a autorización. La propuesta inicial de visibilidad es privada y queda por confirmar.

**Justificación.** Se puede recuperar y comprobar el repositorio con dos herramientas comunes. La comprobación compartida evita mantener dos implementaciones y el permiso de lectura basta para inspeccionar el contenido.

**Consecuencia.** Los resultados remotos dependen de la autorización y de las opciones de la cuenta. La revisión humana cubre la procedencia, la calidad de las decisiones y la presencia de datos que un patrón automático no reconoce.

## ADR-003 · Skills versionadas con el proyecto

**Aceptada el 2026-12-01.**

**Contexto.** Los agentes necesitan los mismos procedimientos en cada copia del repositorio y deben cargar solo los necesarios para su tarea.

**Decisión.** Instalar las skills en `.agents/skills/`, fijar las revisiones de terceros con sus licencias y usar descripciones específicas para orientar la activación. Resolver herramientas de ejecución según la tarea y la política de costes.

**Justificación.** Una copia versionada hace reproducible el catálogo y permite revisar cambios antes de incorporarlos. Las referencias locales evitan descargas repetidas y permiten recuperar instrucciones desde Git.

**Consecuencia.** Las actualizaciones de origen requieren una revisión deliberada. El [catálogo](SKILLS.md) conserva los criterios de activación, los requisitos de ejecución y las adaptaciones de cada procedencia.

## ADR-004 · Límites técnicos y aceptación funcional

**Aceptada el 2026-12-01.**

**Contexto.** El encargo de reglas permanentes fija estándares que se aplicarán antes de seleccionar una arquitectura detallada de producto.

**Decisión.** Desarrollar con TypeScript estricto y mantener los [límites de responsabilidad](ARCHITECTURE.md). Toda fase requiere evidencia de los [criterios de aceptación](ROADMAP.md) aplicables.

**Justificación.** Los contratos tipados y las reglas compartidas ayudan a evitar cálculos divergentes. La verificación desde el punto de entrada habitual comprueba resultados que el análisis de tipos y la compilación no cubren.

**Consecuencia.** Los futuros cambios conservan los contratos vigentes. Los cambios de arquitectura se justifican antes de incorporarlos y su aceptación incluye los recorridos afectados.

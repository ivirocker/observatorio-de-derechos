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

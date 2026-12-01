# Requisitos

| ID | Requisito confirmado | Criterio de aceptación |
| --- | --- | --- |
| MEM-001 | Mantener memoria persistente antes del desarrollo. | La estructura inicial solicitada está versionada. Un agente puede recuperar el contexto vigente y localizar el siguiente paso desde [AGENTS.md](../AGENTS.md). |
| MEM-002 | Conservar el origen de las instrucciones y el historial del proyecto. | Los encargos se archivan numerados y se pueden rastrear desde [fuentes](SOURCES.md). Las decisiones tienen justificación y las fases dejan un relevo en Git. |
| MEM-003 | Preparar el uso de GitHub sujeto a autorización. | La copia local funciona por sí sola. La gestión de acceso y publicación sigue las [reglas del proyecto](PROJECT_RULES.md). |
| DEV-001 | Mantener reglas permanentes de desarrollo y criterios verificables por fase. | [AGENTS.md](../AGENTS.md) remite a las reglas, los límites de [arquitectura](ARCHITECTURE.md), la [política de costes](COST_POLICY.md) y la [aceptación por fase](ROADMAP.md). El encargo está versionado y el validador de memoria pasa desde un clon nuevo. |

Los requisitos de memoria proceden del [encargo 001](../prompts/001-memoria-persistente.md). DEV-001 procede del [encargo 003](../prompts/003-reglas-permanentes-de-desarrollo.md). La especificación de producto está pendiente de definición.

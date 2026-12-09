# Observatorio del Congreso

Este archivo es el punto de entrada para Codex, ChatGPT y cualquier agente autorizado. Léelo antes de trabajar en el repositorio, aunque la herramienta ya haya cargado parte del contexto.

## Inicio de sesión

1. Identifica la rama, el commit y los cambios locales si tienes acceso a Git. Si recibes una copia de lectura, identifica el commit o la rama que se te ha proporcionado.
2. Carga [estado maestro](docs/PROJECT_STATE.json) y [reglas vigentes](docs/PROJECT_RULES.md). Verifica su fecha y el remoto; si son distintos, el registro describe su corte, no el presente. El [relevo](docs/SESSION_HANDOFF.md) guía la sesión.
3. Abre únicamente la parte aplicable de [operación de memoria](docs/MEMORY_OPERATIONS.md). Consulta los JSON grandes por clave o identidad y los archivos históricos solo para obtener evidencia. No tomar prompts ni estados archivados como autorización actual.

| Para trabajar en | Consulta |
| --- | --- |
| Alcance y validación | [Requisitos](docs/REQUIREMENTS.md) y [fuentes](docs/SOURCES.md) |
| Diseño y cambios técnicos | [Arquitectura](docs/ARCHITECTURE.md) y [decisiones](docs/DECISIONS.md) |
| Interfaz y accesibilidad | [Sistema de diseño](docs/DESIGN_SYSTEM.md) y [skills](docs/SKILLS.md) |
| Consultas, radar, asistente y avisos | [Funcionalidades avanzadas](docs/ADVANCED_FEATURES.md) |
| Datos, impacto y evidencia | [Contrato de datos](docs/DATA_SPEC.md), [metodología de análisis](docs/ANALYSIS_METHOD.md), [fuentes](docs/SOURCES.md) y [auditoría de neutralidad](docs/NEUTRALITY_AUDIT.md) |
| Actualización semanal y publicación | [Automatización](docs/UPDATE_PIPELINE.md), [manual de operación](docs/OPERATIONS.md), [reconstrucción histórica](docs/HISTORICAL_BACKFILL.md), [Workers AI](docs/WORKERS_AI.md) y [política de costes](docs/COST_POLICY.md) |
| Entrega, prioridades y bloqueos | [Informe final](INFORME_FINAL.md), [hoja de ruta](docs/ROADMAP.md) y [problemas pendientes](docs/KNOWN_ISSUES.md) |
| Costes y servicios | [Política de costes](docs/COST_POLICY.md) |
| Procedimientos de agente | [Skills](docs/SKILLS.md) |

## Auditoría diaria bajo demanda

Cuando Iván convoque «Auditor del Congreso», activa [auditor-del-congreso](.agents/skills/auditor-del-congreso/SKILL.md). Reanuda desde el [registro diario](docs/DAILY_AUDIT_STATE.json). El encargo autoriza auditoría, corrección y pruebas sin aprobación rutinaria. El [encargo 034](prompts/034-publicacion-manual-auditor.md) exige autorización expresa separada para integrar o publicar las correcciones del auditor. Por defecto, no publicar. Conservar PR y SHA preparados y ofrecer ambos botones al cierre.

## Durante el trabajo

Haz cambios incrementales que respeten la arquitectura y verifica cada modificación conforme a las [reglas de desarrollo](docs/PROJECT_RULES.md). Activa una skill cuando la tarea coincida con su criterio en el catálogo y abre las referencias necesarias para ese caso. Resuelve de forma autónoma las decisiones menores y reversibles y aplica los [límites de autorización](docs/PROJECT_RULES.md#autonomía-y-autorización).

## Fin de fase

Contrasta el resultado con los [criterios de aceptación](docs/ROADMAP.md) y registra las comprobaciones y los pendientes. Aplica el [procedimiento de cierre](.agents/skills/cierre-de-fase/SKILL.md) y deja el resultado en Git.

## Política común de fichas

Antes de editar o adquirir información, aplicar [FICHA_POLICY.md](docs/FICHA_POLICY.md) y su contrato `shared/model/ficha-policy.ts`. Rige para el circuito diario, semanal y Auditor del Congreso; no sustituye la puerta de publicación manual del auditor.

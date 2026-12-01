# Observatorio de Derechos

Este archivo es el punto de entrada para Codex, ChatGPT y cualquier agente autorizado. Léelo antes de trabajar en el repositorio, aunque la herramienta ya haya cargado parte del contexto.

## Inicio de sesión

1. Identifica la rama, el commit y los cambios locales si tienes acceso a Git. Si recibes una copia de lectura, identifica el commit o la rama que se te ha proporcionado.
2. Lee el [contexto](docs/PROJECT_CONTEXT.md), las [reglas](docs/PROJECT_RULES.md), el [estado](docs/PROJECT_STATUS.md) y el [relevo](docs/SESSION_HANDOFF.md).
3. Abre los documentos de la tabla que sean relevantes para tu tarea. Sigue sus referencias cuando necesites más detalle o evidencia.

| Para trabajar en | Consulta |
| --- | --- |
| Alcance y validación | [Requisitos](docs/REQUIREMENTS.md) y [fuentes](docs/SOURCES.md) |
| Diseño y cambios técnicos | [Arquitectura](docs/ARCHITECTURE.md) y [decisiones](docs/DECISIONS.md) |
| Prioridades y bloqueos | [Hoja de ruta](docs/ROADMAP.md) y [problemas pendientes](docs/KNOWN_ISSUES.md) |
| Costes y servicios | [Política de costes](docs/COST_POLICY.md) |
| Procedimientos de agente | [Skills](docs/SKILLS.md) |

Activa una skill cuando la tarea coincida con su criterio en el catálogo y abre las referencias necesarias para ese caso.

## Fin de fase

Aplica el [procedimiento de cierre](.agents/skills/cierre-de-fase/SKILL.md) y deja el resultado en Git. Consulta las [reglas del proyecto](docs/PROJECT_RULES.md) antes de usar credenciales, realizar operaciones externas o publicar.

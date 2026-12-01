Actúa como arquitecto de software y responsable de gestión del conocimiento del proyecto Observatorio de Derechos.



Antes de desarrollar la aplicación, prepara un sistema de memoria persistente basado en Git y GitHub que permita a Codex, ChatGPT y otros agentes autorizados recuperar el contexto completo del proyecto sin depender de conversaciones anteriores.



Crea o reutiliza un repositorio denominado observatorio-de-derechos.



Organiza la siguiente estructura inicial:

- AGENTS.md
- README.md
- CHANGELOG.md
- .gitignore
- docs/PROJECT_CONTEXT.md
- docs/PROJECT_RULES.md
- docs/REQUIREMENTS.md
- docs/ARCHITECTURE.md
- docs/ROADMAP.md
- docs/PROJECT_STATUS.md
- docs/DECISIONS.md
- docs/SESSION_HANDOFF.md
- docs/SOURCES.md
- docs/KNOWN_ISSUES.md
- docs/COST_POLICY.md
- docs/SKILLS.md
- prompts/
- .agents/skills/
- .github/workflows/

Establece AGENTS.md como punto de entrada principal para cualquier agente.



Implementa las siguientes reglas:

1. Antes de trabajar, cada agente debe leer AGENTS.md y los documentos relevantes para su tarea.
2. Al finalizar cada fase debe actualizar el estado del proyecto, decisiones, problemas pendientes y próximos pasos.
3. Los prompts originales del proyecto deben conservarse numerados dentro de prompts/.
4. Las decisiones arquitectónicas deben quedar justificadas.
5. Evita duplicar información entre documentos.
6. Utiliza referencias entre archivos para reducir el consumo de contexto.
7. Nunca almacenes contraseñas, tokens, claves API ni datos personales en el repositorio.
8. Mantén un historial de cambios mediante Git.
9. Crea commits coherentes y descriptivos.
10. No sobrescribas información existente sin comprobarla.
11. No inventes requisitos que todavía no se hayan definido.
12. Solicita autorización antes de publicar el repositorio o realizar operaciones externas que requieran credenciales.

Configura una estrategia de memoria persistente eficiente, modular y fácilmente recuperable.



Si GitHub todavía no está conectado, prepara todo localmente e indica únicamente los pasos imprescindibles para autorizarlo.



No desarrolles todavía la aplicación. Completa primero esta infraestructura y verifica su funcionamiento.

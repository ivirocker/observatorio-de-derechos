# Arquitectura de la memoria

## Almacenamiento y lectura

El sistema utiliza un repositorio Git con texto versionado. Un agente abre el árbol de un commit y recorre las referencias de [AGENTS.md](../AGENTS.md) según su tarea. Cada documento conserva su propio ámbito. El historial de Git permite recuperar estados anteriores y determinar en qué revisión cambió un hecho.

## Ejecución y colaboración

La rama inicial es `main`. GitHub puede alojar el mismo historial como remoto autorizado. Una solicitud de incorporación puede incluir su validación documental y la revisión de permisos antes de integrar los cambios.

El [validador](../.github/workflows/check_memory.py) comprueba archivos obligatorios, destinos de enlaces Markdown en línea, numeración de prompts, archivos ignorados incorporados al índice y algunos formatos de credenciales. Usa la biblioteca estándar de Python. El [workflow](../.github/workflows/check-memory.yml) se ejecuta en solicitudes de incorporación y en cambios de `main`. Su permiso sobre el contenido es de lectura.

Las razones de diseño se documentan en [decisiones](DECISIONS.md).

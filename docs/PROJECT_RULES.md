# Reglas del proyecto

## Trabajo con la memoria

- Antes de trabajar, sigue la lectura de [AGENTS.md](../AGENTS.md) y comprueba el contenido y el historial de los archivos que vas a modificar. Integra los cambios existentes y evita sobrescribir trabajo ajeno.
- Usa el documento que ya mantiene cada hecho y añade referencias relativas desde otros documentos. Consulta el [archivo de prompts](../prompts/README.md) para recuperar instrucciones originales. Si una instrucción cambia, registra la fuente y el cambio en el documento vigente.
- Incorpora requisitos únicamente a partir de una fuente autorizada. Identifica dudas y pendientes como tales. Justifica las decisiones de arquitectura en el [registro de decisiones](DECISIONS.md).
- Al cerrar una fase, revisa el estado, las decisiones, los problemas y los próximos pasos según el [procedimiento de cierre](../.agents/skills/cierre-de-fase/SKILL.md). Registra cambios coherentes en commits descriptivos. Conserva el historial y coordina cualquier reconciliación de ramas.

## Datos y autorización

- Excluye del repositorio contraseñas, tokens, claves API, claves privadas y datos personales, incluidos los presentes en adjuntos, ejemplos, prompts o metadatos de autoría. Usa una identidad Git de proyecto o una identidad seudónima de autoría aprobada. Revisa el contenido que vas a confirmar, incluidos los archivos de ejemplo permitidos por [la configuración de exclusiones](../.gitignore).
- Si un encargo incluye información prohibida, conserva solo una copia autorizada con las secciones retiradas explícitamente marcadas. Registra la limitación en [fuentes](SOURCES.md) sin incluir los valores ni una ruta privada. Si encuentras una exposición en Git, detén la sincronización y notifícala por un canal autorizado para coordinar su revocación y retirada.
- Solicita autorización expresa antes de publicar, crear o vincular un remoto, transferir contenido a terceros o hacer operaciones externas que requieran credenciales. Comprueba el destino, su visibilidad y los permisos aplicables. Gestiona las credenciales fuera de Git y del chat.

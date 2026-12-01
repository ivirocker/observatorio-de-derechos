# Arquitectura del proyecto

## Memoria y lectura

El sistema utiliza un repositorio Git con texto versionado. Un agente abre el árbol de un commit y recorre las referencias de [AGENTS.md](../AGENTS.md) según su tarea. Cada documento conserva su propio ámbito. El historial de Git permite recuperar estados anteriores y determinar en qué revisión cambió un hecho.

## Ejecución y colaboración

La rama inicial es `main`. GitHub puede alojar el mismo historial como remoto autorizado. Una solicitud de incorporación puede incluir su validación documental y la revisión de permisos antes de integrar los cambios.

El [validador](../.github/workflows/check_memory.py) comprueba archivos obligatorios, destinos de enlaces Markdown en línea, numeración de prompts, archivos ignorados incorporados al índice y algunos formatos de credenciales. Usa la biblioteca estándar de Python. El [workflow](../.github/workflows/check-memory.yml) se ejecuta en solicitudes de incorporación y en cambios de `main`. Su permiso sobre el contenido es de lectura.

## Límites para la futura aplicación

Usa [TypeScript en modo estricto](https://www.typescriptlang.org/tsconfig/strict.html) con `compilerOptions.strict` en `true` y comprueba tipos por separado si la compilación omite ese paso. Tipifica los contratos entre módulos y valida en tiempo de ejecución los datos recibidos de fuera. El framework, la persistencia y el despliegue se decidirán tras confirmar el alcance del producto.

| Responsabilidad | Límite |
| --- | --- |
| Interfaz | Presenta resultados y estados, recoge entradas y llama a los casos de uso. |
| Lógica de negocio | Aplica las reglas y cálculos del dominio y coordina los casos de uso. |
| Datos | Lee y persiste información, adapta su formato y conserva su procedencia. |
| Análisis jurídico | Asocia afirmaciones con sus fuentes y fecha, y distingue hechos, interpretaciones y pendientes. |
| Servicios externos | Encapsulan integraciones, configuración y errores del proveedor detrás de contratos del proyecto. |

Centraliza cada cálculo y validación en el módulo responsable. Reutiliza las funciones, tipos y esquemas existentes. La comprobación de formato en una frontera complementa la validación del dominio, y las dos consumen reglas compartidas cuando representan la misma condición.

Las razones de diseño se documentan en [decisiones](DECISIONS.md).

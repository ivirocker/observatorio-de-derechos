# Hoja de ruta

| Fase | Resultado esperado | Criterios de aceptación y evidencia |
| --- | --- | --- |
| F0 · Memoria local | Estructura, skills y reglas permanentes recuperables desde Git. | Desde un clon nuevo se pueden seguir las referencias de `AGENTS.md` hasta las reglas, el estado y el relevo. El validador de memoria pasa en Windows desde PowerShell. El catálogo y el encargo de las reglas están versionados. Véanse [MEM-001, MEM-002 y DEV-001](REQUIREMENTS.md). |
| F1 · Acceso remoto | Historial accesible en GitHub para los agentes autorizados y primera comprobación del workflow. | El destino y la visibilidad tienen autorización. El commit remoto coincide con la revisión acordada. Una cuenta autorizada confirma el acceso y el workflow termina correctamente en esa revisión. Registra el commit y el enlace a la ejecución en el estado. Véase [KI-001](KNOWN_ISSUES.md). |
| F2 · Definición del producto | Alcance y requisitos confirmados con su fuente y criterios de aceptación. | El encargo y el alcance acordado están registrados. Cada requisito confirmado enlaza su fuente y define un resultado observable y cómo comprobarlo. Las dudas y decisiones de producto por resolver figuran como pendientes. |

## Cierre de cualquier fase

Define sus criterios concretos antes de empezar. Registra en [estado](PROJECT_STATUS.md) cada resultado verificado, con el comando o recorrido ejecutado, el entorno y la evidencia pertinente. Los criterios pendientes mantienen abierta la fase y se reflejan en [problemas](KNOWN_ISSUES.md) o en el [relevo](SESSION_HANDOFF.md).

En las fases de implementación distingue la comprobación de tipos y compilación de la aceptación funcional. Comprueba los recorridos afectados desde su punto de entrada habitual, incluido el comportamiento ante errores cuando aplique. Si la fase afecta al flujo de desarrollo, comprueba el recorrido en Windows y Visual Studio Code. Si afecta a servicios, registra la estimación conforme a la [política de costes](COST_POLICY.md).
